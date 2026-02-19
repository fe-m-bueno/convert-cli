/**
 * Conversor de vídeos usando FFmpeg
 */

import ffmpeg from 'fluent-ffmpeg';
import ffmpegStatic from 'ffmpeg-static';
import { promises as fs } from 'fs';
import { extname } from 'path';

ffmpeg.setFfmpegPath(ffmpegStatic);

export async function converterVideo(inputPath, outputPath, opcoes = {}) {
  const {
    qualidade = 23,
    resolucao,
    fps,
    codec,
    bitrate,
    extraOptions = []
  } = opcoes;
  
  const spinner = iniciarSpinner('Convertendo vídeo...');
  const inicioTempo = Date.now();
  
  return new Promise((resolve, reject) => {
    let comando = ffmpeg(inputPath);
    
    if (codec) {
      const codecVideo = getCodecVideo(codec);
      const codecAudio = getCodecAudio(extname(outputPath).toLowerCase());
      comando = comando.videoCodec(codecVideo).audioCodec(codecAudio);
    }
    
    if (resolucao) {
      const res = parseResolucao(resolucao);
      if (res) {
        comando = comando.size(`${res.largura}x${res.altura}`);
      }
    }
    
    if (fps) {
      comando = comando.fps(fps);
    }
    
    if (bitrate) {
      comando = comando.videoBitrate(bitrate);
    }
    
    comando = comando.outputOptions([
      '-crf', qualidade.toString(),
      '-preset', 'medium',
      ...extraOptions
    ]);
    
    comando.on('start', (commandLine) => {
      verbose('FFmpeg comando:', commandLine);
    });
    
    comando.on('progress', (progress) => {
      if (progress.percent) {
        const percentual = Math.min(100, Math.round(progress.percent));
        const tempoDecorrido = (Date.now() - inicioTempo) / 1000;
        const tempoTotal = tempoDecorrido / (percentual / 100);
        const tempoRestante = tempoTotal - tempoDecorrido;
        
        atualizarSpinner(formatarProgresso(percentual, tempoRestante));
      }
    });
    
    comando.on('end', async () => {
      try {
        const stats = await fs.stat(outputPath);
        const tempoTotal = (Date.now() - inicioTempo) / 1000;
        
        sucessoSpinner('Convertendo vídeo...');
        
        resolve({
          sucesso: true,
          outputPath,
          tamanho: stats.size,
          tempo: tempoTotal,
          motor: 'FFmpeg'
        });
      } catch (e) {
        reject(e);
      }
    });
    
    comando.on('error', (err, stdout, stderr) => {
      erroSpinner('Convertendo vídeo...');
      verbose('FFmpeg stderr:', stderr);
      reject(new Error(`FFmpeg falhou: ${err.message}`));
    });
    
    comando.save(outputPath);
  });
}

export async function converterVideoParaAudio(inputPath, outputPath, opcoes = {}) {
  const {
    bitrate = '192k',
    codec,
    taxaAmostragem = 44100,
    canais = 2
  } = opcoes;
  
  const spinner = iniciarSpinner('Extraindo áudio...');
  const inicioTempo = Date.now();
  
  return new Promise((resolve, reject) => {
    let comando = ffmpeg(inputPath);
    
    if (codec) {
      comando = comando.audioCodec(codec);
    } else {
      const ext = extname(outputPath).toLowerCase();
      comando = comando.audioCodec(getCodecAudio(ext));
    }
    
    comando = comando.noVideo()
      .audioBitrate(bitrate)
      .audioChannels(canais)
      .audioFrequency(taxaAmostragem);
    
    comando.on('start', (commandLine) => {
      verbose('FFmpeg comando:', commandLine);
    });
    
    comando.on('progress', (progress) => {
      if (progress.percent) {
        atualizarSpinner(`Extraindo áudio... ${Math.round(progress.percent)}%`);
      }
    });
    
    comando.on('end', async () => {
      try {
        const stats = await fs.stat(outputPath);
        const tempoTotal = (Date.now() - inicioTempo) / 1000;
        
        sucessoSpinner('Extraindo áudio...');
        
        resolve({
          sucesso: true,
          outputPath,
          tamanho: stats.size,
          tempo: tempoTotal,
          motor: 'FFmpeg'
        });
      } catch (e) {
        reject(e);
      }
    });
    
    comando.on('error', (err, stdout, stderr) => {
      erroSpinner('Extraindo áudio...');
      verbose('FFmpeg stderr:', stderr);
      reject(new Error(`FFmpeg falhou: ${err.message}`));
    });
    
    comando.save(outputPath);
  });
}

export async function getInfoVideo(inputPath) {
  return new Promise((resolve, reject) => {
    ffmpeg.ffprobe(inputPath, (err, metadados) => {
      if (err) {
        reject(err);
        return;
      }
      
      const videoStream = metadados.streams.find(s => s.codec_type === 'video');
      const audioStream = metadados.streams.find(s => s.codec_type === 'audio');
      
      resolve({
        duracao: metadados.format.duration,
        formato: metadados.format.format_name,
        tamanho: metadados.format.size,
        bitrate: metadados.format.bit_rate,
        video: videoStream ? {
          codec: videoStream.codec_name,
          largura: videoStream.width,
          altura: videoStream.height,
          fps: eval(videoStream.r_frame_rate),
          bitrate: videoStream.bit_rate
        } : null,
        audio: audioStream ? {
          codec: audioStream.codec_name,
          canais: audioStream.channels,
          taxaAmostragem: audioStream.sample_rate,
          bitrate: audioStream.bit_rate
        } : null
      });
    });
  });
}

export async function gerarThumbnail(inputPath, outputPath, timestamp = '00:00:01') {
  const spinner = iniciarSpinner('Gerando thumbnail...');
  
  return new Promise((resolve, reject) => {
    ffmpeg(inputPath)
      .screenshots({
        timestamps: [timestamp],
        filename: outputPath.split(/[/\\]/).pop(),
        folder: outputPath.replace(/[/\\][^/\\]+$/, ''),
        size: '320x240'
      })
      .on('end', async () => {
        try {
          const stats = await fs.stat(outputPath);
          sucessoSpinner('Gerando thumbnail...');
          
          resolve({
            sucesso: true,
            outputPath,
            tamanho: stats.size,
            motor: 'FFmpeg'
          });
        } catch (e) {
          reject(e);
        }
      })
      .on('error', (err) => {
        erroSpinner('Gerando thumbnail...');
        reject(new Error(`FFmpeg falhou: ${err.message}`));
      });
  });
}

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

export function detectarConversaoVideoParaAudio(inputExtensao, outputExtensao) {
  const extInput = inputExtensao.toLowerCase();
  const extOutput = outputExtensao.toLowerCase();
  
  const formatosVideo = ['.mp4', '.mkv', '.avi', '.mov', '.webm', '.flv', '.wmv', '.mpeg', '.mpg', '.ogv', '.3gp', '.m4v', '.ts'];
  const formatosAudio = ['.mp3', '.wav', '.aac', '.flac', '.ogg', '.opus', '.m4a', '.wma', '.amr', '.aiff'];
  
  return formatosVideo.includes(extInput) && formatosAudio.includes(extOutput);
}
