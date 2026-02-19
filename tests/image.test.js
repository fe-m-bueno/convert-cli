import { describe, it, expect } from 'vitest';
import { detectarMotorNecessario } from '../src/converters/image.js';

describe('image.js', () => {
  describe('detectarMotorNecessario', () => {
    it('deve retornar sharp para formatos suportados pelo Sharp', () => {
      expect(detectarMotorNecessario('jpg', 'png')).toBe('sharp');
      expect(detectarMotorNecessario('png', 'webp')).toBe('sharp');
      expect(detectarMotorNecessario('jpeg', 'avif')).toBe('sharp');
      expect(detectarMotorNecessario('gif', 'tiff')).toBe('sharp');
      expect(detectarMotorNecessario('bmp', 'heic')).toBe('sharp');
    });

    it('deve retornar imagemagick para formatos específicos', () => {
      expect(detectarMotorNecessario('svg', 'png')).toBe('imagemagick');
      expect(detectarMotorNecessario('psd', 'jpg')).toBe('imagemagick');
      expect(detectarMotorNecessario('pdf', 'png')).toBe('imagemagick');
      expect(detectarMotorNecessario('jpg', 'ico')).toBe('imagemagick');
      expect(detectarMotorNecessario('png', 'eps')).toBe('imagemagick');
    });

    it('deve retornar imagemagick para RAW formats', () => {
      expect(detectarMotorNecessario('dng', 'jpg')).toBe('imagemagick');
      expect(detectarMotorNecessario('cr2', 'png')).toBe('imagemagick');
      expect(detectarMotorNecessario('nef', 'jpg')).toBe('imagemagick');
      expect(detectarMotorNecessario('arw', 'png')).toBe('imagemagick');
    });

    it('deve aceitar extensões com ou sem ponto', () => {
      expect(detectarMotorNecessario('.jpg', '.png')).toBe('sharp');
      expect(detectarMotorNecessario('JPG', 'PNG')).toBe('sharp');
    });
  });
});
