// Estado, agregações, filtros (rede/tipo de OS/produto), medianas, períodos e rótulos.
// Conteúdo de app.js linhas 214-449, sem alteração de lógica (só 'export' nas declarações).
import { esc, fmtInt, pct, n1, pp, MES, WD, WDP, ymd, diasNoMes, wdDe, fmtData, ontem, ddmm, fmtDT, nomeReg, MESES_NOME, MESL, WDL } from '../utils/formatacao.js';
import { IC } from '../utils/icones.js';
import { JANELA, ATENCAO, SEM_REGIONAL, OBRIG, FORMATO } from '../utils/regras.js';
import { APP_VERSION } from '../versao.js';
// ---------------- Estado ----------------
export let D = null;              // dados em uso (última versão válida)
export let info = null;           // { origem: 'publicado' | 'cópia', quando }
export let prob = null;           // { tipo: 'bad' | 'warn', titulo, itens[] } — problema com o data.txt publicado
export const S = {
  pg: 'painel',                                  // painel | mapa | pesq
  per: 'DIA', wd: -1, sel: null, fim: null, alvo: null, menu: false,   // período: o MESMO nas 3 páginas
  esc: null,                                     // filtro do painel: { t: 'R' | 'C', k }
  rede: 'T',                                     // rede do cartão principal do painel: T = Vivo 1 + 2 · V1 · V2
  tipo: '', prod: '',                            // tipo de OS (I/A/R) e produto (P1/P2/P4 = grupo · C1..C7 = combinação)
  grp: 'P', grpAb: 0,                            // cartão "Dependência por grupo": aba (R/T/P) e produto aberto (1/2/4; 0 = todos retraídos, padrão)
  abertas: new Set(), info: new Set(), evN: 60, ord: 'ATIV', dir: -1, todos: false, faixa: false,
  mapModo: 'R', mapSel: null, mapFit: true, mapMet: 'ATIV', ordPg: {},      // localidade: R = regionais/clusters · U = estados/cidades
  pqTipo: 'R', pqTexto: '', pq: null, pqAberta: false, pqCaixa: false,   // pesquisa
};
export let P = [];
export let ESC = null;            // recorte usado pelos cartões/gráficos que estão sendo desenhados

// ---------------- somas por recorte ----------------
// t: R regional · C cluster · U estado · M cidade · E escritório · A AT
export const SEP = '\u0001';
export const TIPO_NOME = { R: 'Regional', C: 'Cluster', U: 'Estado', M: 'Cidade', E: 'Escritório', A: 'AT' };
export let AG = new Map(), SEMANAS = null, DIM = null;
// ---------------- rede (a base ainda não tem a coluna; regra tirada dos campos de localidade) ----------------
// Vivo 1 = estado SP com AT ou escritório preenchido (um dos dois basta) · todo o resto = Vivo 2
export const REDE_NOME = { T: 'Vivo 1 + 2', V1: 'Vivo 1', V2: 'Vivo 2' };
export const redeDe = L => (L[4] || '').toUpperCase() === 'SP' && (L[1] || L[7] || L[8]) ? 'V1' : 'V2';
export let REDES = [];            // rede de cada local (mesma ordem de D.locs)
// ---------------- tipo de OS e produto (coluna TIPOS_OS + tabela tipos-os.js) ----------------
// tipo: I = Instalação · A = Alteração · R = Reparo. Produto em bits: 1 = Banda · 2 = Voz (linha) · 4 = TV
export const TIPO_OS_NOME = { I: 'Instalação', A: 'Alteração', R: 'Reparo' };
export const GRUPO_TIPO = { 'INSTALAÇÃO': 'I', 'ALTERAÇÃO': 'A', 'REPARO': 'R' };
export const PROD_BITS = { 'BANDA': 1, 'LINHA': 2, 'TV': 4, 'BANDA + LINHA': 3, 'BANDA + TV': 5, 'TV + LINHA': 6, 'TRIPLE PLAY': 7 };
export const PROD_PAI = { 1: 'Banda', 2: 'Voz', 4: 'TV' };
export const PROD_NOME = { 1: 'Só Banda', 2: 'Só Voz', 4: 'Só TV', 3: 'Banda + Voz', 5: 'Banda + TV', 6: 'Voz + TV', 7: 'Triple Play' };
export const PROD_FILHOS = { 1: [1, 3, 5, 7], 2: [2, 3, 6, 7], 4: [4, 5, 6, 7] };
// acrônimo -> { t, m }. Fora da tabela: tipo pelo prefixo e nenhum produto (entra só no total)
export function catDe(acr) {
  const x = (window.TIPOS_OS || {})[acr];
  if (x) return { t: GRUPO_TIPO[x[0]] || '', m: PROD_BITS[x[1]] || 0 };
  const pf = String(acr).slice(0, 3);
  return { t: pf === 'IN_' ? 'I' : pf === 'AL_' || pf === 'UP_' || pf === 'DO_' ? 'A' : pf === 'TT_' || pf === 'BD_' ? 'R' : '', m: 0 };
}
// produto escolhido -> quais combinações (0..7) entram. P = grupo de cima (todas que têm o produto) · C = uma combinação
export function prodOk(pr) {
  const ok = new Array(8).fill(false); if (!pr) return ok.fill(true);
  const n = +pr.slice(1);
  if (pr[0] === 'P') for (let m = 1; m < 8; m++) ok[m] = (m & n) !== 0; else ok[n] = true;
  return ok;
}
export const prodNome = pr => !pr ? '' : pr[0] === 'P' ? PROD_PAI[+pr.slice(1)] : PROD_NOME[+pr.slice(1)];
export let ACAT = [];             // categoria de cada acrônimo do arquivo
// combinações que existem na base para cada tipo de OS ('' = todos): TEM[t][m] = true
// (ex.: no Reparo só existem Banda, Voz e TV sozinhos; as combinações ficam apagadas na lista)
export let TEM = null;
export function montarTem() {
  TEM = { '': new Array(8).fill(false), I: new Array(8).fill(false), A: new Array(8).fill(false), R: new Array(8).fill(false) };
  ACAT.forEach(c => { TEM[''][c.m] = true; if (TEM[c.t]) TEM[c.t][c.m] = true; });
}
// a escolha de produto tem atividade no tipo t?
export const prodTem = (t, pr) => { if (!pr || !TEM) return true; const ok = prodOk(pr); return TEM[t || ''].some((v, m) => v && m && ok[m]); };
export const FIL0 = { r: 'T', t: '', p: '' };
export let FIL = FIL0;            // filtro (rede, tipo de OS, produto) que vale para o app inteiro (montado a cada render)
export const filDoEstado = () => ({ r: S.rede, t: D && D.tipos ? S.tipo : '', p: D && D.tipos ? S.prod : '' });
// atividades e com chamada da linha i do arquivo dentro do filtro f (null = fora do filtro)
export function linhaNoFiltro(i, f, T, ok) {
  if (f.r !== 'T' && REDES[D.rl[i]] !== f.r) return null;
  if (!T) return [D.ra[i], D.rc[i]];
  let a = 0, c = 0;
  for (let k = T.rt[i]; k < T.rt[i + 1]; k++) { const ct = ACAT[T.ek[k]]; if ((f.t && ct.t !== f.t) || !ok[ct.m]) continue; a += T.ea[k]; c += T.ec[k]; }
  return a ? [a, c] : null;
}
export const semFiltro = f => f.r === 'T' && !f.t && !f.p;
export function setD(d) { D = d; SEMANAS = null; AG = new Map(); REDES = D.locs.map(redeDe); ACAT = D.tipos ? D.tipos.acrs.map(catDe) : []; montarTem(); DIM = montarDim(); }
export function agg(p, f = FIL) {
  const r = f.r, T = D.tipos && (f.t || f.p) ? D.tipos : null, ok = T ? prodOk(f.p) : null;
  const id = p.tipo + p.inicio + '|' + r + '|' + (T ? f.t + '|' + f.p : ''); let g = AG.get(id); if (g) return g;
  g = { R: {}, C: {}, U: {}, M: {}, E: {}, A: {}, T: { a: 0, c: 0 } };
  const soma = (o, k, a, c, comSub) => { let x = o[k]; if (!x) { x = o[k] = comSub ? { a: 0, c: 0, sub: {} } : { a: 0, c: 0 }; } x.a += a; x.c += c; return x; };
  for (const [s, e] of (p.rg || [p.r])) for (let i = s; i < e; i++) {
    const ac = linhaNoFiltro(i, f, T, ok); if (!ac) continue;
    const a = ac[0], c = ac[1];
    const L = D.locs[D.rl[i]];
    g.T.a += a; g.T.c += c;
    const reg = L[2] || SEM_REGIONAL, cl = L[3] || SEM_REGIONAL, uf = L[4] || SEM_REGIONAL, cid = L[6] || SEM_REGIONAL;
    soma(g.R, reg, a, c, true).sub[cl] = soma(g.C, reg + SEP + cl, a, c);
    soma(g.U, uf, a, c, true).sub[cid] = soma(g.M, uf + SEP + cid, a, c);
    if (L[1]) soma(g.A, L[0] + SEP + L[1], a, c);
    const ek = L[7] || L[8]; if (ek) soma(g.E, ek, a, c);
  }
  AG.set(id, g); return g;
}
export const zero = { a: 0, c: 0 };
export function valor(p, e = ESC, f = FIL) {
  if (!semFiltro(f)) { const g = agg(p, f); return e ? (g[e.t][e.k] || zero) : g.T; }
  if (!e) return p;
  return agg(p)[e.t][e.k] || zero;
}
export const NOME_UF = { RO: 'Rondônia', AC: 'Acre', AM: 'Amazonas', RR: 'Roraima', PA: 'Pará', AP: 'Amapá', TO: 'Tocantins', MA: 'Maranhão', PI: 'Piauí', CE: 'Ceará', RN: 'Rio Grande do Norte', PB: 'Paraíba', PE: 'Pernambuco', AL: 'Alagoas', SE: 'Sergipe', BA: 'Bahia', MG: 'Minas Gerais', ES: 'Espírito Santo', RJ: 'Rio de Janeiro', SP: 'São Paulo', PR: 'Paraná', SC: 'Santa Catarina', RS: 'Rio Grande do Sul', MS: 'Mato Grosso do Sul', MT: 'Mato Grosso', GO: 'Goiás', DF: 'Distrito Federal' };
// ---------------- posição no mapa: conferida antes de usar ----------------
// Caixa (lat mín, lat máx, lon mín, lon máx) de cada UF, com folga: uma cidade fora da caixa do seu estado
// não tem a posição usada no mapa.
export const CAIXA_UF = { AC: [-11.15, -7.1, -74, -66.6], AL: [-10.5, -8.8, -38.25, -35.15], AP: [-1.25, 4.45, -54.9, -49.85], AM: [-9.85, 2.25, -73.8, -56.1], BA: [-18.35, -8.5, -46.65, -37.3], CE: [-7.9, -2.75, -41.45, -37.25], DF: [-16.05, -15.5, -48.3, -47.3], ES: [-21.3, -17.9, -41.9, -39.65], GO: [-19.5, -12.4, -53.25, -45.9], MA: [-10.3, -1, -48.8, -41.8], MT: [-18.05, -7.35, -61.65, -50.2], MS: [-24.1, -17.15, -58.2, -50.9], MG: [-22.95, -14.2, -51.05, -39.85], PA: [-9.85, 2.6, -58.9, -46.05], PB: [-8.3, -6, -38.8, -34.8], PR: [-26.75, -22.5, -54.65, -48], PE: [-9.5, -7.25, -41.4, -34.8], PI: [-10.95, -2.7, -45.95, -40.35], RJ: [-23.4, -20.75, -44.9, -40.95], RN: [-6.99, -4.8, -38.6, -34.95], RS: [-33.75, -27.05, -57.65, -49.7], RO: [-13.7, -7.95, -66.85, -59.75], RR: [-1.6, 5.3, -64.85, -58.85], SC: [-29.4, -25.95, -53.85, -48.3], SP: [-25.35, -19.75, -53.15, -44.15], SE: [-11.6, -9.5, -38.25, -36.4], TO: [-13.5, -5.15, -50.75, -45.7] };
export const naUF = (uf, lat, lon) => { const b = CAIXA_UF[uf]; return !!b && lat != null && lon != null && lat >= b[0] - .35 && lat <= b[1] + .35 && lon >= b[2] - .35 && lon <= b[3] + .35; };
export const normMun = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/['’`´]/g, '').replace(/[-\s]+/g, ' ').trim();
export const distKm = (a, b, c, d) => { const R = 6371, t = Math.PI / 180, x = Math.sin((c - a) * t / 2) ** 2 + Math.cos(a * t) * Math.cos(c * t) * Math.sin((d - b) * t / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(x)); };
// nomes, "pai" e coordenadas de cada recorte (tirados dos locais do arquivo)
export function montarDim() {
  const X = { R: {}, C: {}, U: {}, M: {}, E: {}, A: {} };
  const geo = { corrigidas: [], semPosicao: [], clustersCorrigidos: [] };
  const pega = (o, k, f) => o[k] || (o[k] = f());
  const media = (o, lat, lon) => { if (lat != null && lon != null) { o.sLat += lat; o.sLon += lon; o.n++; } };
  for (const L of D.locs) {
    const reg = L[2] || SEM_REGIONAL, cl = L[3] || SEM_REGIONAL, uf = L[4] || SEM_REGIONAL, cid = L[6] || SEM_REGIONAL;
    pega(X.R, reg, () => ({ nome: reg === SEM_REGIONAL ? reg : nomeReg(reg), sigla: L[16] }));
    const c = pega(X.C, reg + SEP + cl, () => ({ nome: cl, pai: reg, paiNome: nomeReg(reg), lat: L[10], lon: L[11], sLat: 0, sLon: 0, n: 0 }));
    if (c.lat == null && L[10] != null) { c.lat = L[10]; c.lon = L[11]; }
    pega(X.U, uf, () => ({ nome: uf === SEM_REGIONAL ? uf : (NOME_UF[uf] || L[5] || uf), sigla: uf, lat: L[12], lon: L[13] }));
    const m = pega(X.M, uf + SEP + cid, () => ({ nome: cid, pai: uf, paiNome: uf, latArq: L[14], lonArq: L[15] }));
    if (m.latArq == null && L[14] != null) { m.latArq = L[14]; m.lonArq = L[15]; }
    (c.cids || (c.cids = new Set())).add(uf + SEP + cid);
    if (L[1]) pega(X.A, L[0] + SEP + L[1], () => ({ nome: L[9] ? `${L[1]} · ${L[9]}` : L[1], cod: L[1], paiNome: [cid !== SEM_REGIONAL ? cid : '', L[8] ? 'Escritório ' + L[8] : ''].filter(Boolean).join(' · '), lat: L[14], lon: L[15] }));
    const ek = L[7] || L[8];
    if (ek) pega(X.E, ek, () => ({ nome: L[8] || ek, cod: L[7], paiNome: [cid !== SEM_REGIONAL ? cid : '', uf !== SEM_REGIONAL ? uf : ''].filter(Boolean).join(' · ') }));
  }
  X.geo = geo;
  return X;
}
// posição no mapa (IBGE / arquivo / centro das cidades): só o mapa usa, então roda na primeira vez que ele desenha
// (depois de municipios.js carregar), e não a cada abertura do app. Mesma conta de antes.
const POSICIONADO = new WeakSet();
export function posicionar() {
  const X = DIM;
  if (!X || POSICIONADO.has(X)) return;
  POSICIONADO.add(X);
  const IBGE = window.MUNICIPIOS_IBGE || {};
  const geo = X.geo;
  // cidade: posição oficial (IBGE) quando o nome bate; senão a do arquivo, se cair dentro do próprio estado
  for (const [k, m] of Object.entries(X.M)) {
    if (m.pai === SEM_REGIONAL || m.nome === SEM_REGIONAL) continue;
    const of = (IBGE[m.pai] || {})[normMun(m.nome)];
    const arqOk = naUF(m.pai, m.latArq, m.lonArq);
    if (of) {
      m.lat = of[0]; m.lon = of[1]; m.origem = 'IBGE';
      if (m.latArq == null || !arqOk || distKm(m.latArq, m.lonArq, of[0], of[1]) > 30) geo.corrigidas.push({ k, uf: m.pai, nome: m.nome, latArq: m.latArq, lonArq: m.lonArq, lat: of[0], lon: of[1] });
    } else if (arqOk) { m.lat = m.latArq; m.lon = m.lonArq; m.origem = 'arquivo'; }
    else { m.lat = m.lon = null; geo.semPosicao.push({ k, uf: m.pai, nome: m.nome, latArq: m.latArq, lonArq: m.lonArq }); }
  }
  // cluster: posição do arquivo se cair num dos estados das suas cidades; senão, o centro das suas cidades
  for (const [k, c] of Object.entries(X.C)) {
    const cids = [...(c.cids || [])].map(x => X.M[x]).filter(Boolean);
    const ufs = new Set(cids.map(x => x.pai));
    const ok = c.lat != null && [...ufs].some(u => naUF(u, c.lat, c.lon));
    const comPos = cids.filter(x => x.lat != null);
    if (!ok) {
      const ant = [c.lat, c.lon];
      if (comPos.length) { c.lat = comPos.reduce((s, x) => s + x.lat, 0) / comPos.length; c.lon = comPos.reduce((s, x) => s + x.lon, 0) / comPos.length; }
      else { c.lat = c.lon = null; }
      if (c.nome !== SEM_REGIONAL) geo.clustersCorrigidos.push({ k, nome: c.nome, reg: c.paiNome, latArq: ant[0], lonArq: ant[1], lat: c.lat, lon: c.lon });
    }
    delete c.cids;
  }
}
export const nomeDe = e => (DIM[e.t][e.k] || {}).nome || e.k;
export const paiDe = e => { const d = DIM[e.t][e.k] || {}; return e.t === 'C' ? (d.paiNome ? 'Regional ' + d.paiNome : '') : e.t === 'M' ? (DIM.U[d.pai] || {}).nome || '' : d.paiNome || ''; };
export const escNome = e => !e ? '' : `${TIPO_NOME[e.t]} ${nomeDe(e)}`;
export const mesmo = (a, b) => !!a && !!b && a.t === b.t && a.k === b.k;

export const dcDe = v => v && v.a > 0 ? v.c / v.a : null;
export function mediana(arr) {
  const s = arr.filter(v => v != null).sort((a, b) => a - b);
  if (!s.length) return null;
  const h = s.length >> 1; return s.length % 2 ? s[h] : (s[h - 1] + s[h]) / 2;
}
// mediana dos DEMAIS períodos da série (o próprio período fica de fora)
export function medianas(serie, e) {
  const dcs = serie.map(p => dcDe(valor(p, e)));
  return dcs.map((_, i) => mediana(dcs.filter((v, j) => j !== i)));
}
export function medianaEm(serie, i, e) {
  const dcs = []; for (let j = 0; j < serie.length; j++) if (j !== i) dcs.push(dcDe(valor(serie[j], e)));
  return mediana(dcs);
}
export function sta(dc, med) {
  if (dc == null || med == null) return 'na';
  if (dc <= med + 1e-12) return 'ok';
  return dc <= med * (1 + ATENCAO) + 1e-12 ? 'warn' : 'bad';
}
export const STXT = { ok: 'Normal', warn: 'Em atenção', bad: 'Crítico', na: 'Sem dados' };
export const COR_ST = { ok: '#99CC33', warn: '#FF9901', bad: '#EC357D', na: '#b9b0c6' };
export const COR = { ok: '#99CC33', warn: '#FF9901', bad: '#EC357D', na: '#e6e0ee' };
export const COR_FORTE = { ok: '#3f6b00', warn: '#a34a00', bad: '#a3003f', na: '#5b5068' };
export const COR_FUNDO = { ok: '#eef7dc', warn: '#fff1dc', bad: '#fde6ef', na: '#f0ebf5' };
export const COM = '#642A90', SEM = '#cbb3e3';

// visão semanal: montada a partir dos dias do arquivo (semana de segunda a domingo)
export function semanas() {
  const m = new Map(), DIA = 864e5;
  for (const d of D.per) {
    if (d.tipo !== 'DIA') continue;
    const [y, mo, dd] = ymd(d.inicio), t = Date.UTC(y, mo - 1, dd), wd = new Date(t).getUTCDay();
    const seg = new Date(t - ((wd + 6) % 7) * DIA).toISOString().slice(0, 10);
    let w = m.get(seg);
    if (!w) { w = { tipo: 'SEMANA', inicio: seg, fim: new Date(Date.parse(seg + 'T00:00:00Z') + 6 * DIA).toISOString().slice(0, 10), dias: 0, diasPeriodo: 7, a: 0, c: 0, rg: [] }; m.set(seg, w); }
    w.dias++; w.a += d.a; w.c += d.c; w.rg.push(d.r);
  }
  const out = [...m.values()].sort((a, b) => a.inicio.localeCompare(b.inicio));
  out.forEach(w => { w.completo = w.dias === 7; });
  return out;
}
export function lista(t) { if (!D) return []; if (t === 'SEMANA') return SEMANAS || (SEMANAS = semanas()); return D.per.filter(p => p.tipo === t); }
export function periodos() {
  let s = lista(S.per);
  if (S.per === 'DIA' && S.wd >= 0) s = s.filter(p => wdDe(p.inicio) === S.wd);
  return s;
}
export const unid = () => S.per === 'DIA' ? 'dia' : S.per === 'SEMANA' ? 'semana' : 'mês';
export const demais = () => S.per === 'DIA' ? (S.wd >= 0 ? `das demais ${WDP[S.wd]}` : 'dos demais dias') : S.per === 'SEMANA' ? 'das demais semanas' : 'dos demais meses';
export const antTxt = () => S.per === 'DIA' ? (S.wd >= 0 ? 'o mesmo dia da semana anterior' : 'o dia anterior') : S.per === 'SEMANA' ? 'a semana anterior' : 'o mês anterior';
export const porUnid = () => S.wd >= 0 && S.per === 'DIA' ? `só ${WDP[S.wd]}` : `por ${unid()}`;
export const diaCurto = iso => `${WD[wdDe(iso)]}, ${+iso.slice(8, 10)}/${MES[+iso.slice(5, 7) - 1]}`;
export const rotulo = p => p.tipo === 'DIA' ? diaCurto(p.inicio) : p.tipo === 'SEMANA' ? `${ddmm(p.inicio)} a ${ddmm(p.fim)}` : `${MESES_NOME[+p.inicio.slice(5, 7) - 1]}/${p.inicio.slice(2, 4)}`;
export const rotuloCurto = p => p.tipo === 'DIA' ? `${+p.inicio.slice(8, 10)}/${MES[+p.inicio.slice(5, 7) - 1]}` : p.tipo === 'SEMANA' ? `${ddmm(p.inicio)} a ${ddmm(p.fim)}` : `${MES[+p.inicio.slice(5, 7) - 1]}/${p.inicio.slice(2, 4)}`;
export const vsRotulo = p => p.tipo === 'DIA' ? diaCurto(p.inicio) : p.tipo === 'SEMANA' ? 'semana anterior' : MESL[+p.inicio.slice(5, 7) - 1];
export function subRotulo(p) {
  if (p.tipo === 'SEMANA') return p.completo ? 'semana completa' : `parcial · ${p.dias} de 7 dias`;
  return p.completo ? 'mês completo' : `parcial · ${p.dias} de ${p.diasPeriodo} dias`;
}

// ---------------- variações ----------------
// Dependência: subir é ruim (vermelho), cair é bom (verde)
export const varDC = (a, b) => {
  if (a == null || b == null) return '<span class="neu">—</span>';
  const x = Math.round((a - b) * 1000);          // em décimos de p.p.: o que aparece na tela
  return x === 0 ? '<span class="neu">0,0 p.p.</span>' : `<span class="${x < 0 ? 'up' : 'dn'}">${x < 0 ? '▼ ' : '▲ '}${pp(a - b)}</span>`;
};
export const varDCc = (a, b) => varDC(a, b).replace(' p.p.', '').replace('▼ ', '▼').replace('▲ ', '▲');
// quantidades: 'neu' = sem cor (atividades), 'mau' = subir é ruim (com chamada), 'bom' = subir é bom (sem chamada)
export function varQ(a, b, ok, tipo) {
  if (!ok || !b) return '<span class="neu">—</span>';
  const x = (a - b) / b, sobe = x > 0;
  const cls = tipo === 'neu' ? 'neu' : (sobe === (tipo === 'bom')) ? 'up' : 'dn';
  return `<span class="${cls}">${x === 0 ? '' : sobe ? '▲' : '▼'} ${pct(Math.abs(x))}</span>`;
}


// setters para quem importa (uma importação ES não pode reatribuir a variável)
export const setInfo = v => { info = v; };
export const setProb = v => { prob = v; };
export const setP = v => { P = v; };
export const setESC = v => { ESC = v; };
export const setFIL = v => { FIL = v; };
// roda fn com o recorte ESC ligado (o original ligava e desligava ESC na mão, em volta de cada cartão)
export function comEsc(e, fn) { const ant = ESC; ESC = e; try { return fn(); } finally { ESC = ant; } }

// texto do filtro de rede/tipo/produto (app.js linha 740)
export const filtroTxt = f => [f.r !== 'T' ? REDE_NOME[f.r] : '', f.t ? TIPO_OS_NOME[f.t] : '', f.p ? prodNome(f.p) : ''].filter(Boolean).join(' · ');
