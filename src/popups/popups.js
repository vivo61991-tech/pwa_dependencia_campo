import { S, P, lista, nomeDe } from '../domain/estado.js';
import { wdDe } from '../utils/formatacao.js';
import { render, manter } from '../domain/render.js';
import { notificar } from '../store.js';
import { AN } from '../pages/pesquisa/analise.js';
import { montarAnalise } from './montarAnalise.js';

// Estado dos pop-ups (calendário e análise). Quem os desenha são Calendario.jsx e PopAnalise.jsx, num portal no <body>,
// no mesmo lugar em que o original os acrescentava (bg.appendChild no body).
export const pop = { cal: null, an: null };

// calendário (modo Dia): só os dias que existem no arquivo. app.js linhas 594-632.
export function abrirCal() {
  if (pop.cal || S.per !== 'DIA') return;
  const dias = lista('DIA'); if (!dias.length) return;
  const disp = new Set(dias.filter(p => S.wd < 0 || wdDe(p.inicio) === S.wd).map(p => p.inicio)), atual = P[S.sel] ? P[S.sel].inicio : dias[dias.length - 1].inicio;
  pop.cal = { dias, disp, atual, minM: dias[0].inicio.slice(0, 7), maxM: dias[dias.length - 1].inicio.slice(0, 7), mes: atual.slice(0, 7) };
  notificar();
}
export function fecharCal() { pop.cal = null; notificar(); }
export function escolherDia(iso) {
  if (S.wd >= 0 && wdDe(iso) !== S.wd) S.wd = -1;
  S.alvo = iso; fecharCal(); manter(() => {});
}

// pop-up dos cartões de análise: gráfico + explicação. app.js linhas 1500-1545.
export function abrirAnalise(id) {
  if (!AN || pop.an) return;
  const d = montarAnalise(id); if (!d) return;
  pop.an = d; notificar();
}
export function fecharAn() {
  const id = pop.an && pop.an.id;
  pop.an = null; notificar();
  const b = document.querySelector(`[data-an="${id}"]`); if (b) b.focus({ preventScroll: true });
}
export function pesquisarOnde() {
  if (!AN || !AN.onde) return;
  const o = AN.onde;
  fecharAn(); S.pqTipo = o.tf; S.pq = { t: o.tf, k: o.ep.k }; S.pqTexto = nomeDe(o.ep); S.pqAberta = false; S.pqCaixa = false; render(true); window.scrollTo(0, 0);
}

// usado pelo botão voltar: fecha o que estiver aberto (prévia da imagem, análise ou calendário)
export function fecharPopups() {
  const pv = document.querySelector('.prev-bg'); if (pv) { pv.dispatchEvent(new MouseEvent('click', { bubbles: true })); return true; }
  if (pop.an) { fecharAn(); return true; }
  if (pop.cal) { fecharCal(); return true; }
  return false;
}
