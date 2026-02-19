import { describe, it, expect } from 'vitest';

function getCodecVideo(codec) {
  const codecs = {
    'libx264': 'libx264',
    'h264': 'libx264',
    'libx265': 'libx265',
    'hevc': 'libx265',
    'libvpx': 'libvpx',
    'libvpx-vp9': 'libvpx-vp9',
    'vp9': 'libvpx-vp9',
    'vp8': 'libvpx',
    'av1': 'libaom-av1',
    'mpeg4': 'mpeg4',
    'xvid': 'libxvid',
    'divx': 'mpeg4'
  };
  
  return codecs[codec.toLowerCase()] || 'libx264';
}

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
    '.ac3': 'ac3'
  };
  
  return codecs[extensao] || 'aac';
}

function parseResolucao(resolucao) {
  const res = {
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
  
  const resNormalizado = resolucao.toLowerCase().replace(/[pi]/g, '').replace(/^:/, 'p');
  return res[resNormalizado] || null;
}

function detectarConversaoVideoParaAudio(inputExtensao, outputExtensao) {
  const extInput = inputExtensao.toLowerCase();
  const extOutput = outputExtensao.toLowerCase();
  
  const formatosVideo = ['.mp4', '.mkv', '.avi', '.mov', '.webm', '.flv', '.wmv', '.mpeg', '.mpg', '.ogv', '.3gp', '.m4v', '.ts'];
  const formatosAudio = ['.mp3', '.wav', '.aac', '.flac', '.ogg', '.opus', '.m4a', '.wma', '.amr', '.aiff'];
  
  return formatosVideo.includes(extInput) && formatosAudio.includes(extOutput);
}

describe('video.js', () => {
  describe('getCodecVideo', () => {
    it('deve retornar codec correto para h264', () => {
      expect(getCodecVideo('libx264')).toBe('libx264');
      expect(getCodecVideo('h264')).toBe('libx264');
      expect(getCodecVideo('H264')).toBe('libx264');
    });

    it('deve retornar codec correto para hevc/h265', () => {
      expect(getCodecVideo('libx265')).toBe('libx265');
      expect(getCodecVideo('hevc')).toBe('libx265');
      expect(getCodecVideo('HEVC')).toBe('libx265');
    });

    it('deve retornar codec correto para VP8/VP9', () => {
      expect(getCodecVideo('libvpx')).toBe('libvpx');
      expect(getCodecVideo('vp8')).toBe('libvpx');
      expect(getCodecVideo('libvpx-vp9')).toBe('libvpx-vp9');
      expect(getCodecVideo('vp9')).toBe('libvpx-vp9');
    });

    it('deve retornar codec correto para AV1', () => {
      expect(getCodecVideo('av1')).toBe('libaom-av1');
    });

    it('deve retornar codec correto para MPEG4/XviD/DivX', () => {
      expect(getCodecVideo('mpeg4')).toBe('mpeg4');
      expect(getCodecVideo('xvid')).toBe('libxvid');
      expect(getCodecVideo('divx')).toBe('mpeg4');
    });

    it('deve retornar libx264 como padrão para codec desconhecido', () => {
      expect(getCodecVideo('desconhecido')).toBe('libx264');
    });
  });

  describe('getCodecAudio', () => {
    it('deve retornar codec correto para MP3', () => {
      expect(getCodecAudio('.mp3')).toBe('libmp3lame');
    });

    it('deve retornar codec correto para AAC/M4A', () => {
      expect(getCodecAudio('.aac')).toBe('aac');
      expect(getCodecAudio('.m4a')).toBe('aac');
    });

    it('deve retornar codec correto para FLAC/WAV', () => {
      expect(getCodecAudio('.flac')).toBe('flac');
      expect(getCodecAudio('.wav')).toBe('pcm_s16le');
    });

    it('deve retornar codec correto para OGG/Opus', () => {
      expect(getCodecAudio('.ogg')).toBe('libvorbis');
      expect(getCodecAudio('.opus')).toBe('libopus');
    });

    it('deve retornar aac como padrão para extensão desconhecida', () => {
      expect(getCodecAudio('.xyz')).toBe('aac');
    });
  });

  describe('parseResolucao', () => {
    it('deve retornar dimensões para 4K', () => {
      const result = parseResolucao('4k');
      expect(result).toEqual({ largura: 3840, altura: 2160 });
    });

    it('deve retornar dimensões para 8K', () => {
      const result = parseResolucao('8k');
      expect(result).toEqual({ largura: 7680, altura: 4320 });
    });

    it('deve retornar null para resolução inválida', () => {
      expect(parseResolucao('invalida')).toBe(null);
      expect(parseResolucao('100p')).toBe(null);
    });
  });

  describe('detectarConversaoVideoParaAudio', () => {
    it('deve retornar true para conversão de vídeo para áudio', () => {
      expect(detectarConversaoVideoParaAudio('.mp4', '.mp3')).toBe(true);
      expect(detectarConversaoVideoParaAudio('.mkv', '.wav')).toBe(true);
      expect(detectarConversaoVideoParaAudio('.avi', '.aac')).toBe(true);
      expect(detectarConversaoVideoParaAudio('.webm', '.flac')).toBe(true);
    });

    it('deve retornar false para vídeo para vídeo', () => {
      expect(detectarConversaoVideoParaAudio('.mp4', '.webm')).toBe(false);
      expect(detectarConversaoVideoParaAudio('.mkv', '.avi')).toBe(false);
    });

    it('deve retornar false para áudio para áudio', () => {
      expect(detectarConversaoVideoParaAudio('.mp3', '.wav')).toBe(false);
    });

    it('deve retornar false para áudio para vídeo', () => {
      expect(detectarConversaoVideoParaAudio('.mp3', '.mp4')).toBe(false);
    });
  });
});
