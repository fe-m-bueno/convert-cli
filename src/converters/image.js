/**
 * Conversor de imagens usando Sharp
 */

import sharp from 'sharp';
import { exec } from 'child_process';
import { promises as fs } from 'fs';
import { dirname, basename, extname, join } from 'path';
import {
  iniciarSpinner,
  atualizarSpinner,
  sucessoSpinner,
  erroSpinner,
  formatarTamanho,
  verbose
} from '../utils/output.js';

const TEMP_DIR = '/tmp/convert-cli';

export async function converterImagem(inputPath, outputPath, opcoes = {}) {
  const {
    qualidade = 80,
    largura,
    altura,
    ajuste = 'cover'
  } = opcoes;
  
  await fs.mkdir(TEMP_DIR, { recursive: true });
  
  const extensaoInput = extname(inputPath).toLowerCase();
  const extensaoOutput = extname(outputPath).toLowerCase();
  
  const spinner = iniciarSpinner('Convertendo imagem...');
  
  try {
    let pipeline = sharp(inputPath);
    
    if (largura || altura) {
      const resizeOptions = {
        fit: ajuste,
        withoutEnlargement: false
      };
      
      if (largura) resizeOptions.width = largura;
      if (altura) resizeOptions.height = altura;
      
      pipeline = pipeline.resize(resizeOptions);
    }
    
    const formato = getFormatoSharp(extensaoOutput);
    
    if (extensaoOutput === '.jpg' || extensaoOutput === '.jpeg') {
      pipeline = pipeline.jpeg({ 
        quality: qualidade,
        mozjpeg: true
      });
    } else if (extensaoOutput === '.png') {
      pipeline = pipeline.png({ 
        quality: qualidade,
        compressionLevel: 9
      });
    } else if (extensaoOutput === '.webp') {
      pipeline = pipeline.webp({ quality: qualidade });
    } else if (extensaoOutput === '.avif') {
      pipeline = pipeline.avif({ quality: qualidade });
    } else if (extensaoOutput === '.tiff' || extensaoOutput === '.tif') {
      pipeline = pipeline.tiff({ quality: qualidade });
    } else if (extensaoOutput === '.gif') {
      pipeline = pipeline.gif();
    } else if (extensaoOutput === '.bmp') {
      pipeline = pipeline.bmp();
    } else if (extensaoOutput === '.heic' || extensaoOutput === '.heif') {
      pipeline = pipeline.heif({ quality: qualidade });
    } else if (extensaoOutput === '.hdr' || extensaoOutput === '.exr') {
      pipeline = pipeline[extensaoOutput === '.hdr' ? 'hdr' : 'avif']({ quality: qualidade });
    } else if (['.pnm', '.pgm', '.ppm', '.pbm'].includes(extensaoOutput)) {
      pipeline = pipeline.raw();
    } else if (extensaoOutput === '.tga') {
      pipeline = pipeline.tga();
    } else {
      throw new Error(`Formato não suportado pelo Sharp: ${extensaoOutput}`);
    }
    
    await pipeline.toFile(outputPath);
    
    const stats = await fs.stat(outputPath);
    
    sucessoSpinner('Convertendo imagem...');
    
    return {
      sucesso: true,
      outputPath,
      tamanho: stats.size,
      motor: 'Sharp'
    };
    
  } catch (erro) {
    erroSpinner('Convertendo imagem...');
    throw erro;
  }
}

function getFormatoSharp(extensao) {
  const formatos = {
    '.jpg': 'jpeg',
    '.jpeg': 'jpeg',
    '.png': 'png',
    '.webp': 'webp',
    '.avif': 'avif',
    '.tiff': 'tiff',
    '.tif': 'tiff',
    '.gif': 'gif',
    '.bmp': 'bmp',
    '.heic': 'heif',
    '.heif': 'heif',
    '.hdr': 'hdr',
    '.exr': 'exr',
    '.tga': 'tga'
  };
  
  return formatos[extensao] || 'jpeg';
}

export async function converterComImageMagick(inputPath, outputPath, opcoes = {}) {
  const { qualidade = 80 } = opcoes;
  
  const extensaoInput = extname(inputPath).toLowerCase();
  const extensaoOutput = extname(outputPath).toLowerCase();
  
  const formatosImageMagick = ['.ico', '.svg', '.psd', '.eps', '.pdf', '.dng', '.cr2', '.nef', '.arw'];
  
  if (!formatosImageMagick.includes(extensaoOutput) && extensaoOutput !== '.png' && extensaoOutput !== '.jpg' && extensaoOutput !== '.jpeg') {
    throw new Error(`ImageMagick não suporta ${extensaoOutput}`);
  }
  
  const spinner = iniciarSpinner('Convertendo com ImageMagick...');
  
  return new Promise((resolve, reject) => {
    const cmd = `convert "${inputPath}" -quality ${qualidade} "${outputPath}"`;
    
    verbose('Executando:', cmd);
    
    exec(cmd, { timeout: 300000 }, async (erro, stdout, stderr) => {
      if (erro) {
        erroSpinner('Convertendo com ImageMagick...');
        reject(new Error(`ImageMagick falhou: ${erro.message}`));
        return;
      }
      
      try {
        const stats = await fs.stat(outputPath);
        sucessoSpinner('Convertendo com ImageMagick...');
        
        resolve({
          sucesso: true,
          outputPath,
          tamanho: stats.size,
          motor: 'ImageMagick'
        });
      } catch (e) {
        reject(e);
      }
    });
  });
}

export async function getInfoImagem(inputPath) {
  try {
    const metadados = await sharp(inputPath).metadata();
    
    return {
      largura: metadados.width,
      altura: metadados.height,
      formato: metadados.format,
      espacoCor: metadados.space,
      canais: metadados.channels,
      densidade: metadados.density,
      temAlpha: metadados.hasAlpha,
      comprimida: metadados.isProgressive
    };
  } catch (erro) {
    return null;
  }
}

export async function redimensionarImagem(inputPath, outputPath, largura, altura, ajuste = 'cover') {
  const spinner = iniciarSpinner(`Redimensionando para ${largura}x${altura}...`);
  
  try {
    await sharp(inputPath)
      .resize({
        width: largura,
        height: altura,
        fit: ajuste,
        withoutEnlargement: false
      })
      .toFile(outputPath);
    
    const stats = await fs.stat(outputPath);
    
    sucessoSpinner(`Redimensionando para ${largura}x${altura}...`);
    
    return {
      sucesso: true,
      outputPath,
      tamanho: stats.size,
      motor: 'Sharp'
    };
  } catch (erro) {
    erroSpinner(`Redimensionando para ${largura}x${altura}...`);
    throw erro;
  }
}

export function detectarMotorNecessario(extensaoInput, extensaoOutput) {
  let extIn = extensaoInput.toLowerCase();
  let extOut = extensaoOutput.toLowerCase();
  
  if (!extIn.startsWith('.')) extIn = '.' + extIn;
  if (!extOut.startsWith('.')) extOut = '.' + extOut;
  
  const formatosSharp = ['.jpg', '.jpeg', '.png', '.webp', '.avif', '.tiff', '.tif', '.gif', '.bmp', '.heic', '.heif', '.hdr', '.exr', '.tga', '.pnm', '.pgm', '.ppm', '.pbm'];
  const formatosImageMagickInput = ['.svg', '.psd', '.eps', '.pdf', '.dng', '.cr2', '.nef', '.arw', '.raw', '.ico'];
  const formatosImageMagickOutput = ['.ico', '.eps', '.pdf'];
  
  if (formatosImageMagickInput.includes(extIn)) {
    return 'imagemagick';
  }
  
  if (formatosImageMagickOutput.includes(extOut)) {
    return 'imagemagick';
  }
  
  if (formatosSharp.includes(extOut)) {
    return 'sharp';
  }
  
  return 'sharp';
}
