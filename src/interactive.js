/**
 * Modo interativo usando Inquirer
 */

import inquirer from 'inquirer';
import Chalk from 'chalk';
import { promises as fs } from 'fs';
import { extname, dirname, basename, join } from 'path';
import { detectarTipo, detectarPorExtensao } from './utils/detect.js';
import { getFormatosCompativeis, getNomeCategoria, FORMATOS } from './utils/formats.js';
import { log, success, error, info, formatarTamanho } from './utils/output.js';
import { converterArquivo } from './index.js';

export async function iniciarModoInterativo() {
  console.log(Chalk.cyan.bold('\n  Bem-vindo ao convert-cli! 🚀\n'));
  console.log(Chalk.gray('  Conversor de arquivos universal — sem limites, sem upload, tudo local.\n'));
  
  const answers = await inquirer.prompt([
    {
      type: 'input',
      name: 'arquivoEntrada',
      message: Chalk.blue('📂') + ' Caminho do arquivo de entrada:',
      validate: async (input) => {
        if (!input || input.trim() === '') {
          return 'Por favor, digite o caminho do arquivo.';
        }
        
        try {
          const stats = await fs.stat(input);
          if (!stats.isFile()) {
            return 'O caminho especificado não é um arquivo válido.';
          }
          return true;
        } catch {
          return 'Arquivo não encontrado. Verifique o caminho e tente novamente.';
        }
      }
    }
  ]);
  
  const arquivoEntrada = answers.arquivoEntrada.trim();
  const infoArquivo = await detectarTipo(arquivoEntrada);
  
  if (!infoArquivo.categoria) {
    error('Não foi possível determinar o tipo do arquivo.');
    return;
  }
  
  const extensaoInput = infoArquivo.extensao.toUpperCase();
  const categoria = infoArquivo.categoria;
  const nomeCategoria = getNomeCategoria(categoria);
  
  let stats;
  try {
    stats = await fs.stat(arquivoEntrada);
  } catch {
    stats = { size: 0 };
  }
  
  log(Chalk.gray(`\n  Arquivo: ${basename(arquivoEntrada)} (${nomeCategoria}, ${formatarTamanho(stats.size)})\n`));
  
  const formatosCompativeis = getFormatosCompativeis(infoArquivo.extensao, categoria);
  
  if (formatosCompativeis.length === 0) {
    error(`Não há formatos disponíveis para converter .${extensaoInput}.`);
    return;
  }
  
  const choices = formatosCompativeis.map(ext => ({
    name: `.${ext.toUpperCase()}`,
    value: ext
  }));
  
  const answersFormato = await inquirer.prompt([
    {
      type: 'list',
      name: 'formatoOutput',
      message: Chalk.blue('🎯') + ' Formato de destino:',
      choices: choices,
      default: choices[0]
    }
  ]);
  
  const formatoOutput = answersFormato.formatoOutput;
  
  const answersQualidade = await inquirer.prompt([
    {
      type: 'input',
      name: 'qualidade',
      message: Chalk.blue('⚙') + ` Qualidade (1-100, padrão 80):`,
      default: '80',
      validate: (input) => {
        const num = parseInt(input);
        if (isNaN(num) || num < 1 || num > 100) {
          return 'Por favor, digite um número entre 1 e 100.';
        }
        return true;
      }
    }
  ]);
  
  const qualidade = parseInt(answersQualidade.qualidade) || 80;
  
  const answersSaida = await inquirer.prompt([
    {
      type: 'input',
      name: 'caminhoSaida',
      message: Chalk.blue('📁') + ' Onde salvar o arquivo? (Enter para mesma pasta):',
      default: '',
      validate: async (input) => {
        if (!input || input.trim() === '') {
          return true;
        }
        
        try {
          const dir = input.trim();
          const stats = await fs.stat(dir);
          if (!stats.isDirectory()) {
            return 'O caminho especificado não é um diretório válido.';
          }
          return true;
        } catch {
          return 'Diretório não encontrado.';
        }
      }
    }
  ]);
  
  let caminhoSaida;
  const dirSaida = answersSaida.caminhoSaida.trim();
  
  if (dirSaida) {
    const nomeBase = basename(arquivoEntrada, extname(arquivoEntrada));
    caminhoSaida = join(dirSaida, `${nomeBase}.${formatoOutput}`);
  } else {
    const dir = dirname(arquivoEntrada);
    const nomeBase = basename(arquivoEntrada, extname(arquivoEntrada));
    caminhoSaida = join(dir, `${nomeBase}.${formatoOutput}`);
  }
  
  const answersSobrescrever = await inquirer.prompt([
    {
      type: 'confirm',
      name: 'sobrescrever',
      message: Chalk.blue('🔄') + ' Sobrescrever se já existir? (S/n):',
      default: false
    }
  ]);
  
  if (!answersSobrescrever.sobrescrever) {
    try {
      const exists = await fs.stat(caminhoSaida);
      if (exists) {
        error('Operação cancelada pelo usuário.');
        return;
      }
    } catch {
      // Arquivo não existe, pode continuar
    }
  }
  
  log(Chalk.gray('\n  ---------------------------------------------------'));
  log(Chalk.gray('  Resumo da conversão:'));
  log(Chalk.gray('  ---------------------------------------------------'));
  log(Chalk.gray('  Entrada:   ') + Chalk.white(basename(arquivoEntrada)));
  log(Chalk.gray('  Saída:     ') + Chalk.white(basename(caminhoSaida)));
  log(Chalk.gray('  Qualidade: ') + Chalk.white(qualidade));
  log(Chalk.gray('  ---------------------------------------------------\n'));
  
  const answersConfirmar = await inquirer.prompt([
    {
      type: 'confirm',
      name: 'confirmar',
      message: Chalk.blue('✅') + ' Tudo certo! Iniciar conversão? (S/n):',
      default: true
    }
  ]);
  
  if (!answersConfirmar.confirmar) {
    info('Operação cancelada pelo usuário.');
    return;
  }
  
  try {
    await converterArquivo(arquivoEntrada, caminhoSaida, {
      qualidade,
      silencioso: false
    });
    
    log(Chalk.green.bold('\n  ✓ Conversão concluída com sucesso!\n'));
  } catch (erro) {
    error(`\nErro durante a conversão: ${erro.message}\n`);
  }
}

export async function listarFormatosInterativo() {
  console.log(Chalk.cyan.bold('\n  Formatos suportados:\n'));
  
  for (const [categoria, dados] of Object.entries(FORMATOS)) {
    console.log(Chalk.yellow(`  ${dados.nome}:`));
    console.log(Chalk.gray(`    Leitura e Escrita: `) + Chalk.white(dados.readWrite.map(e => e.toUpperCase()).join(', ')));
    if (dados.readOnly && dados.readOnly.length > 0) {
      console.log(Chalk.gray(`    Apenas Leitura:   `) + Chalk.white(dados.readOnly.map(e => e.toUpperCase()).join(', ')));
    }
    console.log('');
  }
}

export async function listarFormatosPorExtensaoInterativo(arquivo) {
  try {
    const stats = await fs.stat(arquivo);
    const info = await detectarTipo(arquivo);
    
    if (!info.categoria) {
      error('Não foi possível determinar o tipo do arquivo.');
      return;
    }
    
    const formatosCompativeis = getFormatosCompativeis(info.extensao, info.categoria);
    const nomeCategoria = getNomeCategoria(info.categoria);
    
    console.log(Chalk.cyan.bold(`\n  Arquivo: ${basename(arquivo)}`));
    console.log(Chalk.gray(`  Tipo: ${nomeCategoria} (.${info.extensao.toUpperCase()})\n`));
    
    if (formatosCompativeis.length > 0) {
      console.log(Chalk.green('  Formatos disponíveis para conversão:'));
      console.log(Chalk.white(`  ${formatosCompativeis.map(e => '.' + e.toUpperCase()).join(', ')}\n`));
    } else {
      console.log(Chalk.yellow('  Não há formatos disponíveis para conversão.\n'));
    }
  } catch (erro) {
    error(`Erro ao analisar arquivo: ${erro.message}`);
  }
}
