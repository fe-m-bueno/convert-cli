#!/usr/bin/env node

/**
 * convert-cli - CLI para conversão de arquivos entre diferentes formatos
 */

import { Command } from 'commander';
import Chalk from 'chalk';
import { promises as fs } from 'fs';
import { extname, dirname, basename, join } from 'path';
import { fileURLToPath } from 'url';
import { dirname as dirdirname } from 'path';

import { detectarTipo } from './utils/detect.js';
import { validarConversao, getMensagemErro } from './utils/validate.js';
import { getFormatosCompativeis, getNomeCategoria, listarCategorias, FORMATOS } from './utils/formats.js';
import { 
  inicializarOutput, 
  setVerbose, 
  log, 
  info, 
  success, 
  error, 
  warn, 
  verbose,
  cabecalho, 
  mostrarDetalhesConversao, 
  mostrarResultadoConversao,
  getMensagemCategoria,
  formatarTamanho
} from './utils/output.js';

import { converterImagem, detectarMotorNecessario } from './converters/image.js';
import { converterVideo, converterVideoParaAudio, detectarConversaoVideoParaAudio } from './converters/video.js';
import { converterAudio } from './converters/audio.js';
import { converterDocumento } from './converters/document.js';
// import { criarArquivo, extrairArquivo, validarArquivo } from './converters/archive.js';
import { converterEbook } from './converters/ebook.js';
import { converterFonte } from './converters/font.js';

import { iniciarModoInterativo, listarFormatosInterativo, listarFormatosPorExtensaoInterativo } from './interactive.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirdirname(__filename);

const program = new Command();

program
  .name('convert')
  .description('CLI para conversão de arquivos entre diferentes formatos')
  .version('1.0.0');

program
  .argument('[input]', 'Arquivo de entrada')
  .argument('[output]', 'Arquivo de saída')
  .option('-s, --saida <caminho>', 'Diretório ou nome de saída')
  .option('-q, --qualidade <valor>', 'Qualidade (1-100 para imagens, bitrate para áudio)')
  .option('--largura <valor>', 'Largura para redimensionamento')
  .option('--altura <valor>', 'Altura para redimensionamento')
  .option('--ajuste <valor>', 'Ajuste de redimensionamento (cover, contain, fill, inside, outside)')
  .option('--resolucao <valor>', 'Resolução (1080p, 720p, 480p, etc.)')
  .option('--fps <valor>', 'Frames por segundo')
  .option('--codec <valor>', 'Codec de vídeo ou áudio')
  .option('--bitrate <valor>', 'Bitrate de áudio (128k, 192k, 320k)')
  .option('--taxa-amostragem <valor>', 'Taxa de amostragem de áudio')
  .option('--canais <valor>', 'Número de canais de áudio')
  .option('--crf <valor>', 'Constant Rate Factor para vídeos (0-51)')
  .option('--sobrescrever', 'Sobrescreve arquivo de destino sem perguntar')
  .option('--silencioso', 'Sem output no terminal')
  .option('--verbose', 'Mostra o comando completo executado')
  .option('--lote <padrão>', 'Conversão em lote (ex: *.png)')
  .option('--para <formato>', 'Formato de destino para conversão em lote')
  .option('--listar', 'Lista todos os formatos suportados')
  .option('--formatos <arquivo>', 'Mostra formatos disponíveis para um arquivo')
  .action(async (input, output, options) => {
    inicializarOutput({
      silencioso: options.silencioso,
      verbose: options.verbose
    });
    
    setVerbose(options.verbose);
    
    if (options.listar) {
      await listarFormatosInterativo();
      return;
    }
    
    if (options.formatos) {
      await listarFormatosPorExtensaoInterativo(options.formatos);
      return;
    }
    
    if (!input) {
      await iniciarModoInterativo();
      return;
    }
    
    try {
      await converterArquivoMain(input, output, options);
    } catch (erro) {
      error(getMensagemErro(erro));
      process.exit(1);
    }
  });

program.parse(process.argv);

async function converterArquivoMain(inputPath, outputPath, opcoes = {}) {
  const {
    saida,
    qualidade,
    largura,
    altura,
    ajuste,
    resolucao,
    fps,
    codec,
    bitrate,
    taxaAmostragem,
    canais,
    crf,
    sobrescrever,
    verbose: modoVerbose,
    para: formatoBatch
  } = opcoes;
  
  let caminhoEntrada = inputPath;
  let caminhoSaida = outputPath;
  
  try {
    const statsEntrada = await fs.stat(caminhoEntrada);
  } catch {
    throw new Error('Arquivo de entrada não encontrado.');
  }
  
  const infoArquivo = await detectarTipo(caminhoEntrada);
  
  if (!infoArquivo.categoria) {
    throw new Error('Não foi possível determinar o tipo do arquivo.');
  }
  
  const extensaoInput = infoArquivo.extensao;
  const categoria = infoArquivo.categoria;
  const nomeCategoria = getNomeCategoria(categoria);
  
  let extensaoOutput;
  
  if (caminhoSaida) {
    extensaoOutput = extname(caminhoSaida).slice(1).toLowerCase();
  } else if (formatoBatch) {
    extensaoOutput = formatoBatch.toLowerCase().replace(/^\./, '');
    const dirSaida = saida || dirname(caminhoEntrada);
    const nomeBase = basename(caminhoEntrada, extname(caminhoEntrada));
    caminhoSaida = join(dirSaida, `${nomeBase}.${extensaoOutput}`);
  } else {
    throw new Error('Formato de saída não especificado. Use: convert input.png --para webp ou convert input.png output.webp');
  }
  
  if (!sobrescrever && caminhoSaida) {
    try {
      const exists = await fs.stat(caminhoSaida);
      if (exists) {
        throw new Error('Arquivo de saída já existe. Use --sobrescrever para substituir.');
      }
    } catch (e) {
      if (e.message.includes('já existe')) throw e;
    }
  }
  
  validarConversao(extensaoInput, extensaoOutput, categoria);
  
  const statsEntrada = await fs.stat(caminhoEntrada);
  
  cabecalho(`${nomeCategoria} ${extensaoInput.toUpperCase()} → ${extensaoOutput.toUpperCase()}`);
  
  mostrarDetalhesConversao({
    entrada: basename(caminhoEntrada),
    saida: basename(caminhoSaida),
    categoria: nomeCategoria,
    tamanho: statsEntrada.size,
    motor: getMotor(categoria)
  });
  
  const resultado = await executarConversao(caminhoEntrada, caminhoSaida, {
    qualidade: qualidade || (categoria === 'imagem' ? 80 : (categoria === 'audio' ? '192k' : 23)),
    largura: largura ? parseInt(largura) : undefined,
    altura: altura ? parseInt(altura) : undefined,
    ajuste,
    resolucao,
    fps: fps ? parseInt(fps) : undefined,
    codec,
    bitrate,
    taxaAmostragem: taxaAmostragem ? parseInt(taxaAmostragem) : undefined,
    canais: canais ? parseInt(canais) : undefined,
    crf: crf ? parseInt(crf) : undefined
  });
  
  if (resultado && resultado.tamanho) {
    const reducao = Math.round((1 - resultado.tamanho / statsEntrada.size) * 100);
    
    mostrarResultadoConversao({
      arquivo: basename(caminhoSaida),
      tamanho: resultado.tamanho,
      tempo: resultado.tempo,
      reducao
    });
  }
}

async function executarConversao(inputPath, outputPath, opcoes) {
  const extensaoInput = extname(inputPath).slice(1).toLowerCase();
  const extensaoOutput = extname(outputPath).slice(1).toLowerCase();
  
  const info = await detectarTipo(inputPath);
  const categoria = info.categoria;
  
  if (categoria === 'imagem') {
    return await converterImagem(inputPath, outputPath, opcoes);
  }
  
  if (categoria === 'video') {
    if (detectarConversaoVideoParaAudio(extensaoInput, extensaoOutput)) {
      return await converterVideoParaAudio(inputPath, outputPath, opcoes);
    }
    return await converterVideo(inputPath, outputPath, opcoes);
  }
  
  if (categoria === 'audio') {
    return await converterAudio(inputPath, outputPath, opcoes);
  }
  
  if (categoria === 'documento') {
    return await converterDocumento(inputPath, outputPath, opcoes);
  }
  
  if (categoria === 'archive') {
    if (extensaoInput === extensaoOutput) {
      return await extrairArquivo(inputPath, outputPath.replace(/[/\\][^/\\]+$/, ''), opcoes);
    }
    return await criarArquivo([inputPath], outputPath, opcoes);
  }
  
  if (categoria === 'ebook') {
    return await converterEbook(inputPath, outputPath, opcoes);
  }
  
  if (categoria === 'fonte') {
    return await converterFonte(inputPath, outputPath, opcoes);
  }
  
  throw new Error(`Categoria não suportada: ${categoria}`);
}

function getMotor(categoria) {
  const motores = {
    imagem: 'Sharp/ImageMagick',
    video: 'FFmpeg',
    audio: 'FFmpeg',
    documento: 'LibreOffice/pdf-lib',
    archive: 'Archiver/7z',
    ebook: 'Calibre',
    fonte: 'fonttools'
  };
  
  return motores[categoria] || 'Unknown';
}

export async function converterArquivo(inputPath, outputPath, opcoes = {}) {
  return await executarConversao(inputPath, outputPath, opcoes);
}

export async function verificarDependencias() {
  const deps = {
    ffmpeg: 'ffmpeg -version',
    libreoffice: 'libreoffice --version',
    calibre: 'ebook-convert --version',
    imagemagick: 'convert -version'
  };
  
  const resultados = {};
  
  for (const [nome, cmd] of Object.entries(deps)) {
    try {
      const { execSync } = await import('child_process');
      execSync(cmd, { stdio: 'ignore' });
      resultados[nome] = true;
    } catch {
      resultados[nome] = false;
    }
  }
  
  return resultados;
}
