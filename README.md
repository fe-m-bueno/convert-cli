# convert-cli

[![Node.js](https://img.shields.io/badge/Node.js-18%2B-green.svg)](https://nodejs.org/)
[![ES Modules](https://img.shields.io/badge/ES-Modules-blue.svg)](https://nodejs.org/api/esm.html)
[![License](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Version](https://img.shields.io/badge/Version-1.0.0-brightgreen.svg)](package.json)

CLI para conversão de arquivos entre diferentes formatos - Imagens, Vídeos, Áudios, Documentos, Archives, EBooks e Fontes. Tudo local, sem upload, sem limites.

---

## Demonstração

```
$ convert video.mp4 video.webm

  convert-cli v1.0.0

  Entrada:   video.mp4 (Vídeo MP4, 45,2 MB)
  Saída:     video.webm (Vídeo WebM)
  Motor:     FFmpeg

  Convertendo... ████████████████░░░░ 80% — 00:12 restantes

  ✓ Concluído! video.webm salvo (32,1 MB) em 18,4s
  ✓ Reduzido em 29% em relação ao original
```

---

## Instalação

### Requisitos

- **Node.js** 18 ou superior
- **FFmpeg** (para conversão de vídeo e áudio)
- **LibreOffice** (para conversão de documentos)
- **Calibre** (para conversão de e-books)
- **ImageMagick** (para alguns formatos de imagem)
- **fonttools/Python** (para conversão de fontes)

### Instalação Global

```bash
npm install -g convert-cli
```

### Instalação Local

```bash
npm install
npm link  # Para usar 'convert' no terminal
```

---

## Uso Rápido

### Conversão Simples

```bash
# Imagens
convert foto.png foto.webp
convert imagem.jpg --para avif --qualidade 90

# Vídeos
convert video.mp4 video.webm
convert video.mkv --para mp4 --resolucao 720p

# Áudios
convert musica.wav musica.mp3
convert video.mp4 audio.mp3 --bitrate 320k

# Documentos
convert documento.docx documento.pdf
convert planilha.xlsx --para csv

# Archives
convert arquivo.zip --para tar.gz

# EBooks
convert livro.epub --para mobi

# Fontes
convert fonte.ttf --para woff2
```

### Opções Globais

```bash
--saida, -s <caminho>       # Define o diretório ou nome de saída
--qualidade, -q <valor>      # Qualidade (1-100 para imagens, bitrate para áudio)
--sobrescrever              # Sobrescreve o arquivo de destino sem perguntar
--silencioso                # Sem output no terminal
--verbose                   # Mostra o comando completo executado
```

### Opções por Categoria

**Imagens:**
```bash
convert input.png output.webp --qualidade 85 --largura 800 --altura 600 --ajuste cover
```

**Vídeos:**
```bash
convert input.mp4 output.webm --resolucao 1080p --fps 30 --codec libx264 --crf 23
```

**Áudios:**
```bash
convert input.wav output.mp3 --bitrate 320k --taxa-amostragem 48000 --canais 2
```

**Documentos:**
```bash
convert input.docx output.pdf --qualidade-pdf
```

### Conversão em Lote

```bash
convert --lote "*.png" --para webp --saida ./convertidos/
convert --lote "*.wav" --para mp3 --qualidade 320k
```

### Modo Interativo

```bash
convert
```

Abre um wizard em português para selecionar o arquivo, formato de destino e opções.

### Listar Formatos

```bash
convert --listar                    # Lista todas as categorias
convert --listar imagem             # Lista formatos de imagem
convert --formatos input.mp4        # Mostra formatos disponíveis para este arquivo
```

---

## Formatos Suportados

### Imagens

| Formato | Extensões | Leitura | Escrita |
|---------|-----------|---------|---------|
| JPEG | jpg, jpeg | ✓ | ✓ |
| PNG | png | ✓ | ✓ |
| WebP | webp | ✓ | ✓ |
| AVIF | avif | ✓ | ✓ |
| GIF | gif | ✓ | ✓ |
| TIFF | tiff, tif | ✓ | ✓ |
| BMP | bmp | ✓ | ✓ |
| ICO | ico | ✓ | ✓ |
| SVG | svg | ✓ | ✓ |
| PSD | psd | ✓ | - |
| HEIC | heic, heif | ✓ | - |

**Motor:** Sharp + ImageMagick

### Vídeos

| Formato | Extensões |
|---------|-----------|
| MP4 | mp4, m4v |
| MKV | mkv |
| AVI | avi |
| MOV | mov |
| WebM | webm |
| FLV | flv |
| WMV | wmv |
| MPEG | mpeg, mpg |
| OGV | ogv |
| 3GP | 3gp |

**Motor:** FFmpeg

### Áudios

| Formato | Extensões |
|---------|-----------|
| MP3 | mp3 |
| WAV | wav |
| AAC | aac, m4a |
| FLAC | flac |
| OGG | ogg, opus |
| WMA | wma |
| AMR | amr |
| AIFF | aiff, aif |

**Motor:** FFmpeg

### Documentos

| Formato | Extensões |
|---------|-----------|
| PDF | pdf |
| DOCX | docx, doc |
| ODT | odt |
| RTF | rtf |
| TXT | txt |
| HTML | html, htm |
| XLSX | xlsx, xls |
| ODS | ods |
| CSV | csv |
| PPTX | pptx, ppt |
| ODP | odp |

**Motor:** LibreOffice + pdf-lib + mammoth

### Archives

| Formato | Extensões |
|---------|-----------|
| ZIP | zip |
| TAR | tar |
| TAR.GZ | tgz, tar.gz |
| TAR.BZ2 | tbz2, tar.bz2 |
| 7Z | 7z |
| RAR | rar |
| JAR | jar |
| CPIO | cpio |

**Motor:** Archiver + decompress + node-7z

### E-Books

| Formato | Extensões |
|---------|-----------|
| EPUB | epub |
| MOBI | mobi |
| AZW3 | azw3 |
| FB2 | fb2 |
| PDF | pdf |
| LRF | lrf |
| PDB | pdb |
| TCR | tcr |

**Motor:** Calibre

### Fontes

| Formato | Extensões |
|---------|-----------|
| TTF | ttf |
| OTF | otf |
| WOFF | woff |
| WOFF2 | woff2 |
| PFA | pfa |
| PFB | pfb |

**Motor:** fonttools (Python)

---

## Dependências Externas

### macOS

```bash
# FFmpeg
brew install ffmpeg

# LibreOffice
brew install --cask libreoffice

# Calibre
brew install --cask calibre

# ImageMagick
brew install imagemagick

# Python + fonttools
brew install python3
pip3 install fonttools brotli
```

### Ubuntu/Debian

```bash
# FFmpeg
sudo apt install ffmpeg

# LibreOffice
sudo apt install libreoffice

# Calibre
sudo apt install calibre

# ImageMagick
sudo apt install imagemagick

# Python + fonttools
sudo apt install python3 python3-pip
pip3 install fonttools brotli
```

### Windows

```bash
# Usando winget
winget install ffmpeg
winget install LibreOffice.LibreOffice
winget install Calibre.Calibre
winget install ImageMagick.ImageMagick

# Python + fonttools
winget install Python.Python.3.11
pip install fonttools brotli
```

---

## Como Funciona

### Detecção Automática

O CLI detecta automaticamente o tipo do arquivo pelo:
1. **Mime type** - usando a biblioteca `file-type`
2. **Extensão** - como fallback

### Validação de Conversão

Antes de processar, o CLI valida se a conversão é suportada:
- Verifica se o formato de entrada existe
- Verifica se o formato de saída é válido para a categoria
- Mostra mensagem de erro em português se não for suportado

### Motores de Conversão

| Categoria | Motor | Descrição |
|-----------|-------|------------|
| Imagem | Sharp + ImageMagick | Conversão de alta qualidade com redimensionamento |
| Vídeo | FFmpeg | Conversão com codec, resolução e qualidade ajustáveis |
| Áudio | FFmpeg | Extração de áudio, bitrate, sample rate |
| Documento | LibreOffice | Conversão completa de documentos office |
| Archive | Archiver | Criação e extração de arquivos compactados |
| E-Book | Calibre | Conversão profissional de e-books |
| Fonte | fonttools | Conversão de formatos de fonte |

### Modo Interativo

O modo interativo oferece um wizard em português:
1. Selecione o arquivo de entrada
2. Escolha o formato de destino (lista filtrada)
3. Defina a qualidade
4. Escolha o local de saída
5. Confirme a conversão

---

## Contribuindo

1. Fork o projeto
2. Crie uma branch (`git checkout -b feature/nova-funcionalidade`)
3. Commit suas mudanças (`git commit -am 'Adiciona nova funcionalidade'`)
4. Push para a branch (`git push origin feature/nova-funcionalidade`)
5. Crie um Pull Request

---

## Licença

MIT License - veja o arquivo [LICENSE](LICENSE) para detalhes.

---

## Agradecimentos

- [Sharp](https://sharp.pixelplumbing.com/) - Processamento de imagens de alta performance
- [FFmpeg](https://ffmpeg.org/) - Ferramenta de conversão de mídia
- [LibreOffice](https://www.libreoffice.org/) - Suite de escritório de código aberto
- [Calibre](https://calibre-ebook.com/) - Gerenciador de e-books
- [Commander.js](https://github.com/tj/commander.js/) - CLI framework
- [Chalk](https://github.com/chalk/chalk/) - Terminal string styling
- [Ora](https://github.com/sindresorhus/ora/) - Spinners para terminal
