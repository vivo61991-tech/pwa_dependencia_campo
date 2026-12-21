// Geometria e escalas dos gráficos. app.js linhas 482-538, sem alteração de lógica.
import { esc, fmtInt, n1, WD, MES, ddmm, wdDe } from '../utils/formatacao.js';
import { JANELA } from '../utils/regras.js';
import { S, P, rotulo } from '../domain/estado.js';
// ---------------- gráficos (mesmo desenho da Repaginação) ----------------
export const W = 338, PW = 310;
export const LINHA = '#FF9901', LINHA_TXT = '#c46f00';
export function curva(p) {
  if (p.length < 2) return '';
  const n = p.length, d = [], m = [];
  for (let i = 0; i < n - 1; i++) d.push((p[i + 1][1] - p[i][1]) / (p[i + 1][0] - p[i][0]));
  m[0] = d[0]; m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2;
  for (let i = 0; i < n - 1; i++) {
    if (d[i] === 0) { m[i] = 0; m[i + 1] = 0; continue; }
    const a = m[i] / d[i], b = m[i + 1] / d[i], h = a * a + b * b;
    if (h > 9) { const t = 3 / Math.sqrt(h); m[i] = t * a * d[i]; m[i + 1] = t * b * d[i]; }
  }
  let c = `M${p[0][0]},${p[0][1]}`;
  for (let i = 0; i < n - 1; i++) {
    const dx = (p[i + 1][0] - p[i][0]) / 3;
    c += ` C${p[i][0] + dx},${p[i][1] + m[i] * dx} ${p[i + 1][0] - dx},${p[i + 1][1] - m[i + 1] * dx} ${p[i + 1][0]},${p[i + 1][1]}`;
  }
  return c;
}
export function geo(k) { const cw = PW / JANELA, larg = cw * k, x0 = (PW - larg) / 2; return { cw, bw: Math.min(30, cw * .52), cx: j => x0 + j * cw + cw / 2 }; }
export function eixoX(ini, k, g, H) {
  let s = '';
  for (let j = 0; j < k; j++) {
    const p = P[ini + j], x = g.cx(j), sel = ini + j === S.sel, ast = p.completo ? '' : '*';
    let a, b, dom = false;
    if (p.tipo === 'DIA') { const wd = wdDe(p.inicio); a = S.wd >= 0 ? ddmm(p.inicio) : String(+p.inicio.slice(8, 10)); b = S.wd >= 0 ? WD[wd].toUpperCase() : WD[wd].toUpperCase(); dom = wd === 0; }
    else if (p.tipo === 'SEMANA') { a = ddmm(p.inicio) + ast; b = 'a ' + ddmm(p.fim); }
    else { a = MES[+p.inicio.slice(5, 7) - 1] + ast; b = p.inicio.slice(0, 4); }
    s += `<text x="${x}" y="${H - 16}" text-anchor="middle" font-size="${a.length > 4 ? 10.5 : 12}" font-weight="${sel ? 800 : 650}" fill="${sel ? '#642A90' : '#1f1530'}">${a}</text>`;
    s += `<text x="${x}" y="${H - 4}" text-anchor="middle" font-size="9" fill="${dom ? '#c41a60' : '#9a90a8'}" font-weight="600" letter-spacing=".3">${b}</text>`;
  }
  return s;
}
export function colunas(ini, k, g, H) {
  let s = '';
  for (let j = 0; j < k; j++) if (ini + j === S.sel) s += `<rect x="${g.cx(j) - g.cw / 2 + 2}" y="1" width="${g.cw - 4}" height="${H - 2}" rx="10" fill="#f6f1fa" stroke="#d5bfe7"/>`;
  return s;
}
export function toques(ini, k, g, H) {
  let s = '';
  for (let j = 0; j < k; j++) s += `<rect class="col" data-i="${ini + j}" x="${g.cx(j) - g.cw / 2}" y="0" width="${g.cw}" height="${H}" fill="transparent"><title>${esc(rotulo(P[ini + j]))}</title></rect>`;
  return s;
}
export const halo = 'stroke="#fff" stroke-width="3" paint-order="stroke" stroke-linejoin="round"';
export const hachDef = id => `<defs><pattern id="${id}" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="2.6" height="6" fill="#fff" opacity=".6"/></pattern></defs>`;
export function passo(max, alvo) { const bruto = max / alvo, p = Math.pow(10, Math.floor(Math.log10(bruto))), n = bruto / p; return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * p; }
// escala da Dependência (0% até um pouco acima do maior valor), comum aos dois gráficos
export function escalaDC(vals) {
  const v = vals.filter(x => x != null), mx = v.length ? Math.max(...v) : .1;
  const st = passo(Math.max(mx, .01) * 1.15, 4);
  return { hi: Math.max(st, Math.ceil(mx * 1.15 / st) * st), st };
}
export const pct0 = v => (Math.round(v * 1000) / 10).toLocaleString('pt-BR') + '%';

// Atividades (embaixo: com chamada; em cima: sem chamada) + linha da Dependência (eixo % à direita)
