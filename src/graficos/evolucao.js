// Linha com área da Dependência: a série inteira (todos os dias/semanas/meses do arquivo). app.js linhas 1090-1148.
// Devolve o <svg> pronto como texto (EvolucaoPesquisa.jsx o transforma em elementos) e os números que o cartão mostra.
import { S, P, valor, dcDe, sta, mediana, comEsc, rotulo, rotuloCurto, COR } from '../domain/estado.js';
import { esc, n1 } from '../utils/formatacao.js';
import { curva, halo, escalaDC, pct0 } from './geometria.js';
import { escurecer } from '../pages/localidade/mapa.js';

export function chartEvolucao(e, meds) {
  // janela da evolução (só na visão por dia): últimos 7, 15, 30 ou 60 dias; se a data escolhida ficar antes, a janela vai até ela
  let o = 0, fimI = P.length - 1;
  if (S.per === 'DIA' && P.length) {
    const soma = (d, k) => { const t = new Date(d + 'T12:00:00Z'); t.setUTCDate(t.getUTCDate() + k); return t.toISOString().slice(0, 10); };
    let ini = soma(P[fimI].inicio, -(S.evN - 1));
    if (P[S.sel].inicio < ini) { ini = P[S.sel].inicio; const fim = soma(ini, S.evN - 1); while (fimI > 0 && P[fimI].inicio > fim) fimI--; }
    while (o < fimI && P[o].inicio < ini) o++;
  }
  const n = fimI - o + 1, dcs = comEsc(e, () => P.slice(o, fimI + 1).map(p => dcDe(valor(p))));
  const W2 = 338, H = 196, L0 = 6, R0 = 34, T = 18, B = 30, iw = W2 - L0 - R0, ih = H - T - B;
  const medG = mediana(dcs), { hi, st } = escalaDC(dcs.concat([medG]));
  const x = i => L0 + (n === 1 ? iw / 2 : i / (n - 1) * iw), y = v => T + ih - Math.max(0, Math.min(hi, v)) / hi * ih;
  const pts = dcs.map((v, i) => v == null ? null : [x(i), y(v), i]).filter(Boolean);
  let s = '';
  for (let v = 0; v <= hi + 1e-9; v += st) s += `<line x1="${L0}" x2="${W2 - R0}" y1="${y(v)}" y2="${y(v)}" stroke="#f0ebf5"/><text x="${W2}" y="${y(v) + 3.5}" text-anchor="end" font-size="9.5" fill="#9a90a8">${pct0(v)}</text>`;
  if (pts.length > 1) {
    const c = curva(pts.map(p => [p[0], p[1]]));
    s += `<defs><linearGradient id="gEv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8549b5" stop-opacity=".35"/><stop offset="1" stop-color="#8549b5" stop-opacity=".02"/></linearGradient></defs>`;
    s += `<path d="${c} L${pts[pts.length - 1][0]},${T + ih} L${pts[0][0]},${T + ih} Z" fill="url(#gEv)"/><path d="${c}" fill="none" stroke="#642A90" stroke-width="2.2" stroke-linecap="round"/>`;
  }
  if (medG != null) s += `<line x1="${L0}" x2="${W2 - R0}" y1="${y(medG)}" y2="${y(medG)}" stroke="#1f1530" stroke-dasharray="4 3" stroke-width="1.2" opacity=".55"/>`;
  const rr = n > 40 ? 2.4 : n > 15 ? 3 : 4;
  for (const [px, py, i] of pts) {
    const sel = o + i === S.sel, stt = sta(dcs[i], meds[o + i]);
    if (sel) s += `<line x1="${px}" x2="${px}" y1="${T}" y2="${T + ih}" stroke="#642A90" stroke-width="1" opacity=".35"/>`;
    s += `<circle cx="${px}" cy="${py}" r="${sel ? rr + 2.6 : rr}" fill="${COR[stt]}" stroke="${sel ? '#1f1530' : escurecer(COR[stt])}" stroke-width="${sel ? 1.6 : .8}"/>`;
  }
  const cs = pts.find(p => o + p[2] === S.sel);
  if (cs) { const lx = Math.min(W2 - R0 - 24, Math.max(L0 + 24, cs[0])), ly = cs[1] - 14 < T ? cs[1] + 22 : cs[1] - 10; s += `<text x="${lx}" y="${ly}" text-anchor="middle" font-size="12" font-weight="800" fill="#1f1530" ${halo}>${n1(dcs[S.sel - o])}</text>`; }
  // eixo de baixo: primeiro, meio e último período
  const marcas = [...new Set([0, Math.floor((n - 1) / 2), n - 1])];
  for (const i of marcas) s += `<text x="${x(i)}" y="${H - 8}" text-anchor="${i === 0 ? 'start' : i === n - 1 ? 'end' : 'middle'}" font-size="10" font-weight="650" fill="#5b5068">${esc(rotuloCurto(P[o + i]))}</text>`;
  // toques: faixas verticais por período
  const larg = n === 1 ? iw : iw / (n - 1);
  for (let i = 0; i < n; i++) s += `<rect class="col" data-i="${o + i}" x="${x(i) - larg / 2}" y="0" width="${larg}" height="${H}" fill="transparent"><title>${esc(rotulo(P[o + i]))}</title></rect>`;
  const svg = `<svg class="chart" viewBox="0 0 ${W2} ${H}" role="img" aria-label="Evolução da Dependência">${s}</svg>`;
  return { n, medG, svg };
}
