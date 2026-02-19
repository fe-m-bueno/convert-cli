/**
 * Conversor de e-books usando Calibre CLI via child_process
 */

import { exec } from 'child_process';
import { promises as fs } from 'fs';
import { extname, dirname, basename, join } from 'path';
import { promisify } from 'util';
import {
  iniciarSpinner,
  sucessoSpinner,
  erroSpinner,
  formatarTamanho,
  verbose
} from '../utils/output.js';

const execAsync = promisify(exec);

export async function converterEbook(inputPath, outputPath, opcoes = {}) {
  const extensaoInput = extname(inputPath).toLowerCase();
  const extensaoOutput = extname(outputPath).toLowerCase();
  
  const spinner = iniciarSpinner('Convertendo e-book...');
  
  const outputDir = dirname(outputPath);
  const baseNome = basename(outputPath, extensaoOutput);
  
  const formato = getFormatoCalibre(extensaoOutput);
  
  if (!formato) {
    throw new Error(`Calibre não suporta o formato: ${extensaoOutput}`);
  }
  
  const cmd = `ebook-convert "${inputPath}" "${outputPath}"`;
  
  verbose('Executando Calibre:', cmd);
  
  try {
    await execAsync(cmd, { timeout: 300000 });
    
    const stats = await fs.stat(outputPath);
    
    sucessoSpinner('Convertendo e-book...');
    
    return {
      sucesso: true,
      outputPath,
      tamanho: stats.size,
      motor: 'Calibre'
    };
  } catch (erro) {
    erroSpinner('Convertendo e-book...');
    throw new Error(`Calibre falhou: ${erro.message}`);
  }
}

export async function getInfoEbook(inputPath) {
  const cmd = `ebook-meta "${inputPath}"`;
  
  try {
    const { stdout } = await execAsync(cmd);
    
    const info = {
      titulo: '',
      autor: '',
      idioma: '',
      formato: extname(inputPath).slice(1).toUpperCase()
    };
    
    const linhas = stdout.split('\n');
    for (const linha of linhas) {
      if (linha.includes('Title:')) {
        info.titulo = linha.split(':').slice(1).join(':').trim();
      } else if (linha.includes('Author(s):')) {
        info.autor = linha.split(':').slice(1).join(':').trim();
      } else if (linha.includes('Language:')) {
        info.idioma = linha.split(':').slice(1).join(':').trim();
      }
    }
    
    return info;
  } catch (erro) {
    return {
      titulo: basename(inputPath, extname(inputPath)),
      formato: extname(inputPath).slice(1).toUpperCase()
    };
  }
}

export async function listarMetadados(inputPath) {
  return getInfoEbook(inputPath);
}

export async function editarMetadados(inputPath, outputPath, metadados) {
  const spinner = iniciarSpinner('Editando metadados...');
  
  let cmd = `ebook-meta "${inputPath}"`;
  
  if (metadados.titulo) {
    cmd += ` --title "${metadados.titulo}"`;
  }
  
  if (metadados.autor) {
    cmd += ` --author "${metadados.autor}"`;
  }
  
  if (metadados.idioma) {
    cmd += ` --language "${metadados.idioma}"`;
  }
  
  if (metadados.isbn) {
    cmd += ` --isbn "${metadados.isbn}"`;
  }
  
  cmd += ` "${outputPath}"`;
  
  verbose('Executando Calibre:', cmd);
  
  try {
    await execAsync(cmd, { timeout: 60000 });
    
    const stats = await fs.stat(outputPath);
    
    sucessoSpinner('Editando metadados...');
    
    return {
      sucesso: true,
      outputPath,
      tamanho: stats.size,
      motor: 'Calibre'
    };
  } catch (erro) {
    erroSpinner('Editando metadados...');
    throw new Error(`Calibre falhou: ${erro.message}`);
  }
}

export async function buscarLivros(bibliotecaPath, termoBusca) {
  const cmd = `calibredb list --library-path "${bibliotecaPath}" --search "${termoBusca}"`;
  
  try {
    const { stdout } = await execAsync(cmd);
    
    const livros = [];
    const linhas = stdout.split('\n');
    
    for (const linha of linhas) {
      const match = linha.match(/^\s*(\d+)\s+(.+?)\s{2,}(.+?)\s{2,}(.+)$/);
      if (match) {
        livros.push({
          id: match[1],
          titulo: match[2].trim(),
          autor: match[3].trim(),
          formato: match[4].trim()
        });
      }
    }
    
    return livros;
  } catch (erro) {
    return [];
  }
}

function getFormatoCalibre(extensao) {
  const formatos = {
    '.epub': 'epub',
    '.mobi': 'mobi',
    '.azw3': 'azw3',
    '.fb2': 'fb2',
    '.pdf': 'pdf',
    '.lrf': 'lrf',
    '.pdb': 'pdb',
    '.tcr': 'tcr',
    '.rtf': 'rtf',
    '.txt': 'txt',
    '.html': 'html',
    '.lit': 'lit',
    '.snb': 'snb'
  };
  
  return formatos[extensao];
}

export function validarConversaoEbook(extensaoInput, extensaoOutput) {
  const input = extensaoInput.toLowerCase();
  const output = extensaoOutput.toLowerCase();
  
  const conversoesValidas = [
    ['.epub', '.mobi'],
    ['.epub', '.azw3'],
    ['.epub', '.pdf'],
    ['.epub', '.fb2'],
    ['.epub', '.txt'],
    ['.mobi', '.epub'],
    ['.mobi', '.azw3'],
    ['.mobi', '.pdf'],
    ['.azw3', '.epub'],
    ['.azw3', '.mobi'],
    ['.fb2', '.epub'],
    ['.fb2', '.mobi'],
    ['.pdf', '.epub'],
    ['.pdf', '.mobi'],
    ['.txt', '.epub'],
    ['.txt', '.mobi']
  ];
  
  return conversoesValidas.some(
    (v) => v[0] === input && v[1] === output
  );
}

export function getFormatosSuportados() {
  return ['epub', 'mobi', 'azw3', 'fb2', 'pdf', 'lrf', 'pdb', 'tcr', 'rtf', 'txt', 'html', 'lit', 'snb'];
}

export async function verificarCalibre() {
  try {
    await execAsync('ebook-convert --version');
    return true;
  } catch {
    return false;
  }
}
