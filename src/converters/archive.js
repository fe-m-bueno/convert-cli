/**
 * Conversor de arquivos compactados usando archiver, decompress e node-7z
 */

import archiver from 'archiver';
import decompress from 'decompress';
import Seven from 'node-7z';
import { createWriteStream } from 'fs';
import { extname, dirname, basename, join } from 'path';
import { exec } from 'child_process';
import { promisify } from 'util';
import {
  iniciarSpinner,
  sucessoSpinner,
  erroSpinner,
  formatarTamanho,
  verbose
} from '../utils/output.js';

const execAsync = promisify(exec);

const fsAsync = require('fs/promises');

export async function criarArquivo(inputPaths, outputPath, opcoes = {}) {
  const { formato = 'zip', nivelCompressao = 6 } = opcoes;
  
  const extensao = extname(outputPath).toLowerCase();
  const spinner = iniciarSpinner(`Criando arquivo ${extensao}...`);
  
  return new Promise((resolve, reject) => {
    const output = createWriteStream(outputPath);
    const archive = archiver(extensao === '.tar' || extensao === '.tgz' ? 'tar' : 'zip', {
      zlib: { level: nivelCompressao }
    });
    
    output.on('close', async () => {
      try {
        const stats = await fsAsync.lstat(outputPath);
        sucessoSpinner(`Criando arquivo ${extensao}...`);
        
        resolve({
          sucesso: true,
          outputPath,
          tamanho: stats.size,
          arquivoTamanho: archive.pointer(),
          motor: 'Archiver'
        });
      } catch (e) {
        reject(e);
      }
    });
    
    archive.on('error', (err) => {
      erroSpinner(`Criando arquivo ${extensao}...`);
      reject(err);
    });
    
    archive.pipe(output);
    
    for (const inputPath of inputPaths) {
      const fileStat = await fsAsync.lstat(inputPath);
      
      if (fileStat.isDirectory()) {
        archive.directory(inputPath, basename(inputPath));
      } else {
        archive.file(inputPath, { name: basename(inputPath) });
      }
    }
    
    archive.finalize();
  });
}

export async function extrairArquivo(inputPath, outputDir, opcoes = {}) {
  const extensao = extname(inputPath).toLowerCase();
  const spinner = iniciarSpinner('Extraindo arquivo...');
  
  try {
    await fsAsync.mkdir(outputDir, { recursive: true });
    
    if (extensao === '.7z') {
      return await extrair7z(inputPath, outputDir, opcoes);
    }
    
    if (extensao === '.rar') {
      return await extrairRar(inputPath, outputDir, opcoes);
    }
    
    await decompress(inputPath, outputDir);
    
    const files = await fsAsync.readdir(outputDir);
    
    sucessoSpinner('Extraindo arquivo...');
    
    return {
      sucesso: true,
      outputDir,
      arquivosExtraidos: files.length,
      motor: 'Decompress'
    };
  } catch (erro) {
    erroSpinner('Extraindo arquivo...');
    throw erro;
  }
}

async function extrair7z(inputPath, outputDir, opcoes) {
  return new Promise((resolve, reject) => {
    const stream = Seven.extractFull(inputPath, outputDir, {
      $bin: opcoes.seteBin || '7z',
      recursive: true
    });
    
    stream.on('end', async () => {
      const files = await fsAsync.readdir(outputDir);
      sucessoSpinner('Extraindo arquivo 7z...');
      
      resolve({
        sucesso: true,
        outputDir,
        arquivosExtraidos: files.length,
        motor: '7-Zip'
      });
    });
    
    stream.on('error', (err) => {
      erroSpinner('Extraindo arquivo 7z...');
      reject(new Error(`7z falhou: ${err.message}`));
    });
  });
}

async function extrairRar(inputPath, outputDir, opcoes) {
  const cmd = `unrar x -o+ "${inputPath}" "${outputDir}"`;
  
  verbose('Executando:', cmd);
  
  try {
    await execAsync(cmd, { timeout: 300000 });
    
    const files = await fsAsync.readdir(outputDir);
    
    sucessoSpinner('Extraindo arquivo RAR...');
    
    return {
      sucesso: true,
      outputDir,
      arquivosExtraidos: files.length,
      motor: 'UnRAR'
    };
  } catch (erro) {
    throw new Error(`Falha ao extrair RAR: ${erro.message}`);
  }
}

export async function listarConteudoArquivo(inputPath) {
  const extensao = extname(inputPath).toLowerCase();
  
  if (extensao === '.zip') {
    const AdmZip = require('adm-zip');
    const zip = new AdmZip(inputPath);
    const entries = zip.getEntries();
    
    return entries.map(entry => ({
      nome: entry.entryName,
      tamanho: entry.header.size,
      comprimida: entry.header.compressedSize,
      isDirectory: entry.isDirectory
    }));
  }
  
  if (extensao === '.tar' || extensao === '.tgz' || extensao === '.tar.gz') {
    const cmd = `tar -tzf "${inputPath}"`;
    const { stdout } = await execAsync(cmd);
    
    return stdout.trim().split('\n').map(nome => ({
      nome,
      isDirectory: nome.endsWith('/')
    }));
  }
  
  if (extensao === '.7z') {
    const cmd = `7z l "${inputPath}"`;
    const { stdout } = await execAsync(cmd);
    
    const lines = stdout.split('\n');
    const files = [];
    
    for (const line of lines) {
      const match = line.match(/^\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2}:\d{2}\s+[\.\d]+?\s+[\.\d]+?\s+(\S+)/);
      if (match) {
        files.push({ nome: match[1] });
      }
    }
    
    return files;
  }
  
  throw new Error(`Formato não suportado para listagem: ${extensao}`);
}

export async function adicionarParaArquivo(arquivoPath, filesToAdd, outputPath) {
  const extensao = extname(arquivoPath).toLowerCase();
  const spinner = iniciarSpinner('Adicionando arquivos ao arquivo...');
  
  if (extensao !== '.zip') {
    throw new Error('Apenas arquivos ZIP suportam adição de arquivos');
  }
  
  try {
    const AdmZip = require('adm-zip');
    const zip = new AdmZip(arquivoPath);
    
    for (const filePath of filesToAdd) {
      zip.addLocalFile(filePath);
    }
    
    zip.writeZip(outputPath);
    
    const stats = await fsAsync.lstat(outputPath);
    
    sucessoSpinner('Adicionando arquivos ao arquivo...');
    
    return {
      sucesso: true,
      outputPath,
      tamanho: stats.size,
      motor: 'Archiver'
    };
  } catch (erro) {
    erroSpinner('Adicionando arquivos ao arquivo...');
    throw erro;
  }
}

export async function removerDoArquivo(arquivoPath, filesToRemove, outputPath) {
  const extensao = extname(arquivoPath).toLowerCase();
  const spinner = iniciarSpinner('Removendo arquivos do arquivo...');
  
  if (extensao !== '.zip') {
    throw new Error('Apenas arquivos ZIP suportam remoção de arquivos');
  }
  
  try {
    const AdmZip = require('adm-zip');
    const zip = new AdmZip(arquivoPath);
    
    for (const fileName of filesToRemove) {
      zip.deleteFile(fileName);
    }
    
    zip.writeZip(outputPath);
    
    const stats = await fsAsync.lstat(outputPath);
    
    sucessoSpinner('Removendo arquivos do arquivo...');
    
    return {
      sucesso: true,
      outputPath,
      tamanho: stats.size,
      motor: 'Archiver'
    };
  } catch (erro) {
    erroSpinner('Removendo arquivos do arquivo...');
    throw erro;
  }
}

export function validarArquivo(arquivoPath) {
  const extensao = extname(arquivoPath).toLowerCase();
  const formatosValidos = ['.zip', '.tar', '.tgz', '.tar.gz', '.tar.bz2', '.7z', '.rar', '.jar', '.cpio', '.gz', '.bz2'];
  
  return formatosValidos.includes(extensao);
}

export async function converterFormatoArchive(inputPath, outputPath, opcoes = {}) {
  const extensaoInput = extname(inputPath).toLowerCase();
  const extensaoOutput = extname(outputPath).toLowerCase();
  const dirTemp = join(dirname(inputPath), '.convert-cli-temp');
  
  await fsAsync.mkdir(dirTemp, { recursive: true });
  
  try {
    await extrairArquivo(inputPath, dirTemp, opcoes);
    
    const files = await fsAsync.readdir(dirTemp);
    const paths = files.map(f => join(dirTemp, f));
    
    const resultado = await criarArquivo(paths, outputPath, opcoes);
    
    await fsAsync.rm(dirTemp, { recursive: true, force: true });
    
    return resultado;
  } catch (erro) {
    await fsAsync.rm(dirTemp, { recursive: true, force: true });
    throw erro;
  }
}
