import { describe, it, expect } from 'vitest';

function validarArquivo(arquivoPath) {
  const extensao = arquivoPath.toLowerCase().slice(arquivoPath.lastIndexOf('.'));
  const formatosValidos = ['.zip', '.tar', '.tgz', '.tar.gz', '.tar.bz2', '.7z', '.rar', '.jar', '.cpio', '.gz', '.bz2'];
  
  return formatosValidos.includes(extensao);
}

describe('archive.js', () => {
  describe('validarArquivo', () => {
    it('deve retornar true para ZIP', () => {
      expect(validarArquivo('arquivo.zip')).toBe(true);
      expect(validarArquivo('ARQUIVO.ZIP')).toBe(true);
    });

    it('deve retornar true para TAR', () => {
      expect(validarArquivo('arquivo.tar')).toBe(true);
      expect(validarArquivo('arquivo.tgz')).toBe(true);
    });

    it('deve retornar true para TAR.GZ', () => {
      expect(validarArquivo('arquivo.tar.gz')).toBe(true);
    });

    it('deve retornar true para TAR.BZ2', () => {
      expect(validarArquivo('arquivo.tar.bz2')).toBe(true);
    });

    it('deve retornar true para 7Z', () => {
      expect(validarArquivo('arquivo.7z')).toBe(true);
    });

    it('deve retornar true para RAR', () => {
      expect(validarArquivo('arquivo.rar')).toBe(true);
    });

    it('deve retornar true para JAR', () => {
      expect(validarArquivo('arquivo.jar')).toBe(true);
    });

    it('deve retornar true para CPIO', () => {
      expect(validarArquivo('arquivo.cpio')).toBe(true);
    });

    it('deve retornar true para GZ', () => {
      expect(validarArquivo('arquivo.gz')).toBe(true);
    });

    it('deve retornar true para BZ2', () => {
      expect(validarArquivo('arquivo.bz2')).toBe(true);
    });

    it('deve retornar false para extensão não suportada', () => {
      expect(validarArquivo('arquivo.xyz')).toBe(false);
      expect(validarArquivo('arquivo.pdf')).toBe(false);
      expect(validarArquivo('arquivo.doc')).toBe(false);
    });

    it('deve retornar false para arquivo sem extensão', () => {
      expect(validarArquivo('arquivo')).toBe(false);
    });
  });
});
