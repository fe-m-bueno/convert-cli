/**
 * Conversor de áudio usando FFmpeg
 */

import ffmpeg from 'fluent-ffmpeg';
import ffmpegStatic from 'ffmpeg-static';
import { promises as fs } from 'fs';
import { extname } from 'path';

ffmpeg.setFfmpegPath(ffmpegStatic);

export async function converterAudio(inputPath, outputPath, opcoes = {}) {
  const {
    bitrate = '192k',
    taxaAmostragem = 44100,
    canais = 2,
    codec,
    qualidade
  } = opcoes;
  
  const spinner = iniciarSpinner('Convertendo áudio...');
  const inicioTempo = Date.now();
  
  return new Promise((resolve, reject) => {
    let comando = ffmpeg(inputPath);
    
    if (codec) {
      comando = comando.audioCodec(codec);
    } else {
      const ext = extname(outputPath).toLowerCase();
      comando = comando.audioCodec(getCodecAudio(ext));
    }
    
    if (bitrate && !qualidade) {
      comando = comando.audioBitrate(bitrate);
    }
    
    if (taxaAmostragem) {
      comando = comando.audioFrequency(taxaAmostragem);
    }
    
    if (canais) {
      comando = comando.audioChannels(canais);
    }
    
    if (qualidade) {
      const qualidades = {
        'low': '128k',
        'medium': '192k',
        'high': '256k',
        'veryhigh': '320k'
      };
      comando = comando.audioBitrate(qualidades[qualidade] || '192k');
    }
    
    comando.on('start', (commandLine) => {
      verbose('FFmpeg comando:', commandLine);
    });
    
    comando.on('progress', (progress) => {
      if (progress.percent) {
        atualizarSpinner(`Convertendo áudio... ${Math.round(progress.percent)}%`);
      }
    });
    
    comando.on('end', async () => {
      try {
        const stats = await fs.stat(outputPath);
        const tempoTotal = (Date.now() - inicioTempo) / 1000;
        
        sucessoSpinner('Convertendo áudio...');
        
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
      erroSpinner('Convertendo áudio...');
      verbose('FFmpeg stderr:', stderr);
      reject(new Error(`FFmpeg falhou: ${err.message}`));
    });
    
    comando.save(outputPath);
  });
}

export async function getInfoAudio(inputPath) {
  return new Promise((resolve, reject) => {
    ffmpeg.ffprobe(inputPath, (err, metadados) => {
      if (err) {
        reject(err);
        return;
      }
      
      const audioStream = metadados.streams.find(s => s.codec_type === 'audio');
      
      if (!audioStream) {
        reject(new Error('Não é um arquivo de áudio válido'));
        return;
      }
      
      resolve({
        duracao: metadados.format.duration,
        formato: metadados.format.format_name,
        tamanho: metadados.format.size,
        bitrate: metadados.format.bit_rate,
        audio: {
          codec: audioStream.codec_name,
          canais: audioStream.channels,
          taxaAmostragem: parseInt(audioStream.sample_rate),
          bitrate: audioStream.bit_rate,
          duracao: audioStream.duration
        }
      });
    });
  });
}

export async function normalizarAudio(inputPath, outputPath, opcoes = {}) {
  const { nivel = -20 } = opcoes;
  
  const spinner = iniciarSpinner('Normalizando áudio...');
  
  return new Promise((resolve, reject) => {
    ffmpeg(inputPath)
      .audioFilters(`loudnorm=I=${nivel}`)
      .on('start', (commandLine) => {
        verbose('FFmpeg comando:', commandLine);
      })
      .on('end', async () => {
        try {
          const stats = await fs.stat(outputPath);
          sucessoSpinner('Normalizando áudio...');
          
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
        erroSpinner('Normalizando áudio...');
        reject(new Error(`FFmpeg falhou: ${err.message}`));
      })
      .save(outputPath);
  });
}

export async function dividirAudio(inputPath, outputPath, inicio, fim) {
  const spinner = iniciarSpinner(`Dividindo áudio: ${inicio}s - ${fim}s...`);
  
  return new Promise((resolve, reject) => {
    ffmpeg(inputPath)
      .setStartTime(inicio)
      .setDuration(fim - inicio)
      .on('start', (commandLine) => {
        verbose('FFmpeg comando:', commandLine);
      })
      .on('end', async () => {
        try {
          const stats = await fs.stat(outputPath);
          sucessoSpinner(`Dividindo áudio: ${inicio}s - ${fim}s...`);
          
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
        erroSpinner(`Dividindo áudio: ${inicio}s - ${fim}s...`);
        reject(new Error(`FFmpeg falhou: ${err.message}`));
      })
      .save(outputPath);
  });
}

export async function concatenarAudios(inputPaths, outputPath, opcoes = {}) {
  const { formato = 'mp3' } = opcoes;
  
  const spinner = inicializarSpinner('Concatenando áudios...');
  
  return new Promise((resolve, reject) => {
    let comando = ffmpeg();
    
    inputPaths.forEach((input) => {
      comando = comando.input(input);
    });
    
    const filtro = inputPaths.map((_, i) => `[${i}:a]`).join('') + `concat=n=${inputPaths.length}:v=0:a=1[outa]`;
    
    comando
      .complexFilter(filtro, 'outa')
      .on('start', (commandLine) => {
        verbose('FFmpeg comando:', commandLine);
      })
      .on('end', async () => {
        try {
          const stats = await fs.stat(outputPath);
          sucessoSpinner('Concatenando áudios...');
          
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
        erroSpinner('Concatenando áudios...');
        reject(new Error(`FFmpeg falhou: ${err.message}`));
      })
      .save(outputPath);
  });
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

export function validarOpcoesAudio(opcoes) {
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
