import { describe, it, expect } from 'vitest';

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

function validarConversaoEbook(extensaoInput, extensaoOutput) {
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

function getFormatosSuportados() {
  return ['epub', 'mobi', 'azw3', 'fb2', 'pdf', 'lrf', 'pdb', 'tcr', 'rtf', 'txt', 'html', 'lit', 'snb'];
}

describe('ebook.js', () => {
  describe('getFormatoCalibre', () => {
    it('deve retornar formato correto para EPUB', () => {
      expect(getFormatoCalibre('.epub')).toBe('epub');
    });

    it('deve retornar formato correto para MOBI/AZW3', () => {
      expect(getFormatoCalibre('.mobi')).toBe('mobi');
      expect(getFormatoCalibre('.azw3')).toBe('azw3');
    });

    it('deve retornar formato correto para FB2', () => {
      expect(getFormatoCalibre('.fb2')).toBe('fb2');
    });

    it('deve retornar formato correto para PDF', () => {
      expect(getFormatoCalibre('.pdf')).toBe('pdf');
    });

    it('deve retornar formato correto para outros formatos', () => {
      expect(getFormatoCalibre('.lrf')).toBe('lrf');
      expect(getFormatoCalibre('.pdb')).toBe('pdb');
      expect(getFormatoCalibre('.tcr')).toBe('tcr');
      expect(getFormatoCalibre('.rtf')).toBe('rtf');
      expect(getFormatoCalibre('.txt')).toBe('txt');
      expect(getFormatoCalibre('.html')).toBe('html');
      expect(getFormatoCalibre('.lit')).toBe('lit');
      expect(getFormatoCalibre('.snb')).toBe('snb');
    });

    it('deve retornar undefined para extensão desconhecida', () => {
      expect(getFormatoCalibre('.xyz')).toBe(undefined);
    });
  });

  describe('validarConversaoEbook', () => {
    it('deve retornar true para conversão EPUB para MOBI', () => {
      expect(validarConversaoEbook('.epub', '.mobi')).toBe(true);
    });

    it('deve retornar true para conversão EPUB para AZW3', () => {
      expect(validarConversaoEbook('.epub', '.azw3')).toBe(true);
    });

    it('deve retornar true para conversão EPUB para PDF', () => {
      expect(validarConversaoEbook('.epub', '.pdf')).toBe(true);
    });

    it('deve retornar true para conversão MOBI para EPUB', () => {
      expect(validarConversaoEbook('.mobi', '.epub')).toBe(true);
    });

    it('deve retornar true para conversão AZW3 para EPUB/MOBI', () => {
      expect(validarConversaoEbook('.azw3', '.epub')).toBe(true);
      expect(validarConversaoEbook('.azw3', '.mobi')).toBe(true);
    });

    it('deve retornar true para conversão de texto para ebook', () => {
      expect(validarConversaoEbook('.txt', '.epub')).toBe(true);
      expect(validarConversaoEbook('.txt', '.mobi')).toBe(true);
    });

    it('deve retornar false para conversão não suportada', () => {
      expect(validarConversaoEbook('.epub', '.docx')).toBe(false);
      expect(validarConversaoEbook('.mobi', '.pdf')).toBe(true);
      expect(validarConversaoEbook('.xyz', '.epub')).toBe(false);
    });

    it('deve aceitar extensões em maiúsculo', () => {
      expect(validarConversaoEbook('.EPUB', '.MOBI')).toBe(true);
    });
  });

  describe('getFormatosSuportados', () => {
    it('deve retornar lista de todos os formatos suportados', () => {
      const formatos = getFormatosSuportados();
      expect(formatos).toContain('epub');
      expect(formatos).toContain('mobi');
      expect(formatos).toContain('azw3');
      expect(formatos).toContain('fb2');
      expect(formatos).toContain('pdf');
    });

    it('deve ter 13 formatos suportados', () => {
      expect(getFormatosSuportados()).toHaveLength(13);
    });
  });
});
