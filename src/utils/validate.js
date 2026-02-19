/**
 * Validação de conversões suportadas
 */

import { podeConverter, getFormatosCompativeis, getFormatosInput, getFormatosOutput, FORMATOS, getNomeCategoria } from './formats.js';

export class ValidacaoErro extends Error {
  constructor(mensagem, codigo = 'VALIDACAO_ERRO') {
    super(mensagem);
    this.name = 'ValidacaoErro';
    this.codigo = codigo;
  }
}

export function validarConversao(inputExtensao, outputExtensao, categoria) {
  const input = inputExtensao.toLowerCase().replace(/^\./, '');
  const output = outputExtensao.toLowerCase().replace(/^\./, '');
  
  if (!categoria) {
    throw new ValidacaoErro(
      `❌ Não foi possível determinar a categoria do arquivo.`,
      'CATEGORIA_INVALIDA'
    );
  }
  
  if (!podeConverter(input, output, categoria)) {
    const formatosDisponiveis = getFormatosCompativeis(input, categoria);
    const extInput = input.toUpperCase();
    const extOutput = output.toUpperCase();
    
    const mensagem = formatarMensagemErro(extInput, extOutput, formatosDisponiveis, categoria);
    throw new ValidacaoErro(mensagem, 'CONVERSAO_NAO_SUPORTADA');
  }
  
  return true;
}

function formatarMensagemErro(input, output, formatos, categoria) {
  const nomeCategoria = getNomeCategoria(categoria);
  const formatosStr = formatos.length > 0 
    ? `[${formatos.map(f => '.' + f.toUpperCase()).join(', ')}]`
    : '[nenhum]';
  
  return `❌ Conversão de .${input} para .${output} não é suportada.\n   Formatos disponíveis para .${input}: ${formatosStr}`;
}

export function validarArquivoExiste(arquivo) {
  try {
    const fs = require('fs');
    if (!fs.existsSync(arquivo)) {
      throw new ValidacaoErro(
        `❌ Erro: arquivo de entrada não encontrado.`,
        'ARQUIVO_NAO_ENCONTRADO'
      );
    }
    return true;
  } catch (erro) {
    if (erro instanceof ValidacaoErro) throw erro;
    throw new ValidacaoErro(
      `❌ Erro: arquivo de entrada não encontrado.`,
      'ARQUIVO_NAO_ENCONTRADO'
    );
  }
}

export function validarPermissaoEscrita(caminho) {
  try {
    const fs = require('fs');
    const dir = require('path').dirname(caminho);
    
    if (!fs.existsSync(dir)) {
      throw new ValidacaoErro(
        `❌ Erro: diretório de saída não existe.`,
        'DIRETORIO_INEXISTENTE'
      );
    }
    
    try {
      fs.accessSync(dir, fs.constants.W_OK);
    } catch {
      throw new ValidacaoErro(
        `❌ Erro: sem permissão para escrever em ${caminho}.`,
        'SEM_PERMISSAO'
      );
    }
    
    return true;
  } catch (erro) {
    if (erro instanceof ValidacaoErro) throw erro;
    throw new ValidacaoErro(
      `❌ Erro: sem permissão para escrever em ${caminho}.`,
      'SEM_PERMISSAO'
    );
  }
}

export function validarQualidade(valor, tipo, min = 1, max = 100) {
  const num = parseInt(valor);
  
  if (isNaN(num)) {
    throw new ValidacaoErro(
      `❌ Erro: qualidade inválida. Use um número entre ${min} e ${max}.`,
      'QUALIDADE_INVALIDA'
    );
  }
  
  if (num < min || num > max) {
    throw new ValidacaoErro(
      `❌ Erro: qualidade deve estar entre ${min} e ${max}.`,
      'QUALIDADE_FORA_RANGE'
    );
  }
  
  return num;
}

export function validarResolucao(resolucao) {
  const resolucoesValidas = {
    '8k': { largura: 7680, altura: 4320 },
    '4k': { largura: 3840, altura: 2160 },
    '1080p': { largura: 1920, altura: 1080 },
    '1080i': { largura: 1920, altura: 1080 },
    '720p': { largura: 1280, altura: 720 },
    '720i': { largura: 1280, altura: 720 },
    '480p': { largura: 854, altura: 480 },
    '480i': { largura: 854, altura: 480 },
    '360p': { largura: 640, altura: 360 },
    '240p': { largura: 426, altura: 240 }
  };
  
  const res = resolucao.toLowerCase().replace(/[pi]/g, '').replace(/^:/, 'p');
  
  if (!resolucoesValidas[res]) {
    throw new ValidacaoErro(
      `❌ Erro: resolução inválida. Use: ${Object.keys(resolucoesValidas).join(', ')}`,
      'RESOLUCAO_INVALIDA'
    );
  }
  
  return resolucoesValidas[res];
}

export function validarCodec(codec, categoria) {
  const codecsValidos = {
    video: ['libx264', 'libx265', 'libvpx', 'libvpx-vp9', 'h264', 'hevc', 'vp8', 'vp9', 'av1', 'mpeg4', 'xvid', 'divx'],
    audio: ['aac', 'mp3', 'libopus', 'libvorbis', 'flac', 'ac3', 'dts', 'pcm']
  };
  
  const codecs = codecsValidos[categoria] || [];
  const codecLower = codec.toLowerCase();
  
  if (!codecs.includes(codecLower)) {
    throw new ValidacaoErro(
      `❌ Erro: codec inválido para ${categoria}. Use: ${codecs.join(', ')}`,
      'CODEC_INVALIDO'
    );
  }
  
  return codecLower;
}

export function validarBitrate(bitrate) {
  const bitrateRegex = /^(\d+)(k|m)?b?$/i;
  const match = bitrate.match(bitrateRegex);
  
  if (!match) {
    throw new ValidacaoErro(
      `❌ Erro: bitrate inválido. Use formato como: 128k, 192k, 320k, 1M`,
      'BITRATE_INVALIDO'
    );
  }
  
  const valor = parseInt(match[1]);
  const unidade = (match[2] || 'k').toLowerCase();
  
  return {
    valor,
    unidade,
    toString: () => `${valor}${unidade}`
  };
}

export function validarTaxaAmostragem(taxa) {
  const taxasValidas = [8000, 11025, 16000, 22050, 32000, 44100, 48000, 64000, 88200, 96000];
  
  if (!taxasValidas.includes(taxa)) {
    throw new ValidacaoErro(
      `❌ Erro: taxa de amostragem inválida. Use: ${taxasValidas.join(', ')}`,
      'TAXA_AMOSTRAGEM_INVALIDA'
    );
  }
  
  return taxa;
}

export function validarCanais(canais) {
  const c = parseInt(canais);
  
  if (isNaN(c) || c < 1 || c > 8) {
    throw new ValidacaoErro(
      `❌ Erro: número de canais inválido. Use: 1 (mono), 2 (estéreo), etc.`,
      'CANAIS_INVALIDOS'
    );
  }
  
  return c;
}

export function getMensagemErro(erro) {
  if (erro instanceof ValidacaoErro) {
    return erro.message;
  }
  
  const mensagem = erro.message || '';
  
  if (mensagem.includes('ENOENT') || mensagem.includes('not found')) {
    return '❌ Erro: arquivo de entrada não encontrado.';
  }
  
  if (mensagem.includes('corrupt') || mensagem.includes('invalid')) {
    return '❌ Erro: o arquivo parece estar corrompido.';
  }
  
  if (mensagem.includes('EACCES') || mensagem.includes('permission')) {
    return '❌ Erro: sem permissão para acessar o arquivo.';
  }
  
  if (mensagem.includes('format') || mensagem.includes('decode')) {
    return '❌ Erro: formato de arquivo não reconhecido.';
  }
  
  return `❌ Erro: ${mensagem}`;
}
