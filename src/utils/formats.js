/**
 * Mapeamento completo de formatos suportados
 * Organizado por categoria com informações de input/output
 */

export const FORMATOS = {
  imagem: {
    nome: 'Imagem',
    ext: ['jpg', 'jpeg', 'png', 'webp', 'avif', 'gif', 'tiff', 'tif', 'bmp', 'ico', 'svg', 'psd', 'pnm', 'pgm', 'ppm', 'pbm', 'tga', 'exr', 'hdr'],
    readWrite: ['jpg', 'jpeg', 'png', 'webp', 'avif', 'gif', 'tiff', 'tif', 'bmp', 'ico', 'svg', 'pnm', 'pgm', 'ppm', 'pbm', 'tga', 'exr', 'hdr'],
    readOnly: ['heic', 'heif', 'raw', 'cr2', 'nef', 'arw', 'dng', 'raf', 'rw2', 'orf', 'srw', 'pef', 'sr2', '3fr', 'mef', 'nrw', 'rwl', 'srf', 'x3f', 'dcr', 'kdc', 'mrw', 'ptx', 'rw2', 'rwl', 'dng'],
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif', 'image/tiff', 'image/bmp', 'image/x-icon', 'image/svg+xml', 'image/vnd.adobe.photoshop', 'image/x-tga', 'image/x-exr', 'image/vnd.hdr', 'image/heic', 'image/heif', 'image/x-adobe-dng', 'image/x-canon-cr2', 'image/x-nikon-nef', 'image/x-sony-arw']
  },

  video: {
    nome: 'Vídeo',
    ext: ['mp4', 'mkv', 'avi', 'mov', 'webm', 'flv', 'wmv', 'mpeg', 'mpg', 'ogv', '3gp', 'm4v', 'ts', 'vob', 'mts', 'm2ts', 'divx', 'xvid', 'hevc', 'swf', 'rm', 'rmvb', 'asf', 'ogm', 'm2v', 'mpv', 'mxf', 'gif'],
    readWrite: ['mp4', 'mkv', 'avi', 'mov', 'webm', 'flv', 'wmv', 'mpeg', 'mpg', 'ogv', '3gp', 'm4v', 'ts', 'divx', 'xvid', 'hevc', 'asf', 'mxf'],
    readOnly: ['vob', 'mts', 'm2ts', 'swf', 'rm', 'rmvb', 'ogm', 'm2v', 'mpv', 'ram', 'tod', 'bix', 'smk', 'fli', 'flc'],
    mimeTypes: ['video/mp4', 'video/x-matroska', 'video/x-msvideo', 'video/quicktime', 'video/webm', 'video/x-flv', 'video/x-ms-wmv', 'video/mpeg', 'video/ogg', 'video/3gpp', 'video/x-m4v', 'video/mp2t', 'video/x-divx', 'video/x-xvid', 'video/x-hevc', 'application/x-shockwave-flash', 'video/vnd.rn-realvideo', 'video/x-ms-asf']
  },

  audio: {
    nome: 'Áudio',
    ext: ['mp3', 'wav', 'aac', 'flac', 'ogg', 'opus', 'm4a', 'wma', 'amr', 'aiff', 'aif', 'ac3', 'mp2', 'ape', 'dts', 'caf', 'ra', 'tta', 'wv', 'spx', 'gsm', 'm4r', '3ga', 'aac', 'oga', 'wavpack'],
    readWrite: ['mp3', 'wav', 'aac', 'flac', 'ogg', 'opus', 'm4a', 'wma', 'amr', 'aiff', 'aif', 'ac3', 'mp2', 'ape', 'dts', 'tta', 'wv', 'spx', 'oga'],
    readOnly: ['caf', 'ra', 'gsm', 'm4r', '3ga', 'wavpack', 'aifc', 'snd', 'au', 'snd', 'raw'],
    mimeTypes: ['audio/mpeg', 'audio/wav', 'audio/aac', 'audio/flac', 'audio/ogg', 'audio/opus', 'audio/mp4', 'audio/x-ms-wma', 'audio/amr', 'audio/aiff', 'audio/x-aiff', 'audio/ac3', 'audio/mp2', 'audio/x-ape', 'audio/x-dts', 'audio/x-caf', 'audio/vnd.rn-realaudio', 'audio/x-tta', 'audio/x-wavpack', 'audio/speex', 'audio/gsm', 'audio/x-m4r']
  },

  documento: {
    nome: 'Documento',
    ext: ['pdf', 'docx', 'doc', 'odt', 'rtf', 'txt', 'html', 'htm', 'xlsx', 'xls', 'ods', 'csv', 'pptx', 'ppt', 'odp', 'xml', 'json', 'md', 'markdown', 'dotx', 'dotm', 'docm', 'oxps', 'xps', 'ppsx', 'pps'],
    readWrite: ['pdf', 'docx', 'doc', 'odt', 'rtf', 'txt', 'html', 'htm', 'xlsx', 'xls', 'ods', 'csv', 'pptx', 'ppt', 'odp', 'xml', 'json', 'md'],
    readOnly: ['dotx', 'dotm', 'docm', 'oxps', 'xps', 'ppsx', 'pps', 'pages', 'numbers', 'keynote'],
    mimeTypes: ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'application/msword', 'application/vnd.oasis.opendocument.text', 'application/rtf', 'text/plain', 'text/html', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'application/vnd.ms-excel', 'application/vnd.oasis.opendocument.spreadsheet', 'text/csv', 'application/vnd.openxmlformats-officedocument.presentationml.presentation', 'application/vnd.ms-powerpoint', 'application/vnd.oasis.opendocument.presentation']
  },

  archive: {
    nome: 'Arquivo',
    ext: ['zip', 'tar', 'tgz', 'tar.gz', 'tbz2', 'tar.bz2', '7z', 'rar', 'jar', 'cpio', 'gz', 'bz2', 'xz', 'cab', 'deb', 'rpm', 'ace', 'arj', 'lzh', 'lz', 'lzma'],
    readWrite: ['zip', 'tar', 'tgz', 'tar.gz', 'tbz2', 'tar.bz2', '7z', 'rar', 'jar', 'cpio'],
    readOnly: ['cab', 'deb', 'rpm', 'ace', 'arj', 'lzh', 'lz', 'lzma'],
    mimeTypes: ['application/zip', 'application/x-tar', 'application/gzip', 'application/x-bzip2', 'application/x-7z-compressed', 'application/vnd.rar', 'application/java-archive', 'application/x-cpio', 'application/x-cab', 'application/x-deb', 'application/x-rpm', 'application/x-ace', 'application/x-arj', 'application/x-lzh']
  },

  ebook: {
    nome: 'E-Book',
    ext: ['epub', 'mobi', 'azw3', 'fb2', 'pdf', 'lrf', 'pdb', 'tcr', 'azw', 'azw4', 'kfx', 'imp', 'rb', 'snb'],
    readWrite: ['epub', 'mobi', 'azw3', 'fb2', 'pdf', 'lrf', 'pdb', 'tcr'],
    readOnly: ['azw', 'azw4', 'kfx', 'imp', 'rb', 'snb'],
    mimeTypes: ['application/epub+zip', 'application/x-mobipocket-ebook', 'application/vnd.amazon.ebook', 'application/x-fictionbook+xml', 'application/pdf', 'application/x-ereader']
  },

  fonte: {
    nome: 'Fonte',
    ext: ['ttf', 'otf', 'woff', 'woff2', 'svg', 'pfa', 'pfb', 'woff', 'woff2', 'eot', 'ttc'],
    readWrite: ['ttf', 'otf', 'woff', 'woff2', 'svg', 'pfa', 'pfb'],
    readOnly: ['eot', 'ttc'],
    mimeTypes: ['font/ttf', 'font/otf', 'font/woff', 'font/woff2', 'image/svg+xml', 'application/x-font-type1', 'application/x-font-ttf', 'application/x-font-otf']
  }
};

export const CATEGORIAS = Object.keys(FORMATOS);

export function getCategoriaPorExtensao(extensao) {
  const ext = extensao.toLowerCase().replace(/^\./, '');
  for (const [categoria, dados] of Object.entries(FORMATOS)) {
    if (dados.ext.includes(ext)) {
      return categoria;
    }
  }
  return null;
}

export function getCategoriaPorMimeType(mimeType) {
  const mime = mimeType.toLowerCase();
  for (const [categoria, dados] of Object.entries(FORMATOS)) {
    if (dados.mimeTypes.includes(mime)) {
      return categoria;
    }
  }
  return null;
}

export function getExtensoesPorCategoria(categoria) {
  const dados = FORMATOS[categoria];
  if (!dados) return [];
  return dados.ext;
}

export function getFormatosInput(categoria) {
  const dados = FORMATOS[categoria];
  if (!dados) return [];
  return [...(dados.readWrite || []), ...(dados.readOnly || [])];
}

export function getFormatosOutput(categoria) {
  const dados = FORMATOS[categoria];
  if (!dados) return [];
  return dados.readWrite || [];
}

export function podeConverter(inputExt, outputExt, categoria) {
  const dados = FORMATOS[categoria];
  if (!dados) return false;
  
  const input = inputExt.toLowerCase().replace(/^\./, '');
  const output = outputExt.toLowerCase().replace(/^\./, '');
  
  const inputsValidos = [...(dados.readWrite || []), ...(dados.readOnly || [])];
  const outputsValidos = dados.readWrite || [];
  
  return inputsValidos.includes(input) && outputsValidos.includes(output);
}

export function getFormatosCompativeis(inputExt, categoria) {
  const dados = FORMATOS[categoria];
  if (!dados) return [];
  
  const input = inputExt.toLowerCase().replace(/^\./, '');
  const inputsValidos = [...(dados.readWrite || []), ...(dados.readOnly || [])];
  
  if (!inputsValidos.includes(input)) return [];
  
  return dados.readWrite || [];
}

export function getNomeCategoria(categoria) {
  const dados = FORMATOS[categoria];
  return dados ? dados.nome : categoria;
}

export function listarCategorias() {
  return CATEGORIAS.map(cat => ({
    id: cat,
    nome: FORMATOS[cat].nome,
    extensoes: FORMATOS[cat].ext,
    total: FORMATOS[cat].ext.length
  }));
}
