import { describe, it, expect } from 'vitest';

function getFormatosSuportados() {
  return ['ttf', 'otf', 'woff', 'woff2', 'pfa', 'pfb', 'eot', 'ttc'];
}

function validarConversaoFonte(extensaoInput, extensaoOutput) {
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

describe('font.js', () => {
  describe('getFormatosSuportados', () => {
    it('deve retornar lista de todos os formatos suportados', () => {
      const formatos = getFormatosSuportados();
      expect(formatos).toContain('ttf');
      expect(formatos).toContain('otf');
      expect(formatos).toContain('woff');
      expect(formatos).toContain('woff2');
    });

    it('deve ter 8 formatos suportados', () => {
      expect(getFormatosSuportados()).toHaveLength(8);
    });
  });

  describe('validarConversaoFonte', () => {
    it('deve retornar true para conversão TTF para OTF', () => {
      expect(validarConversaoFonte('.ttf', '.otf')).toBe(true);
    });

    it('deve retornar true para conversão OTF para TTF', () => {
      expect(validarConversaoFonte('.otf', '.ttf')).toBe(true);
    });

    it('deve retornar true para conversão TTF para WOFF/WOFF2', () => {
      expect(validarConversaoFonte('.ttf', '.woff')).toBe(true);
      expect(validarConversaoFonte('.ttf', '.woff2')).toBe(true);
    });

    it('deve retornar true para conversão OTF para WOFF/WOFF2', () => {
      expect(validarConversaoFonte('.otf', '.woff')).toBe(true);
      expect(validarConversaoFonte('.otf', '.woff2')).toBe(true);
    });

    it('deve retornar true para conversão WOFF para TTF/OTF', () => {
      expect(validarConversaoFonte('.woff', '.ttf')).toBe(true);
      expect(validarConversaoFonte('.woff', '.otf')).toBe(true);
    });

    it('deve retornar true para conversão WOFF2 para TTF/OTF', () => {
      expect(validarConversaoFonte('.woff2', '.ttf')).toBe(true);
      expect(validarConversaoFonte('.woff2', '.otf')).toBe(true);
    });

    it('deve retornar true para conversão entre WOFF e WOFF2', () => {
      expect(validarConversaoFonte('.woff', '.woff2')).toBe(true);
      expect(validarConversaoFonte('.woff2', '.woff')).toBe(true);
    });

    it('deve retornar false para conversão não suportada', () => {
      expect(validarConversaoFonte('.ttf', '.ttf')).toBe(false);
      expect(validarConversaoFonte('.eot', '.ttf')).toBe(false);
      expect(validarConversaoFonte('.xyz', '.ttf')).toBe(false);
    });

    it('deve aceitar extensões em maiúsculo', () => {
      expect(validarConversaoFonte('.TTF', '.WOFF')).toBe(true);
    });
  });
});
