// Gráficos do cartão principal do Painel (Atividades + Dependência, e Dependência por período).
// app.js linhas 539-593, sem alteração: devolvem o <svg> pronto, como texto, e o cartão o transforma em elementos React.
import { fmtInt, n1 } from '../utils/formatacao.js';
import { S, P, valor, dcDe, sta, porUnid, COM, SEM, COR, COR_FUNDO, COR_FORTE } from '../domain/estado.js';
import { W, PW, LINHA, LINHA_TXT, curva, geo, eixoX, colunas, toques, halo, hachDef, escalaDC, pct0 } from './geometria.js';

export function chartAtiv(ini, k, meds) {
  const H = 252, top = 24, aH = 172, base = top + aH, g = geo(k);
  const vs = Array.from({ length: k }, (_, j) => valor(P[ini + j])), dcs = vs.map(dcDe);
  const { hi, st } = escalaDC(dcs);
  const yD = v => base - Math.max(0, Math.min(hi, v)) / hi * aH;
  const vMax = Math.max(1, ...vs.map(v => v.a)), vH = aH * .78;
  let s = colunas(ini, k, g, H);
  s += `<line x1="0" x2="${PW}" y1="${base}" y2="${base}" stroke="#e6e0ee"/>`;
  for (let v = 0; v <= hi + 1e-9; v += st) s += `<text x="${W}" y="${yD(v) + 3.5}" text-anchor="end" font-size="9.5" fill="${LINHA_TXT}" opacity=".85" font-weight="500">${pct0(v)}</text>`;
  for (let j = 0; j < k; j++) {
    const p = P[ini + j], x = g.cx(j), sel = ini + j === S.sel, v = vs[j];
    const hC = v.c / vMax * vH, hS = (v.a - v.c) / vMax * vH, yy = base - hC - hS, alt = base - yy;
    const id = `pv${ini + j}`;
    s += `<clipPath id="${id}"><rect x="${x - g.bw / 2}" y="${yy}" width="${g.bw}" height="${alt}" rx="${Math.min(5, alt / 2)}"/></clipPath>`;
    s += `<g class="bar" opacity="${sel ? 1 : .8}" style="animation-delay:${j * 35}ms"><g clip-path="url(#${id})"><rect x="${x - g.bw / 2}" y="${base - hC}" width="${g.bw}" height="${hC + .6}" fill="${COM}"/><rect x="${x - g.bw / 2}" y="${yy}" width="${g.bw}" height="${hS + .6}" fill="${SEM}"/>${p.completo ? '' : `<rect x="${x - g.bw / 2}" y="${yy}" width="${g.bw}" height="${alt}" fill="url(#hachV)"/>`}</g></g>`;
  }
  const pts = [];
  for (let j = 0; j < k; j++) if (dcs[j] != null) pts.push([g.cx(j), yD(dcs[j]), j]);
  if (pts.length > 1) { const c = curva(pts); s += `<path d="${c}" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".9"/><path d="${c}" fill="none" stroke="${LINHA}" stroke-width="2.6" stroke-linecap="round"/>`; }
  for (let j = 0; j < k; j++) {
    const sel = ini + j === S.sel, a = vs[j].a;
    s += `<text x="${g.cx(j)}" y="${base + 13}" text-anchor="middle" font-size="${a >= 100000 ? 9 : 10}" fill="#1f1530" font-weight="${sel ? 800 : 600}">${fmtInt(a)}</text>`;
  }
  for (const [x, yy, j] of pts) {
    const sel = ini + j === S.sel, stt = sta(dcs[j], meds[ini + j]), yl = yy - 20 < top - 18 ? yy + 8 : yy - 20;
    s += `<circle cx="${x}" cy="${yy}" r="${sel ? 5 : 4}" fill="#fff" stroke="${LINHA}" stroke-width="2.2"/>`;
    s += `<rect x="${x - 17}" y="${yl}" width="34" height="15" rx="7.5" fill="${COR_FUNDO[stt]}"/>`;
    s += `<text x="${x}" y="${yl + 11.2}" text-anchor="middle" font-size="11" font-weight="800" fill="${COR_FORTE[stt]}">${n1(dcs[j])}</text>`;
  }
  return `<svg class="chart" id="ch1" viewBox="0 0 ${W} ${H}" role="img" aria-label="Atividades e Dependência ${porUnid()}">${hachDef('hachV')}${s}${eixoX(ini, k, g, H)}${toques(ini, k, g, H)}</svg>`;
}
// Dependência por período: barras na cor da situação, linha tracejada da mediana (uma por coluna)
export function chartDC(ini, k, meds) {
  const H = 228, top = 22, aH = 170, base = top + aH, g = geo(k);
  const dcs = Array.from({ length: k }, (_, j) => dcDe(valor(P[ini + j]))), mj = Array.from({ length: k }, (_, j) => meds[ini + j]);
  const { hi, st } = escalaDC(dcs.concat(mj));
  const y = v => base - Math.max(0, Math.min(hi, v)) / hi * aH;
  let s = colunas(ini, k, g, H);
  for (let v = st; v <= hi + 1e-9; v += st) s += `<line x1="0" x2="${PW}" y1="${y(v)}" y2="${y(v)}" stroke="#f0ebf5"/><text x="${W}" y="${y(v) + 3.5}" text-anchor="end" font-size="9.5" fill="#9a90a8" font-weight="500">${pct0(v)}</text>`;
  s += `<line x1="0" x2="${PW}" y1="${base}" y2="${base}" stroke="#e6e0ee"/>`;
  for (let j = 0; j < k; j++) {
    const p = P[ini + j], x = g.cx(j), sel = ini + j === S.sel, v = dcs[j];
    if (v == null) continue;
    const bx = `x="${x - g.bw / 2}" y="${y(v)}" width="${g.bw}" height="${Math.max(0, base - y(v))}" rx="5"`;
    s += `<g class="bar" style="animation-delay:${j * 35}ms"><rect ${bx} fill="${COR[sta(v, mj[j])]}" opacity="${sel ? 1 : .9}"/>${p.completo ? '' : `<rect ${bx} fill="url(#hachN)"/>`}</g>`;
  }
  // mediana: um trecho por coluna
  for (let j = 0; j < k; j++) if (mj[j] != null) s += `<line x1="${g.cx(j) - g.cw / 2 + 3}" x2="${g.cx(j) + g.cw / 2 - 3}" y1="${y(mj[j])}" y2="${y(mj[j])}" stroke="#1f1530" stroke-width="1.2" stroke-dasharray="4 3" opacity=".6"/>`;
  for (let j = 0; j < k; j++) {
    const v = dcs[j]; if (v == null) continue;
    const sel = ini + j === S.sel;
    s += `<text x="${g.cx(j)}" y="${y(v) - 6}" text-anchor="middle" font-size="11.5" font-weight="${sel ? 800 : 650}" fill="#1f1530" ${halo}>${n1(v)}</text>`;
  }
  return `<svg class="chart" id="ch2" viewBox="0 0 ${W} ${H}" role="img" aria-label="Dependência ${porUnid()}">${hachDef('hachN')}${s}${eixoX(ini, k, g, H)}${toques(ini, k, g, H)}</svg>`;
}
