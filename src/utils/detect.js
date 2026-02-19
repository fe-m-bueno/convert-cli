/**
 * Detecção de tipo de arquivo pelo mime type e extensão
 */

import { readFile } from 'fs/promises';
import { extname } from 'path';
import * as fileType from 'file-type';
import mime from 'mime-types';
import { getCategoriaPorExtensao, getCategoriaPorMimeType, FORMATOS } from './formats.js';

export async function detectarTipo(arquivoPath) {
  const extensao = extname(arquivoPath).slice(1).toLowerCase();
  
  try {
    const buffer = await readFile(arquivoPath);
    const tipoDetectado = await fileType.fromBuffer(buffer);
    
    if (tipoDetectado) {
      const mimeType = tipoDetectado.mime;
      let categoria = getCategoriaPorMimeType(mimeType);
      
      if (!categoria) {
        categoria = getCategoriaPorExtensao(extensao);
      }
      
      return {
        extensao,
        mimeType,
        categoria,
        nomeArquivo: arquivoPath.split(/[/\\]/).pop(),
        mimeDetectado: true
      };
    }
  } catch (erro) {
    // Fallback para detecção apenas por extensão
  }
  
  // Fallback: detecção por extensão
  const mimeType = mime.lookup(extensao) || 'application/octet-stream';
  const categoria = getCategoriaPorExtensao(extensao) || getCategoriaPorMimeType(mimeType);
  
  return {
    extensao,
    mimeType,
    categoria,
    nomeArquivo: arquivoPath.split(/[/\\]/).pop(),
    mimeDetectado: false
  };
}

export function detectarPorExtensao(extensao) {
  const ext = extensao.toLowerCase().replace(/^\./, '');
  const mimeType = mime.lookup(ext) || 'application/octet-stream';
  const categoria = getCategoriaPorExtensao(ext) || getCategoriaPorMimeType(mimeType);
  
  return {
    extensao: ext,
    mimeType,
    categoria
  };
}

export function detectarPorMimeType(mimeType) {
  const categoria = getCategoriaPorMimeType(mimeType);
  return {
    mimeType,
    categoria
  };
}

export function getExtensaoValida(categoria, extensao) {
  const dados = FORMATOS[categoria];
  if (!dados) return null;
  
  const ext = extensao.toLowerCase().replace(/^\./, '');
  
  if (dados.ext.includes(ext)) {
    return ext;
  }
  
  return null;
}

export function eFormatoValido(extensao) {
  const ext = extensao.toLowerCase().replace(/^\./, '');
  
  for (const dados of Object.values(FORMATOS)) {
    if (dados.ext.includes(ext)) {
      return true;
    }
  }
  
  return false;
}

export function getCategoriaDoFormato(extensao) {
  return getCategoriaPorExtensao(extensao);
}
