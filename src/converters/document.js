/**
 * Conversor de documentos usando LibreOffice, mammoth e pdf-lib
 */

import { exec } from 'child_process';
import { promises as fs } from 'fs';
import { extname, dirname, basename, join } from 'path';
import { promisify } from 'util';
import mammoth from 'mammoth';
import { PDFDocument } from 'pdf-lib';
import {
  iniciarSpinner,
  sucessoSpinner,
  erroSpinner,
  formatarTamanho,
  verbose
} from '../utils/output.js';

const execAsync = promisify(exec);

export async function converterDocumento(inputPath, outputPath, opcoes = {}) {
  const extensaoInput = extname(inputPath).toLowerCase();
  const extensaoOutput = extname(outputPath).toLowerCase();
  
  if (extensaoInput === '.docx' && extensaoOutput === '.html') {
    return converterDocxParaHtml(inputPath, outputPath, opcoes);
  }
  
  if (extensaoInput === '.docx' && extensaoOutput === '.pdf') {
    return converterDocxParaPdf(inputPath, outputPath, opcoes);
  }
  
  if (['.doc', '.odt', '.rtf', '.txt'].includes(extensaoInput) && extensaoOutput === '.pdf') {
    return converterParaPdfLibreOffice(inputPath, outputPath, opcoes);
  }
  
  if (extensaoInput === '.pdf' && extensaoOutput === '.txt') {
    return converterPdfParaTexto(inputPath, outputPath, opcoes);
  }
  
  if (extensaoInput === '.pdf' && extensaoOutput === '.html') {
    return converterPdfParaHtml(inputPath, outputPath, opcoes);
  }
  
  return converterComLibreOffice(inputPath, outputPath, opcoes);
}

async function converterDocxParaHtml(inputPath, outputPath, opcoes = {}) {
  const spinner = iniciarSpinner('Convertendo DOCX para HTML...');
  
  try {
    const buffer = await fs.readFile(inputPath);
    const resultado = await mammoth.convertToHtml({ buffer });
    
    await fs.writeFile(outputPath, resultado.value, 'utf-8');
    
    const stats = await fs.stat(outputPath);
    
    sucessoSpinner('Convertendo DOCX para HTML...');
    
    return {
      sucesso: true,
      outputPath,
      tamanho: stats.size,
      motor: 'Mammoth'
    };
  } catch (erro) {
    erroSpinner('Convertendo DOCX para HTML...');
    throw erro;
  }
}

async function converterDocxParaPdf(inputPath, outputPath, opcoes = {}) {
  const dirTemp = join(dirname(inputPath), '.convert-cli-temp');
  await fs.mkdir(dirTemp, { recursive: true });
  
  const inputBase = basename(inputPath, extname(inputPath));
  const tempHtmlPath = join(dirTemp, `${inputBase}.html`);
  
  try {
    await converterDocxParaHtml(inputPath, tempHtmlPath, opcoes);
    await converterHtmlParaPdf(tempHtmlPath, outputPath, opcoes);
    
    await fs.rm(dirTemp, { recursive: true, force: true });
    
    const stats = await fs.stat(outputPath);
    
    return {
      sucesso: true,
      outputPath,
      tamanho: stats.size,
      motor: 'LibreOffice'
    };
  } catch (erro) {
    await fs.rm(dirTemp, { recursive: true, force: true });
    throw erro;
  }
}

async function converterHtmlParaPdf(inputPath, outputPath, opcoes = {}) {
  return converterComLibreOffice(inputPath, outputPath, {
    ...opcoes,
    formato: 'pdf'
  });
}

async function converterPdfParaTexto(inputPath, outputPath, opcoes = {}) {
  const spinner = iniciarSpinner('Convertendo PDF para texto...');
  
  try {
    const buffer = await fs.readFile(inputPath);
    const pdfDoc = await PDFDocument.load(buffer);
    
    let texto = '';
    const numPaginas = pdfDoc.getPageCount();
    
    for (let i = 0; i < numPaginas; i++) {
      const pagina = pdfDoc.getPage(i);
      const conteudo = await pagina.getTextContent();
      const strings = conteudo.items.map((item) => item.str);
      texto += strings.join(' ') + '\n\n';
    }
    
    if (opcoes.preservarLayout) {
      await fs.writeFile(outputPath, texto, 'utf-8');
    } else {
      await fs.writeFile(outputPath, texto.trim(), 'utf-8');
    }
    
    const stats = await fs.stat(outputPath);
    
    sucessoSpinner('Convertendo PDF para texto...');
    
    return {
      sucesso: true,
      outputPath,
      tamanho: stats.size,
      motor: 'pdf-lib'
    };
  } catch (erro) {
    erroSpinner('Convertendo PDF para texto...');
    throw erro;
  }
}

async function converterPdfParaHtml(inputPath, outputPath, opcoes = {}) {
  const spinner = iniciarSpinner('Convertendo PDF para HTML...');
  
  try {
    const buffer = await fs.readFile(inputPath);
    const pdfDoc = await PDFDocument.load(buffer);
    
    let html = '<!DOCTYPE html>\n<html>\n<head>\n<meta charset="UTF-8">\n<style>\nbody { font-family: Arial, sans-serif; margin: 40px; }\n.page { margin-bottom: 30px; }\n</style>\n</head>\n<body>\n';
    
    const numPaginas = pdfDoc.getPageCount();
    
    for (let i = 0; i < numPaginas; i++) {
      const pagina = pdfDoc.getPage(i);
      const { width, height } = pagina.getSize();
      const conteudo = await pagina.getTextContent();
      const strings = conteudo.items.map((item) => item.str);
      
      html += `<div class="page">\n`;
      html += `<h2>Página ${i + 1}</h2>\n`;
      html += `<p>${strings.join(' ').replace(/\s+/g, ' ')}</p>\n`;
      html += `</div>\n`;
    }
    
    html += '</body>\n</html>';
    
    await fs.writeFile(outputPath, html, 'utf-8');
    
    const stats = await fs.stat(outputPath);
    
    sucessoSpinner('Convertendo PDF para HTML...');
    
    return {
      sucesso: true,
      outputPath,
      tamanho: stats.size,
      motor: 'pdf-lib'
    };
  } catch (erro) {
    erroSpinner('Convertendo PDF para HTML...');
    throw erro;
  }
}

export async function converterComLibreOffice(inputPath, outputPath, opcoes = {}) {
  const spinner = iniciarSpinner('Processando documento...');
  
  const extensaoInput = extname(inputPath).toLowerCase();
  const extensaoOutput = extname(outputPath).toLowerCase();
  
  const formato = getFormatoLibreOffice(extensaoOutput);
  
  if (!formato) {
    throw new Error(`LibreOffice não suporta o formato: ${extensaoOutput}`);
  }
  
  const dirSaida = dirname(outputPath);
  const baseNome = basename(outputPath, extensaoOutput);
  
  const dirTemp = join(dirSaida, '.convert-cli-temp');
  await fs.mkdir(dirTemp, { recursive: true });
  
  const cmd = `libreoffice --headless --convert-to ${formato} --outdir "${dirTemp}" "${inputPath}"`;
  
  verbose('Executando LibreOffice:', cmd);
  
  try {
    await execAsync(cmd, { timeout: 300000 });
    
    const arquivoTemp = join(dirTemp, basename(inputPath, extensaoInput) + '.' + formato);
    await fs.rename(arquivoTemp, outputPath);
    
    await fs.rm(dirTemp, { recursive: true, force: true });
    
    const stats = await fs.stat(outputPath);
    
    sucessoSpinner('Processando documento...');
    
    return {
      sucesso: true,
      outputPath,
      tamanho: stats.size,
      motor: 'LibreOffice'
    };
  } catch (erro) {
    await fs.rm(dirTemp, { recursive: true, force: true });
    erroSpinner('Processando documento...');
    throw new Error(`LibreOffice falhou: ${erro.message}`);
  }
}

function getFormatoLibreOffice(extensao) {
  const formatos = {
    '.pdf': 'pdf',
    '.docx': 'docx',
    '.doc': 'doc',
    '.odt': 'odt',
    '.rtf': 'rtf',
    '.txt': 'txt',
    '.html': 'html',
    '.htm': 'html',
    '.xlsx': 'xlsx',
    '.xls': 'xls',
    '.ods': 'ods',
    '.csv': 'csv',
    '.pptx': 'pptx',
    '.ppt': 'ppt',
    '.odp': 'odp'
  };
  
  return formatos[extensao];
}

export async function getInfoDocumento(inputPath) {
  const extensao = extname(inputPath).toLowerCase();
  
  if (extensao === '.pdf') {
    const buffer = await fs.readFile(inputPath);
    const pdfDoc = await PDFDocument.load(buffer);
    
    return {
      tipo: 'PDF',
      paginas: pdfDoc.getPageCount(),
      tamanho: buffer.length
    };
  }
  
  return {
    tipo: basename(inputPath).split('.').pop().toUpperCase(),
    tamanho: (await fs.stat(inputPath)).size
  };
}

export async function mesclarPdfs(inputPaths, outputPath) {
  const spinner = iniciarSpinner('Mesclando PDFs...');
  
  try {
    const pdfDoc = await PDFDocument.create();
    
    for (const inputPath of inputPaths) {
      const buffer = await fs.readFile(inputPath);
      const pdf = await PDFDocument.load(buffer);
      const paginas = await pdfDoc.copyPages(pdf, pdf.getPageIndices());
      paginas.forEach((pagina) => pdfDoc.addPage(pagina));
    }
    
    const pdfBytes = await pdfDoc.save();
    await fs.writeFile(outputPath, Buffer.from(pdfBytes));
    
    const stats = await fs.stat(outputPath);
    
    sucessoSpinner('Mesclando PDFs...');
    
    return {
      sucesso: true,
      outputPath,
      tamanho: stats.size,
      motor: 'pdf-lib'
    };
  } catch (erro) {
    erroSpinner('Mesclando PDFs...');
    throw erro;
  }
}

export async function extrairPaginaPdf(inputPath, outputPath, numeroPagina) {
  const spinner = iniciarSpinner(`Extraindo página ${numeroPagina}...`);
  
  try {
    const buffer = await fs.readFile(inputPath);
    const pdfDoc = await PDFDocument.load(buffer);
    const novaPdf = await PDFDocument.create();
    
    const pagina = await novaPdf.copyPages(pdfDoc, [numeroPagina - 1]);
    novaPdf.addPage(pagina[0]);
    
    const pdfBytes = await novaPdf.save();
    await fs.writeFile(outputPath, Buffer.from(pdfBytes));
    
    const stats = await fs.stat(outputPath);
    
    sucessoSpinner(`Extraindo página ${numeroPagina}...`);
    
    return {
      sucesso: true,
      outputPath,
      tamanho: stats.size,
      motor: 'pdf-lib'
    };
  } catch (erro) {
    erroSpinner(`Extraindo página ${numeroPagina}...`);
    throw erro;
  }
}

export function validarConversaoDocumento(extensaoInput, extensaoOutput) {
  const conversoesValidas = [
    ['.docx', '.pdf'],
    ['.docx', '.html'],
    ['.doc', '.pdf'],
    ['.doc', '.odt'],
    ['.odt', '.pdf'],
    ['.odt', '.docx'],
    ['.rtf', '.pdf'],
    ['.rtf', '.txt'],
    ['.txt', '.pdf'],
    ['.txt', '.html'],
    ['.pdf', '.txt'],
    ['.pdf', '.html'],
    ['.pdf', '.docx'],
    ['.xlsx', '.csv'],
    ['.xls', '.csv'],
    ['.pptx', '.pdf'],
    ['.ppt', '.pdf']
  ];
  
  const conversao = [extensaoInput.toLowerCase(), extensaoOutput.toLowerCase()];
  
  return conversoesValidas.some(
    (v) => v[0] === conversao[0] && v[1] === conversao[1]
  );
}
