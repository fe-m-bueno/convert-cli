import { describe, it, expect } from 'vitest';

function getCodecAudio(extensao) {
  const codecs = {
    '.mp3': 'libmp3lame',
    '.aac': 'aac',
    '.m4a': 'aac',
    '.ogg': 'libvorbis',
    '.opus': 'libopus',
    '.flac': 'flac',
    '.wav': 'pcm_s16le',
    '.wma': 'wmav2',
    '.ac3': 'ac3',
    '.mp2': 'mp2',
    '.amr': 'libopencore_amrnb',
    '.aiff': 'pcm_s16be',
    '.ape': 'ape',
    '.dts': 'dca',
    '.tta': 'tta'
  };
  
  return codecs[extensao] || 'aac';
}

function validarOpcoesAudio(opcoes) {
  const { bitrate, taxaAmostragem, canais } = opcoes;
  
  if (bitrate) {
    const bitratesValidos = ['64k', '96k', '128k', '192k', '256k', '320k', '448k'];
    if (!bitratesValidos.includes(bitrate)) {
      throw new Error(`Bitrate inválido. Use: ${bitratesValidos.join(', ')}`);
    }
  }
  
  if (taxaAmostragem) {
    const taxasValidas = [8000, 11025, 16000, 22050, 32000, 44100, 48000, 88200, 96000];
    if (!taxasValidas.includes(taxaAmostragem)) {
      throw new Error(`Taxa de amostragem inválida. Use: ${taxasValidas.join(', ')}`);
    }
  }
  
  if (canais && ![1, 2, 6, 8].includes(canais)) {
    throw new Error('Canais inválidos. Use: 1 (mono), 2 (estéreo), 6 (5.1), 8 (7.1)');
  }
  
  return true;
}

describe('audio.js', () => {
  describe('getCodecAudio', () => {
    it('deve retornar codec correto para MP3', () => {
      expect(getCodecAudio('.mp3')).toBe('libmp3lame');
    });

    it('deve retornar codec correto para AAC/M4A', () => {
      expect(getCodecAudio('.aac')).toBe('aac');
      expect(getCodecAudio('.m4a')).toBe('aac');
    });

    it('deve retornar codec correto para formatos sem perdas', () => {
      expect(getCodecAudio('.flac')).toBe('flac');
      expect(getCodecAudio('.wav')).toBe('pcm_s16le');
      expect(getCodecAudio('.aiff')).toBe('pcm_s16be');
    });

    it('deve retornar codec correto para OGG/Opus', () => {
      expect(getCodecAudio('.ogg')).toBe('libvorbis');
      expect(getCodecAudio('.opus')).toBe('libopus');
    });

    it('deve retornar codec correto para outros formatos', () => {
      expect(getCodecAudio('.wma')).toBe('wmav2');
      expect(getCodecAudio('.ac3')).toBe('ac3');
      expect(getCodecAudio('.mp2')).toBe('mp2');
      expect(getCodecAudio('.amr')).toBe('libopencore_amrnb');
      expect(getCodecAudio('.ape')).toBe('ape');
      expect(getCodecAudio('.dts')).toBe('dca');
      expect(getCodecAudio('.tta')).toBe('tta');
    });

    it('deve retornar aac como padrão para extensão desconhecida', () => {
      expect(getCodecAudio('.xyz')).toBe('aac');
    });
  });

  describe('validarOpcoesAudio', () => {
    it('deve retornar true para opções válidas', () => {
      expect(validarOpcoesAudio({ bitrate: '192k' })).toBe(true);
      expect(validarOpcoesAudio({ taxaAmostragem: 44100 })).toBe(true);
      expect(validarOpcoesAudio({ canais: 2 })).toBe(true);
    });

    it('deve aceitar todos os bitrates válidos', () => {
      const bitratesValidos = ['64k', '96k', '128k', '192k', '256k', '320k', '448k'];
      for (const bitrate of bitratesValidos) {
        expect(validarOpcoesAudio({ bitrate })).toBe(true);
      }
    });

    it('deve lançar erro para bitrate inválido', () => {
      expect(() => validarOpcoesAudio({ bitrate: '100k' })).toThrow('Bitrate inválido');
      expect(() => validarOpcoesAudio({ bitrate: 'invalid' })).toThrow('Bitrate inválido');
    });

    it('deve aceitar todas as taxas de amostragem válidas', () => {
      const taxasValidas = [8000, 11025, 16000, 22050, 32000, 44100, 48000, 88200, 96000];
      for (const taxa of taxasValidas) {
        expect(validarOpcoesAudio({ taxaAmostragem: taxa })).toBe(true);
      }
    });

    it('deve lançar erro para taxa de amostragem inválida', () => {
      expect(() => validarOpcoesAudio({ taxaAmostragem: 12345 })).toThrow('Taxa de amostragem inválida');
    });

    it('deve aceitar todos os números de canais válidos', () => {
      expect(validarOpcoesAudio({ canais: 1 })).toBe(true);
      expect(validarOpcoesAudio({ canais: 2 })).toBe(true);
      expect(validarOpcoesAudio({ canais: 6 })).toBe(true);
      expect(validarOpcoesAudio({ canais: 8 })).toBe(true);
    });

    it('deve lançar erro para canais inválidos', () => {
      expect(() => validarOpcoesAudio({ canais: 3 })).toThrow('Canais inválidos');
      expect(() => validarOpcoesAudio({ canais: 4 })).toThrow('Canais inválidos');
      expect(() => validarOpcoesAudio({ canais: 5 })).toThrow('Canais inválidos');
    });

    it('deve aceitar objeto vazio', () => {
      expect(validarOpcoesAudio({})).toBe(true);
    });

    it('deve aceitar múltiplas opções válidas combinadas', () => {
      expect(validarOpcoesAudio({
        bitrate: '320k',
        taxaAmostragem: 48000,
        canais: 2
      })).toBe(true);
    });
  });
});
