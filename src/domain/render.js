import { JANELA } from '../utils/regras.js';
import { S, D, P, setP, lista, periodos, setFIL, filDoEstado } from './estado.js';
import { anim, notificar } from '../store.js';

// Janela do gráfico: k colunas a partir de ini (era calculada dentro de render() no original)
export const janela = { ini: 0, k: 0 };
export const estado = { renderizado: false };

// Primeira parte de render() do original (app.js linhas 1546-1580): acerta período, data escolhida e janela.
function preparar() {
  if (!D) return;
  const porTipo = t => lista(t).length;
  if (!porTipo(S.per)) S.per = porTipo('DIA') ? 'DIA' : 'MES';
  setP(periodos());
  if (!P.length) { S.wd = -1; setP(periodos()); }
  if (S.alvo) { const i = P.findIndex(p => p.inicio === S.alvo); if (i >= 0) { S.sel = i; S.fim = null; } S.alvo = null; }
  if (S.sel == null || S.sel >= P.length) S.sel = P.length - 1;
  if (S.fim == null || S.fim >= P.length) S.fim = P.length - 1;
  const k = Math.min(JANELA, P.length);
  if (S.sel > S.fim) S.fim = S.sel;
  if (S.sel < S.fim - k + 1) S.fim = S.sel + k - 1;
  S.fim = Math.max(k - 1, Math.min(P.length - 1, S.fim));
  janela.k = k; janela.ini = S.fim - k + 1;
  setFIL(filDoEstado());      // rede, tipo de OS e produto valem para as 3 páginas, listas, mapa, análises e pop-ups
}

export function render(animar) {
  estado.renderizado = true;
  preparar();
  if (D) { anim.ligada = !!animar; if (animar) anim.chave++; }
  notificar();
}

export function naMaisRecente() {
  const todos = lista(S.per), ult = todos[todos.length - 1], cur = P[S.sel];
  return S.wd < 0 && !!cur && !!ult && cur.inicio === ult.inicio;
}
export const reinicia = () => { S.sel = null; S.fim = null; S.todos = false; };
export const manter = fn => { const y = scrollY; fn(); render(false); scrollTo(0, y); };
