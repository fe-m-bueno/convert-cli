/**
 * Conversor de fontes usando fonttools via Python/child_process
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

export async function converterFonte(inputPath, outputPath, opcoes = {}) {
  const extensaoInput = extname(inputPath).toLowerCase();
  const extensaoOutput = extname(outputPath).toLowerCase();
  
  if (extensaoOutput === '.woff' || extensaoOutput === '.woff2') {
    return converterParaWoff(inputPath, outputPath, opcoes);
  }
  
  if (extensaoInput === '.woff' || extensaoInput === '.woff2') {
    return converterDeWoff(inputPath, outputPath, opcoes);
  }
  
  if (extensaoOutput === '.ttf' || extensaoOutput === '.otf') {
    return converterTtfOtpf(inputPath, outputPath, opcoes);
  }
  
  throw new Error(`Conversão de ${extensaoInput} para ${extensaoOutput} não suportada`);
}

async function converterParaWoff(inputPath, outputPath, opcoes) {
  const extensaoOutput = extname(outputPath).toLowerCase();
  const spinner = iniciarSpinner(`Convertendo para ${extensaoOutput}...`);
  
  try {
    const cmd = `pyftsubset "${inputPath}" --output-file="${outputPath}" --flavor=${extensaoOutput.slice(1)}`;
    
    verbose('Executando fonttools:', cmd);
    
    await execAsync(cmd, { timeout: 120000 });
    
    const stats = await fs.stat(outputPath);
    
    sucessoSpinner(`Convertendo para ${extensaoOutput}...`);
    
    return {
      sucesso: true,
      outputPath,
      tamanho: stats.size,
      motor: 'fonttools'
    };
  } catch (erro) {
    erroSpinner(`Convertendo para ${extensaoOutput}...`);
    throw new Error(`fonttools falhou: ${erro.message}`);
  }
}

async function converterDeWoff(inputPath, outputPath, opcoes) {
  const extensaoInput = extname(inputPath).toLowerCase();
  const extensaoOutput = extname(outputPath).toLowerCase();
  const spinner = iniciarSpinner(`Convertendo de ${extensaoInput} para ${extensaoOutput}...`);
  
  try {
    const cmd = `woff2otf "${inputPath}" "${outputPath}"`;
    
    verbose('Executando woff2otf:', cmd);
    
    await execAsync(cmd, { timeout: 120000 });
    
    const stats = await fs.stat(outputPath);
    
    sucessoSpinner(`Convertendo de ${extensaoInput} para ${extensaoOutput}...`);
    
    return {
      sucesso: true,
      outputPath,
      tamanho: stats.size,
      motor: 'fonttools'
    };
  } catch (erro) {
    erroSpinner(`Convertendo de ${extensaoInput} para ${extensaoOutput}...`);
    throw new Error(`Conversão falhou: ${erro.message}`);
  }
}

async function converterTtfOtpf(inputPath, outputPath, opcoes = {}) {
  const extensaoOutput = extname(outputPath).toLowerCase();
  const spinner = iniciarSpinner(`Convertendo para ${extensaoOutput}...`);
  
  try {
    let cmd;
    
    if (extensaoOutput === '.ttf') {
      cmd = `pyftconvert "${inputPath}" ttf`;
    } else if (extensaoOutput === '.otf') {
      cmd = `pyftconvert "${inputPath}" otf`;
    }
    
    if (outputPath) {
      const dir = dirname(outputPath);
      cmd += ` --output-dir "${dir}"`;
    }
    
    verbose('Executando fonttools:', cmd);
    
    await execAsync(cmd, { timeout: 120000 });
    
    if (outputPath) {
      const stats = await fs.stat(outputPath);
      
      sucessoSpinner(`Convertendo para ${extensaoOutput}...`);
      
      return {
        sucesso: true,
        outputPath,
        tamanho: stats.size,
        motor: 'fonttools'
      };
    }
    
    return { sucesso: true, motor: 'fonttools' };
  } catch (erro) {
    erroSpinner(`Convertendo para ${extensaoOutput}...`);
    throw new Error(`fonttools falhou: ${erro.message}`);
  }
}

export async function getInfoFonte(inputPath) {
  const spinner = iniciarSpinner('Obtendo informações da fonte...');
  
  try {
    const cmd = `python3 -c "
from fontTools.ttLib import TTFont
font = TTFont('${inputPath}')
names = font['name'].names
for name in names:
    if name.nameID == 1:
        print('Family:', name.toUnicode())
    elif name.nameID == 2:
        print('Subfamily:', name.toUnicode())
    elif name.nameID == 4:
        print('Full name:', name.toUnicode())
    elif name.nameID == 5:
        print('Version:', name.toUnicode())
    elif name.nameID == 6:
        print('PostScript name:', name.toUnicode())
"
`;
    
    const { stdout } = await execAsync(cmd);
    
    sucessoSpinner('Obtendo informações da fonte...');
    
    const info = {};
    const linhas = stdout.trim().split('\n');
    for (const linha of linhas) {
      const [chave, ...valor] = linha.split(': ');
      if (chave && valor.length) {
        info[chave.trim()] = valor.join(': ').trim();
      }
    }
    
    const stats = await fs.stat(inputPath);
    info.tamanho = stats.size;
    info.formato = extname(inputPath).slice(1).toUpperCase();
    
    return info;
  } catch (erro) {
    erroSpinner('Obtendo informações da fonte...');
    return {
      nome: basename(inputPath, extname(inputPath)),
      formato: extname(inputPath).slice(1).toUpperCase()
    };
  }
}

export async function otimizarFonte(inputPath, outputPath, opcoes = {}) {
  const { nivelOtimizacao = 6 } = opcoes;
  
  const spinner = iniciarSpinner('Otimizando fonte...');
  
  try {
    const cmd = `pyftsubset "${inputPath}" --output-file="${outputPath}" --optimize-typography`;
    
    verbose('Executando fonttools:', cmd);
    
    await execAsync(cmd, { timeout: 120000 });
    
    const statsInput = await fs.stat(inputPath);
    const statsOutput = await fs.stat(outputPath);
    
    sucessoSpinner('Otimizando fonte...');
    
    return {
      sucesso: true,
      outputPath,
      tamanhoInput: statsInput.size,
      tamanhoOutput: statsOutput.size,
      reducao: Math.round((1 - statsOutput.size / statsInput.size) * 100),
      motor: 'fonttools'
    };
  } catch (erro) {
    erroSpinner('Otimizando fonte...');
    throw new Error(`fonttools falhou: ${erro.message}`);
  }
}

export async function validarFonte(inputPath) {
  const cmd = `python3 -c "
from fontTools.ttLib import TTFont
font = TTFont('${inputPath}')
print('Valid font')
"`;
  
  try {
    await execAsync(cmd);
    return true;
  } catch {
    return false;
  }
}

export function getFormatosSuportados() {
  return ['ttf', 'otf', 'woff', 'woff2', 'pfa', 'pfb', 'eot', 'ttc'];
}

export function validarConversaoFonte(extensaoInput, extensaoOutput) {
  const input = extensaoInput.toLowerCase();
  const output = extensaoOutput.toLowerCase();
  
  const conversoesValidas = [
    ['.ttf', '.otf'],
    ['.otf', '.ttf'],
    ['.ttf', '.woff'],
    ['.ttf', '.woff2'],
    ['.otf', '.woff'],
    ['.otf', '.woff2'],
    ['.woff', '.ttf'],
    ['.woff', '.otf'],
    ['.woff2', '.ttf'],
    ['.woff2', '.otf'],
    ['.woff', '.woff2'],
    ['.woff2', '.woff']
  ];
  
  return conversoesValidas.some(
    (v) => v[0] === input && v[1] === output
  );
}

export async function verificarFonttools() {
  try {
    await execAsync('pyftsubset --version');
    return true;
  } catch {
    return false;
  }
}
