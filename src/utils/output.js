/**
 * Utilitários de output - Spinners, logs e mensagens coloridas
 */

import Chalk from 'chalk';
import Ora from 'ora';

let spinner = null;
let modoSilencioso = false;
let modoVerbose = false;

export function inicializarOutput(opcoes = {}) {
  modoSilencioso = opcoes.silencioso || false;
  modoVerbose = opcoes.verbose || false;
}

export function setVerbose(ativo) {
  modoVerbose = ativo;
}

export function setSilencioso(ativo) {
  modoSilencioso = ativo;
}

export function log(...args) {
  if (!modoSilencioso) {
    console.log(...args);
  }
}

export function info(...args) {
  if (!modoSilencioso) {
    console.log(Chalk.blue('ℹ'), ...args);
  }
}

export function success(...args) {
  if (!modoSilencioso) {
    console.log(Chalk.green('✓'), ...args);
  }
}

export function warn(...args) {
  if (!modoSilencioso) {
    console.log(Chalk.yellow('⚠'), ...args);
  }
}

export function error(...args) {
  if (!modoSilencioso) {
    console.error(Chalk.red('❌'), ...args);
  }
}

export function verbose(...args) {
  if (modoVerbose && !modoSilencioso) {
    console.log(Chalk.gray('🔍'), ...args);
  }
}

export function iniciarSpinner(texto) {
  if (modoSilencioso) return null;
  
  spinner = Ora({
    text: texto,
    color: 'cyan',
    spinner: 'dots'
  }).start();
  
  return spinner;
}

export function atualizarSpinner(texto) {
  if (spinner && !modoSilencioso) {
    spinner.text = texto;
  }
}

export function sucessoSpinner(texto) {
  if (spinner && !modoSilencioso) {
    spinner.succeed(texto);
    spinner = null;
  }
}

export function erroSpinner(texto) {
  if (spinner && !modoSilencioso) {
    spinner.fail(texto);
    spinner = null;
  }
}

export function pararSpinner() {
  if (spinner && !modoSilencioso) {
    spinner.stop();
    spinner = null;
  }
}

export function formatarTamanho(bytes) {
  if (bytes === 0) return '0 B';
  
  const k = 1024;
  const tamanhos = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + tamanhos[i];
}

export function formatarTempo(segundos) {
  if (segundos < 60) {
    return `${Math.round(segundos)}s`;
  }
  
  const minutos = Math.floor(segundos / 60);
  const segs = Math.round(segundos % 60);
  
  if (minutos < 60) {
    return `${minutos}m ${segs}s`;
  }
  
  const horas = Math.floor(minutos / 60);
  const mins = minutos % 60;
  
  return `${horas}h ${mins}m ${segs}s`;
}

export function formatarProgresso(percentual, tempoRestante = null) {
  const barras = 20;
  const preenchido = Math.round((percentual / 100) * barras);
  const barra = '█'.repeat(preenchido) + '░'.repeat(barras - preenchido);
  
  let texto = `${barra} ${Math.round(percentual)}%`;
  
  if (tempoRestante !== null) {
    texto += ` — ${formatarTempo(tempoRestante)} restantes`;
  }
  
  return texto;
}

export function cabecalho(titulo) {
  log(Chalk.cyan.bold(`\n  convert-cli v1.0.0\n`));
  log(Chalk.gray('  ') + titulo + '\n');
}

export function mostrarDetalhesConversao(dados) {
  const { entrada, saida, categoria, tamanho, motor } = dados;
  
  log(Chalk.gray('  Entrada:  ') + Chalk.white(entrada) + (tamanho ? Chalk.gray(` (${formatarTamanho(tamanho)})`) : ''));
  log(Chalk.gray('  Saída:    ') + Chalk.white(saida));
  if (categoria) {
    log(Chalk.gray('  Categoria: ') + Chalk.white(categoria));
  }
  if (motor) {
    log(Chalk.gray('  Motor:    ') + Chalk.white(motor));
  }
  log('');
}

export function mostrarResultadoConversao(dados) {
  const { arquivo, tamanho, tempo, reducao } = dados;
  
  let mensagem = `✓ Concluído! ${arquivo} salvo`;
  
  if (tamanho) {
    mensagem += ` (${formatarTamanho(tamanho)})`;
  }
  
  if (tempo) {
    mensagem += ` em ${formatarTempo(tempo)}`;
  }
  
  if (reducao !== undefined && reducao > 0) {
    log(Chalk.green(`  ${mensagem}`));
    log(Chalk.green(`  ✓ Reduzido em ${reducao}% em relação ao original`));
  } else if (reducao !== undefined && reducao < 0) {
    const aumento = Math.abs(reducao);
    log(Chalk.green(`  ${mensagem}`));
    log(Chalk.yellow(`  ↑ Aumentou em ${aumento}% em relação ao original`));
  } else {
    log(Chalk.green(`  ${mensagem}`));
  }
}

export function getMensagemCategoria(categoria) {
  const mensagens = {
    imagem: 'Convertendo imagem...',
    video: 'Convertendo vídeo...',
    audio: 'Convertendo áudio...',
    documento: 'Processando documento...',
    archive: 'Processando arquivo...',
    ebook: 'Convertendo e-book...',
    fonte: 'Convertendo fonte...'
  };
  
  return mensagens[categoria] || 'Processando...';
}

export function gerarCabecalhoInput(arquivo, categoria, tamanho) {
  return {
    'Entrada:': `${arquivo} (${categoria}, ${formatarTamanho(tamanho)})`
  };
}
