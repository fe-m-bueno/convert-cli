import { describe, it, expect } from 'vitest';
import {
  FORMATOS,
  CATEGORIAS,
  getCategoriaPorExtensao,
  getCategoriaPorMimeType,
  getExtensoesPorCategoria,
  getFormatosInput,
  getFormatosOutput,
  podeConverter,
  getFormatosCompativeis,
  getNomeCategoria,
  listarCategorias
} from '../src/utils/formats.js';

describe('formats.js', () => {
  describe('FORMATOS', () => {
    it('deve ter todas as categorias esperadas', () => {
      expect(FORMATOS).toHaveProperty('imagem');
      expect(FORMATOS).toHaveProperty('video');
      expect(FORMATOS).toHaveProperty('audio');
      expect(FORMATOS).toHaveProperty('documento');
      expect(FORMATOS).toHaveProperty('archive');
      expect(FORMATOS).toHaveProperty('ebook');
      expect(FORMATOS).toHaveProperty('fonte');
    });

    it('cada categoria deve ter nome, ext, readWrite e mimeTypes', () => {
      for (const [categoria, dados] of Object.entries(FORMATOS)) {
        expect(dados).toHaveProperty('nome');
        expect(dados).toHaveProperty('ext');
        expect(dados).toHaveProperty('readWrite');
        expect(dados).toHaveProperty('mimeTypes');
        expect(Array.isArray(dados.ext)).toBe(true);
        expect(Array.isArray(dados.readWrite)).toBe(true);
        expect(Array.isArray(dados.mimeTypes)).toBe(true);
      }
    });
  });

  describe('CATEGORIAS', () => {
    it('deve conter todas as categorias', () => {
      expect(CATEGORIAS).toEqual([
        'imagem',
        'video',
        'audio',
        'documento',
        'archive',
        'ebook',
        'fonte'
      ]);
    });
  });

  describe('getCategoriaPorExtensao', () => {
    it('deve retornar categoria correta para extensões de imagem', () => {
      expect(getCategoriaPorExtensao('jpg')).toBe('imagem');
      expect(getCategoriaPorExtensao('.png')).toBe('imagem');
      expect(getCategoriaPorExtensao('WEBP')).toBe('imagem');
      expect(getCategoriaPorExtensao('.GIF')).toBe('imagem');
    });

    it('deve retornar categoria correta para extensões de vídeo', () => {
      expect(getCategoriaPorExtensao('mp4')).toBe('video');
      expect(getCategoriaPorExtensao('.mkv')).toBe('video');
      expect(getCategoriaPorExtensao('AVI')).toBe('video');
    });

    it('deve retornar categoria correta para extensões de áudio', () => {
      expect(getCategoriaPorExtensao('mp3')).toBe('audio');
      expect(getCategoriaPorExtensao('.wav')).toBe('audio');
      expect(getCategoriaPorExtensao('FLAC')).toBe('audio');
    });

    it('deve retornar categoria correta para extensões de documento', () => {
      expect(getCategoriaPorExtensao('pdf')).toBe('documento');
      expect(getCategoriaPorExtensao('.docx')).toBe('documento');
      expect(getCategoriaPorExtensao('TXT')).toBe('documento');
    });

    it('deve retornar categoria correta para extensões de archive', () => {
      expect(getCategoriaPorExtensao('zip')).toBe('archive');
      expect(getCategoriaPorExtensao('.tar')).toBe('archive');
      expect(getCategoriaPorExtensao('7Z')).toBe('archive');
    });

    it('deve retornar categoria correta para extensões de ebook', () => {
      expect(getCategoriaPorExtensao('epub')).toBe('ebook');
      expect(getCategoriaPorExtensao('.mobi')).toBe('ebook');
      expect(getCategoriaPorExtensao('AZW3')).toBe('ebook');
      expect(getCategoriaPorExtensao('fb2')).toBe('ebook');
    });

    it('deve retornar categoria correta para extensões de fonte', () => {
      expect(getCategoriaPorExtensao('ttf')).toBe('fonte');
      expect(getCategoriaPorExtensao('.otf')).toBe('fonte');
      expect(getCategoriaPorExtensao('WOFF')).toBe('fonte');
    });

    it('deve retornar null para extensão desconhecida', () => {
      expect(getCategoriaPorExtensao('xyz')).toBe(null);
      expect(getCategoriaPorExtensao('.desconhecido')).toBe(null);
    });
  });

  describe('getCategoriaPorMimeType', () => {
    it('deve retornar categoria correta para mime types de imagem', () => {
      expect(getCategoriaPorMimeType('image/jpeg')).toBe('imagem');
      expect(getCategoriaPorMimeType('image/png')).toBe('imagem');
      expect(getCategoriaPorMimeType('image/webp')).toBe('imagem');
    });

    it('deve retornar categoria correta para mime types de vídeo', () => {
      expect(getCategoriaPorMimeType('video/mp4')).toBe('video');
      expect(getCategoriaPorMimeType('video/x-matroska')).toBe('video');
      expect(getCategoriaPorMimeType('video/webm')).toBe('video');
    });

    it('deve retornar categoria correta para mime types de áudio', () => {
      expect(getCategoriaPorMimeType('audio/mpeg')).toBe('audio');
      expect(getCategoriaPorMimeType('audio/wav')).toBe('audio');
      expect(getCategoriaPorMimeType('audio/flac')).toBe('audio');
    });

    it('deve retornar categoria correta para mime types de documento', () => {
      expect(getCategoriaPorMimeType('application/pdf')).toBe('documento');
      expect(getCategoriaPorMimeType('text/plain')).toBe('documento');
      expect(getCategoriaPorMimeType('text/html')).toBe('documento');
    });

    it('deve retornar null para mime type desconhecido', () => {
      expect(getCategoriaPorMimeType('application/unknown')).toBe(null);
      expect(getCategoriaPorMimeType('text/custom')).toBe(null);
    });
  });

  describe('getExtensoesPorCategoria', () => {
    it('deve retornar extensões para categoria válida', () => {
      const extsImagem = getExtensoesPorCategoria('imagem');
      expect(extsImagem).toContain('jpg');
      expect(extsImagem).toContain('png');
      expect(extsImagem).toContain('webp');
    });

    it('deve retornar array vazio para categoria inválida', () => {
      expect(getExtensoesPorCategoria('invalida')).toEqual([]);
    });
  });

  describe('getFormatosInput', () => {
    it('deve retornar formatos de entrada para categoria válida', () => {
      const inputs = getFormatosInput('imagem');
      expect(inputs).toContain('jpg');
      expect(inputs).toContain('png');
      expect(inputs).toContain('heic');
    });

    it('deve retornar array vazio para categoria inválida', () => {
      expect(getFormatosInput('invalida')).toEqual([]);
    });
  });

  describe('getFormatosOutput', () => {
    it('deve retornar formatos de saída para categoria válida', () => {
      const outputs = getFormatosOutput('imagem');
      expect(outputs).toContain('jpg');
      expect(outputs).toContain('png');
      expect(outputs).toContain('webp');
    });

    it('deve retornar array vazio para categoria inválida', () => {
      expect(getFormatosOutput('invalida')).toEqual([]);
    });
  });

  describe('podeConverter', () => {
    it('deve retornar true para conversão válida', () => {
      expect(podeConverter('jpg', 'png', 'imagem')).toBe(true);
      expect(podeConverter('mp4', 'webm', 'video')).toBe(true);
      expect(podeConverter('mp3', 'wav', 'audio')).toBe(true);
      expect(podeConverter('pdf', 'docx', 'documento')).toBe(true);
    });

    it('deve retornar false para conversão inválida', () => {
      expect(podeConverter('xyz', 'png', 'imagem')).toBe(false);
      expect(podeConverter('jpg', 'xyz', 'imagem')).toBe(false);
      expect(podeConverter('jpg', 'png', 'invalida')).toBe(false);
    });

    it('deve aceitar extensões com ou sem ponto', () => {
      expect(podeConverter('.jpg', '.png', 'imagem')).toBe(true);
      expect(podeConverter('JPG', 'PNG', 'imagem')).toBe(true);
    });
  });

  describe('getFormatosCompativeis', () => {
    it('deve retornar formatos compatíveis para extensão válida', () => {
      const formatos = getFormatosCompativeis('jpg', 'imagem');
      expect(formatos.length).toBeGreaterThan(0);
      expect(formatos).toContain('png');
      expect(formatos).toContain('webp');
    });

    it('deve retornar array vazio para extensão inválida', () => {
      expect(getFormatosCompativeis('xyz', 'imagem')).toEqual([]);
    });

    it('deve retornar array vazio para categoria inválida', () => {
      expect(getFormatosCompativeis('jpg', 'invalida')).toEqual([]);
    });
  });

  describe('getNomeCategoria', () => {
    it('deve retornar nome correto para categoria válida', () => {
      expect(getNomeCategoria('imagem')).toBe('Imagem');
      expect(getNomeCategoria('video')).toBe('Vídeo');
      expect(getNomeCategoria('audio')).toBe('Áudio');
      expect(getNomeCategoria('documento')).toBe('Documento');
      expect(getNomeCategoria('archive')).toBe('Arquivo');
      expect(getNomeCategoria('ebook')).toBe('E-Book');
      expect(getNomeCategoria('fonte')).toBe('Fonte');
    });

    it('deve retornar a própria categoria para categoria inválida', () => {
      expect(getNomeCategoria('invalida')).toBe('invalida');
    });
  });

  describe('listarCategorias', () => {
    it('deve retornar lista de todas as categorias', () => {
      const categorias = listarCategorias();
      expect(categorias).toHaveLength(7);
      expect(categorias[0]).toHaveProperty('id');
      expect(categorias[0]).toHaveProperty('nome');
      expect(categorias[0]).toHaveProperty('extensoes');
      expect(categorias[0]).toHaveProperty('total');
    });

    it('deve ter total correto de extensões', () => {
      const categorias = listarCategorias();
      for (const cat of categorias) {
        expect(cat.total).toBe(cat.extensoes.length);
      }
    });
  });
});
