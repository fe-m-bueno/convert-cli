import { describe, it, expect } from 'vitest';
import {
  ValidacaoErro,
  validarConversao,
  validarQualidade,
  validarResolucao,
  validarCodec,
  validarBitrate,
  validarTaxaAmostragem,
  validarCanais,
  getMensagemErro
} from '../src/utils/validate.js';

describe('validate.js', () => {
  describe('ValidacaoErro', () => {
    it('deve criar erro com mensagem e código', () => {
      const erro = new ValidacaoErro('Mensagem de erro', 'CODIGO_ERRO');
      expect(erro.message).toBe('Mensagem de erro');
      expect(erro.codigo).toBe('CODIGO_ERRO');
      expect(erro.name).toBe('ValidacaoErro');
      expect(erro).toBeInstanceOf(Error);
    });

    it('deve usar código padrão se não fornecido', () => {
      const erro = new ValidacaoErro('Mensagem');
      expect(erro.codigo).toBe('VALIDACAO_ERRO');
    });
  });

  describe('validarConversao', () => {
    it('deve retornar true para conversão válida', () => {
      expect(validarConversao('jpg', 'png', 'imagem')).toBe(true);
      expect(validarConversao('.mp4', '.webm', 'video')).toBe(true);
      expect(validarConversao('MP3', 'WAV', 'audio')).toBe(true);
    });

    it('deve lançar erro para conversão não suportada', () => {
      expect(() => validarConversao('xyz', 'png', 'imagem')).toThrow(ValidacaoErro);
      expect(() => validarConversao('jpg', 'xyz', 'imagem')).toThrow(ValidacaoErro);
    });

    it('deve lançar erro para categoria nula', () => {
      expect(() => validarConversao('jpg', 'png', null)).toThrow(ValidacaoErro);
    });
  });

  describe('validarQualidade', () => {
    it('deve retornar número para qualidade válida', () => {
      expect(validarQualidade('80', 'imagem')).toBe(80);
      expect(validarQualidade(100, 'imagem')).toBe(100);
      expect(validarQualidade('1', 'imagem')).toBe(1);
    });

    it('deve lançar erro para qualidade inválida', () => {
      expect(() => validarQualidade('abc', 'imagem')).toThrow(ValidacaoErro);
      expect(() => validarQualidade('0', 'imagem')).toThrow(ValidacaoErro);
      expect(() => validarQualidade('101', 'imagem')).toThrow(ValidacaoErro);
    });

    it('deve respeitar range customizado', () => {
      expect(validarQualidade('50', 'video', 0, 51)).toBe(50);
      expect(() => validarQualidade('52', 'video', 0, 51)).toThrow(ValidacaoErro);
    });
  });

  describe('validarResolucao', () => {
    it('deve retornar dimensões para resolução válida', () => {
      expect(validarResolucao('4k')).toEqual({ largura: 3840, altura: 2160 });
      expect(validarResolucao('8k')).toEqual({ largura: 7680, altura: 4320 });
    });

    it('deve aceitar variações de case', () => {
      expect(validarResolucao('4K')).toEqual({ largura: 3840, altura: 2160 });
      expect(validarResolucao('8K')).toEqual({ largura: 7680, altura: 4320 });
    });

    it('deve lançar erro para resolução inválida', () => {
      expect(() => validarResolucao('invalida')).toThrow(ValidacaoErro);
      expect(() => validarResolucao('100p')).toThrow(ValidacaoErro);
    });
  });

  describe('validarCodec', () => {
    it('deve retornar codec válido para vídeo', () => {
      expect(validarCodec('libx264', 'video')).toBe('libx264');
      expect(validarCodec('H264', 'video')).toBe('h264');
      expect(validarCodec('libx265', 'video')).toBe('libx265');
      expect(validarCodec('HEVC', 'video')).toBe('hevc');
    });

    it('deve retornar codec válido para áudio', () => {
      expect(validarCodec('aac', 'audio')).toBe('aac');
      expect(validarCodec('MP3', 'audio')).toBe('mp3');
      expect(validarCodec('flac', 'audio')).toBe('flac');
    });

    it('deve lançar erro para codec inválido', () => {
      expect(() => validarCodec('invalido', 'video')).toThrow(ValidacaoErro);
      expect(() => validarCodec('invalido', 'audio')).toThrow(ValidacaoErro);
    });
  });

  describe('validarBitrate', () => {
    it('deve retornar objeto de bitrate válido', () => {
      const result = validarBitrate('192k');
      expect(result.valor).toBe(192);
      expect(result.unidade).toBe('k');
      expect(result.toString()).toBe('192k');
    });

    it('deve aceitar diferentes formatos', () => {
      expect(validarBitrate('128k').valor).toBe(128);
      expect(validarBitrate('320k').valor).toBe(320);
      expect(validarBitrate('1M').valor).toBe(1);
      expect(validarBitrate('192').valor).toBe(192);
    });

    it('deve lançar erro para bitrate inválido', () => {
      expect(() => validarBitrate('abc')).toThrow(ValidacaoErro);
      expect(() => validarBitrate('')).toThrow(ValidacaoErro);
    });
  });

  describe('validarTaxaAmostragem', () => {
    it('deve retornar taxa válida', () => {
      expect(validarTaxaAmostragem(44100)).toBe(44100);
      expect(validarTaxaAmostragem(48000)).toBe(48000);
      expect(validarTaxaAmostragem(22050)).toBe(22050);
    });

    it('deve lançar erro para taxa inválida', () => {
      expect(() => validarTaxaAmostragem(12345)).toThrow(ValidacaoErro);
      expect(() => validarTaxaAmostragem(0)).toThrow(ValidacaoErro);
    });
  });

  describe('validarCanais', () => {
    it('deve retornar número de canais válido', () => {
      expect(validarCanais(1)).toBe(1);
      expect(validarCanais(2)).toBe(2);
      expect(validarCanais(6)).toBe(6);
      expect(validarCanais(8)).toBe(8);
    });

    it('deve aceitar string numérica', () => {
      expect(validarCanais('2')).toBe(2);
    });

    it('deve lançar erro para canais inválidos', () => {
      expect(() => validarCanais(0)).toThrow(ValidacaoErro);
      expect(() => validarCanais(9)).toThrow(ValidacaoErro);
      expect(() => validarCanais('abc')).toThrow(ValidacaoErro);
    });
  });

  describe('getMensagemErro', () => {
    it('deve retornar mensagem de ValidacaoErro', () => {
      const erro = new ValidacaoErro('Mensagem personalizada', 'CODIGO');
      expect(getMensagemErro(erro)).toBe('Mensagem personalizada');
    });

    it('deve retornar mensagem para arquivo não encontrado', () => {
      const erro = new Error('ENOENT: no such file');
      expect(getMensagemErro(erro)).toContain('arquivo de entrada não encontrado');
    });

    it('deve retornar mensagem para erro de permissão', () => {
      const erro = new Error('EACCES: permission denied');
      expect(getMensagemErro(erro)).toContain('sem permissão');
    });

    it('deve retornar mensagem para arquivo corrompido', () => {
      const erro = new Error('corrupt file');
      expect(getMensagemErro(erro)).toContain('corrompido');
    });

    it('deve retornar mensagem padrão para erro genérico', () => {
      const erro = new Error('Erro genérico');
      expect(getMensagemErro(erro)).toBe('❌ Erro: Erro genérico');
    });
  });
});
