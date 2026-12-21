import { useSyncExternalStore } from 'react';
import { flushSync } from 'react-dom';

// Ligação entre o estado do painel (domain/estado.js, objeto S mutável, como no original) e o React.
// Quem muda o estado chama render(); render() avisa os componentes, que se desenham de novo.
let versao = 0;
const ouvintes = new Set();
export const assinar = f => { ouvintes.add(f); return () => ouvintes.delete(f); };
export const usarStore = () => useSyncExternalStore(assinar, () => versao);

// anim.ligada: a última chamada de render() pediu animação (classe .anima no <main>).
// anim.chave: sobe a cada render(true); o conteúdo da página usa como key, e o React recria os elementos,
// o que reinicia as animações de CSS, como o innerHTML do original fazia.
export const anim = { ligada: false, chave: 0 };

let emEfeito = false;
// chamar render() de dentro de um efeito do React (ex.: ao montar a tela): não pode forçar o desenho na hora
export function semForcar(fn) { const a = emEfeito; emEfeito = true; try { fn(); } finally { emEfeito = a; } }

export function notificar() {
  const avisa = () => { versao++; ouvintes.forEach(f => f()); };
  // fora de efeito, o desenho é na hora: o código que vem depois de render() (scroll, foco, mapa) já encontra a tela pronta,
  // como no original, em que render() era síncrono.
  if (emEfeito) avisa(); else flushSync(avisa);
}
