# convert-cli

[![Node.js](https://img.shields.io/badge/Node.js-18%2B-green.svg)](https://nodejs.org/)
[![ES Modules](https://img.shields.io/badge/ES-Modules-blue.svg)](https://nodejs.org/api/esm.html)
[![License](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Version](https://img.shields.io/badge/Version-1.0.0-brightgreen.svg)](package.json)

A CLI for converting files between formats — images, video, audio, documents, archives, e-books, and fonts. Everything runs locally: no uploads, no limits.

> **Note on language:** the CLI's option names and its runtime output are in Portuguese. They are reproduced verbatim throughout this document because they are the actual flags and messages the tool uses.

---

## Demo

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

## Installation

### Requirements

- **Node.js** 18 or later
- **FFmpeg** (for video and audio conversion)
- **LibreOffice** (for document conversion)
- **Calibre** (for e-book conversion)
- **ImageMagick** (for some image formats)
- **fonttools/Python** (for font conversion)

### Global Installation

```bash
npm install -g convert-cli
```

### Local Installation

```bash
npm install
npm link  # To use 'convert' in your terminal
```

---

## Quick Start

### Simple Conversion

```bash
# Images
convert foto.png foto.webp
convert imagem.jpg --para avif --qualidade 90

# Video
convert video.mp4 video.webm
convert video.mkv --para mp4 --resolucao 720p

# Audio
convert musica.wav musica.mp3
convert video.mp4 audio.mp3 --bitrate 320k

# Documents
convert documento.docx documento.pdf
convert planilha.xlsx --para csv

# Archives
convert arquivo.zip --para tar.gz

# E-books
convert livro.epub --para mobi

# Fonts
convert fonte.ttf --para woff2
```

### Global Options

```bash
--saida, -s <caminho>       # Sets the output directory or filename
--qualidade, -q <valor>     # Quality (1-100 for images, bitrate for audio)
--sobrescrever              # Overwrites the destination file without asking
--silencioso                # No terminal output
--verbose                   # Shows the full command that was executed
```

### Options by Category

**Images:**
```bash
convert input.png output.webp --qualidade 85 --largura 800 --altura 600 --ajuste cover
```

**Video:**
```bash
convert input.mp4 output.webm --resolucao 1080p --fps 30 --codec libx264 --crf 23
```

**Audio:**
```bash
convert input.wav output.mp3 --bitrate 320k --taxa-amostragem 48000 --canais 2
```

**Documents:**
```bash
convert input.docx output.pdf --qualidade-pdf
```

### Batch Conversion

```bash
convert --lote "*.png" --para webp --saida ./convertidos/
convert --lote "*.wav" --para mp3 --qualidade 320k
```

### Interactive Mode

```bash
convert
```

Opens a Portuguese-language wizard for selecting the file, target format, and options.

### Listing Formats

```bash
convert --listar                    # Lists every category
convert --listar imagem             # Lists image formats
convert --formatos input.mp4        # Shows the formats available for this file
```

---

## Supported Formats

### Images

| Format | Extensions | Read | Write |
|--------|------------|------|-------|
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

**Engine:** Sharp + ImageMagick

### Video

| Format | Extensions |
|--------|------------|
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

**Engine:** FFmpeg

### Audio

| Format | Extensions |
|--------|------------|
| MP3 | mp3 |
| WAV | wav |
| AAC | aac, m4a |
| FLAC | flac |
| OGG | ogg, opus |
| WMA | wma |
| AMR | amr |
| AIFF | aiff, aif |

**Engine:** FFmpeg

### Documents

| Format | Extensions |
|--------|------------|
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

**Engine:** LibreOffice + pdf-lib + mammoth

### Archives

| Format | Extensions |
|--------|------------|
| ZIP | zip |
| TAR | tar |
| TAR.GZ | tgz, tar.gz |
| TAR.BZ2 | tbz2, tar.bz2 |
| 7Z | 7z |
| RAR | rar |
| JAR | jar |
| CPIO | cpio |

**Engine:** Archiver + decompress + node-7z

### E-Books

| Format | Extensions |
|--------|------------|
| EPUB | epub |
| MOBI | mobi |
| AZW3 | azw3 |
| FB2 | fb2 |
| PDF | pdf |
| LRF | lrf |
| PDB | pdb |
| TCR | tcr |

**Engine:** Calibre

### Fonts

| Format | Extensions |
|--------|------------|
| TTF | ttf |
| OTF | otf |
| WOFF | woff |
| WOFF2 | woff2 |
| PFA | pfa |
| PFB | pfb |

**Engine:** fonttools (Python)

---

## External Dependencies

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
# Using winget
winget install ffmpeg
winget install LibreOffice.LibreOffice
winget install Calibre.Calibre
winget install ImageMagick.ImageMagick

# Python + fonttools
winget install Python.Python.3.11
pip install fonttools brotli
```

---

## How It Works

### Automatic Detection

The CLI detects a file's type automatically from:
1. **Mime type** — using the `file-type` library
2. **Extension** — as a fallback

### Conversion Validation

Before processing, the CLI validates that the conversion is supported:
- Checks that the input format exists
- Checks that the output format is valid for the category
- Shows an error message (in Portuguese) if it is not supported

### Conversion Engines

| Category | Engine | Description |
|----------|--------|-------------|
| Image | Sharp + ImageMagick | High-quality conversion with resizing |
| Video | FFmpeg | Conversion with adjustable codec, resolution, and quality |
| Audio | FFmpeg | Audio extraction, bitrate, sample rate |
| Document | LibreOffice | Full office document conversion |
| Archive | Archiver | Creating and extracting compressed files |
| E-Book | Calibre | Professional e-book conversion |
| Font | fonttools | Font format conversion |

### Interactive Mode

Interactive mode offers a Portuguese-language wizard:
1. Select the input file
2. Choose the target format (filtered list)
3. Set the quality
4. Choose the output location
5. Confirm the conversion

---

## Contributing

1. Fork the project
2. Create a branch (`git checkout -b feature/new-feature`)
3. Commit your changes (`git commit -am 'Add new feature'`)
4. Push to the branch (`git push origin feature/new-feature`)
5. Open a Pull Request

---

## License

MIT License — see the [LICENSE](LICENSE) file for details.

---

## Acknowledgements

- [Sharp](https://sharp.pixelplumbing.com/) - High-performance image processing
- [FFmpeg](https://ffmpeg.org/) - Media conversion tool
- [LibreOffice](https://www.libreoffice.org/) - Open-source office suite
- [Calibre](https://calibre-ebook.com/) - E-book manager
- [Commander.js](https://github.com/tj/commander.js/) - CLI framework
- [Chalk](https://github.com/chalk/chalk/) - Terminal string styling
- [Ora](https://github.com/sindresorhus/ora/) - Terminal spinners
