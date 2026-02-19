import { describe, it, expect, vi } from 'vitest';
import {
  detectarPorExtensao,
  detectarPorMimeType,
  getExtensaoValida,
  eFormatoValido,
  getCategoriaDoFormato
} from '../src/utils/detect.js';

describe('detect.js', () => {
  describe('detectarPorExtensao', () => {
    it('deve detectar tipo por extensão de imagem', () => {
      const result = detectarPorExtensao('jpg');
      expect(result.extensao).toBe('jpg');
      expect(result.categoria).toBe('imagem');
      expect(result.mimeType).toBe('image/jpeg');
    });

    it('deve detectar tipo por extensão de vídeo', () => {
      const result = detectarPorExtensao('mp4');
      expect(result.extensao).toBe('mp4');
      expect(result.categoria).toBe('video');
      expect(result.mimeType).toBe('video/mp4');
    });

    it('deve detectar tipo por extensão de áudio', () => {
      const result = detectarPorExtensao('mp3');
      expect(result.extensao).toBe('mp3');
      expect(result.categoria).toBe('audio');
      expect(result.mimeType).toBe('audio/mpeg');
    });

    it('deve detectar tipo por extensão de documento', () => {
      const result = detectarPorExtensao('pdf');
      expect(result.extensao).toBe('pdf');
      expect(result.categoria).toBe('documento');
      expect(result.mimeType).toBe('application/pdf');
    });

    it('deve lidar com extensão com ponto', () => {
      const result = detectarPorExtensao('.png');
      expect(result.extensao).toBe('png');
      expect(result.categoria).toBe('imagem');
    });

    it('deve lidar com extensão em maiúsculo', () => {
      const result = detectarPorExtensao('PNG');
      expect(result.extensao).toBe('png');
      expect(result.categoria).toBe('imagem');
    });

    it('deve retornar categoria null para extensão desconhecida', () => {
      const result = detectarPorExtensao('xyz');
      expect(result.extensao).toBe('xyz');
      expect(result.categoria).toBe(null);
    });
  });

  describe('detectarPorMimeType', () => {
    it('deve detectar categoria por mime type de imagem', () => {
      expect(detectarPorMimeType('image/jpeg').categoria).toBe('imagem');
      expect(detectarPorMimeType('image/png').categoria).toBe('imagem');
      expect(detectarPorMimeType('image/webp').categoria).toBe('imagem');
    });

    it('deve detectar categoria por mime type de vídeo', () => {
      expect(detectarPorMimeType('video/mp4').categoria).toBe('video');
      expect(detectarPorMimeType('video/webm').categoria).toBe('video');
    });

    it('deve detectar categoria por mime type de áudio', () => {
      expect(detectarPorMimeType('audio/mpeg').categoria).toBe('audio');
      expect(detectarPorMimeType('audio/wav').categoria).toBe('audio');
    });

    it('deve detectar categoria por mime type de documento', () => {
      expect(detectarPorMimeType('application/pdf').categoria).toBe('documento');
      expect(detectarPorMimeType('text/plain').categoria).toBe('documento');
    });

    it('deve retornar categoria null para mime type desconhecido', () => {
      expect(detectarPorMimeType('application/unknown').categoria).toBe(null);
    });
  });

  describe('getExtensaoValida', () => {
    it('deve retornar extensão válida para categoria', () => {
      expect(getExtensaoValida('imagem', 'jpg')).toBe('jpg');
      expect(getExtensaoValida('video', 'mp4')).toBe('mp4');
      expect(getExtensaoValida('audio', 'mp3')).toBe('mp3');
    });

    it('deve lidar com extensão com ponto', () => {
      expect(getExtensaoValida('imagem', '.png')).toBe('png');
    });

    it('deve retornar null para extensão inválida', () => {
      expect(getExtensaoValida('imagem', 'xyz')).toBe(null);
    });

    it('deve retornar null para categoria inválida', () => {
      expect(getExtensaoValida('invalida', 'jpg')).toBe(null);
    });
  });

  describe('eFormatoValido', () => {
    it('deve retornar true para formato válido', () => {
      expect(eFormatoValido('jpg')).toBe(true);
      expect(eFormatoValido('png')).toBe(true);
      expect(eFormatoValido('mp4')).toBe(true);
      expect(eFormatoValido('mp3')).toBe(true);
      expect(eFormatoValido('pdf')).toBe(true);
      expect(eFormatoValido('zip')).toBe(true);
      expect(eFormatoValido('epub')).toBe(true);
      expect(eFormatoValido('ttf')).toBe(true);
    });

    it('deve lidar com extensão com ponto', () => {
      expect(eFormatoValido('.jpg')).toBe(true);
    });

    it('deve retornar false para formato inválido', () => {
      expect(eFormatoValido('xyz')).toBe(false);
      expect(eFormatoValido('desconhecido')).toBe(false);
    });
  });

  describe('getCategoriaDoFormato', () => {
    it('deve retornar categoria correta para formato', () => {
      expect(getCategoriaDoFormato('jpg')).toBe('imagem');
      expect(getCategoriaDoFormato('mp4')).toBe('video');
      expect(getCategoriaDoFormato('mp3')).toBe('audio');
      expect(getCategoriaDoFormato('pdf')).toBe('documento');
      expect(getCategoriaDoFormato('zip')).toBe('archive');
      expect(getCategoriaDoFormato('epub')).toBe('ebook');
      expect(getCategoriaDoFormato('mobi')).toBe('ebook');
      expect(getCategoriaDoFormato('ttf')).toBe('fonte');
    });
  });
});
