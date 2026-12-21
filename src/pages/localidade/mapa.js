// Mapa (Leaflet): desenho imperativo, igual ao original (app.js linhas 870-1000).
// O mapa é criado uma vez e fica guardado em mapEl; o componente Mapa o encaixa no lugar do #mapSlot a cada desenho.
import { S, D, P, DIM, posicionar, agg, valor, dcDe, sta, medianaEm, paiDe, nomeDe, rotulo, comEsc, varDCc, mesmo, COR_ST, STXT, TIPO_NOME } from '../../domain/estado.js';
import { manter } from '../../domain/render.js';
import { esc, fmtInt, pct } from '../../utils/formatacao.js';
import { corDe } from './cores.js';

export let MAP = null, MAPL = null, MAPMK = new Map();
export const mapEl = document.createElement('div'); mapEl.id = 'mapa'; mapEl.className = 'mapa';
// mapa próprio: mar roxinho, estados brancos com divisa roxa, países vizinhos em lilás bem claro.
// Funciona sem internet; com internet, os nomes das cidades (Esri) aparecem por cima.
export const MAR = '#cbb6e4', TERRA = '#ffffff', VIZINHO = '#efe9f6', DIVISA_COR = '#c4ade0';
export let MAPUF = null;
export function iniciarMapa() {
  if (MAP || typeof L === 'undefined') return;
  MAP = L.map(mapEl, { center: [-15.5, -50], zoom: 4, minZoom: 3, maxZoom: 12, zoomControl: true, attributionControl: true, preferCanvas: false, zoomSnap: .25 });
  MAP.attributionControl.setPrefix('<a href="https://leafletjs.com" target="_blank" rel="noopener">Leaflet</a>');
  mapEl.style.background = MAR;
  MAP.createPane('base').style.zIndex = 200;
  MAP.createPane('nomes').style.zIndex = 250;
  MAP.getPane('nomes').style.pointerEvents = 'none';
  const B = window.MAPA_BASE;
  if (B) {
    L.geoJSON(B.viz, { pane: 'base', interactive: false, style: { color: '#cdbfe0', weight: .8, fillColor: VIZINHO, fillOpacity: 1 } }).addTo(MAP);
    MAPUF = L.geoJSON(B.ufs, { pane: 'base', interactive: false, style: () => ({ color: DIVISA_COR, weight: .6, opacity: 1, fillColor: TERRA, fillOpacity: 1 }) }).addTo(MAP);
    MAP.attributionControl.addAttribution('Contornos: IBGE');
  }
  L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Reference/MapServer/tile/{z}/{y}/{x}', { maxZoom: 16, pane: 'nomes', attribution: 'Nomes © Esri' }).addTo(MAP);
  MAPL = L.layerGroup().addTo(MAP);
  MAP.on('tileerror', () => { const a = document.getElementById('mapaNet'); if (a) a.hidden = false; });
  if (typeof ResizeObserver !== 'undefined') { let t = null; new ResizeObserver(() => { clearTimeout(t); t = setTimeout(() => MAP && MAP.invalidateSize(), 120); }).observe(mapEl); }
  // trava do celular: arrastar no mapa rola a página; segurar meio segundo ativa o mapa (borda roxa); tocar fora desativa
  if (TOQUE) {
    let tm = null, x0 = 0, y0 = 0, engole = false;
    const cancela = () => { if (tm) { clearTimeout(tm); tm = null; someAviso(1200); } };
    const limpaSelecao = () => { try { const sel = window.getSelection && getSelection(); if (sel && sel.rangeCount) sel.removeAllRanges(); } catch (e) {} };
    // segurar o dedo não pode selecionar texto (nomes, rodapé do mapa)
    document.addEventListener('selectstart', ev => { if (ev.target && ev.target.closest && ev.target.closest('.mapwrap')) ev.preventDefault(); });
    mapEl.addEventListener('touchstart', ev => {
      if (MAPON) return;
      if (ev.touches.length > 1) { cancela(); avisoMapa('Segure 1 dedo para ativar o mapa', 'lar'); return; }
      x0 = ev.touches[0].clientX; y0 = ev.touches[0].clientY; cancela();
      avisoMapa('Segure para ativar o mapa', 'lar', true);   // aparece já no toque: a pessoa aprende sozinha como ativar
      tm = setTimeout(() => {
        tm = null; engole = true; setTimeout(() => { engole = false; }, 1500);
        travaMapa(true); limpaSelecao();
        try { navigator.vibrate && navigator.vibrate(15); } catch (e) {}
        avisoMapa('Mapa ativo · toque fora para sair', 'ver');
      }, 500);
    }, { passive: true });
    mapEl.addEventListener('touchmove', ev => { if (tm && Math.hypot(ev.touches[0].clientX - x0, ev.touches[0].clientY - y0) > 10) cancela(); }, { passive: true });
    mapEl.addEventListener('touchend', cancela, { passive: true });
    mapEl.addEventListener('touchcancel', cancela, { passive: true });
    mapEl.addEventListener('contextmenu', ev => ev.preventDefault());
    // o toque que ativou o mapa não vale como clique (não filtra o círculo que estava embaixo do dedo)
    mapEl.addEventListener('click', ev => { if (engole) { engole = false; ev.stopPropagation(); ev.preventDefault(); } }, true);
    document.addEventListener('pointerdown', ev => { if (MAPON && !(ev.target.closest && ev.target.closest('.mapwrap'))) travaMapa(false); }, true);
  }
  travaMapa(false);
}
export let MAPON = false;
export const TOQUE = (window.matchMedia && matchMedia('(pointer: coarse)').matches) || navigator.maxTouchPoints > 0;
export function travaMapa(on) {
  MAPON = !!on;
  if (!MAP) return;
  const livre = !TOQUE || MAPON;
  for (const h of [MAP.dragging, MAP.touchZoom]) livre ? h.enable() : h.disable();
  const w = mapEl.closest('.mapwrap');
  if (w) { w.classList.toggle('ativo', TOQUE && MAPON); w.classList.toggle('travado', TOQUE && !MAPON); }
}
// cápsula de aviso no alto do mapa: laranja = como ativar; verde = ativado
export function avisoMapa(txt, cor, fica) {
  const w = mapEl.closest('.mapwrap'); if (!w) return;
  let a = w.querySelector('.maviso');
  if (!a) { a = document.createElement('div'); a.setAttribute('role', 'status'); w.appendChild(a); }
  a.className = 'maviso ' + (cor || 'lar'); a.textContent = txt; void a.offsetWidth; a.classList.add('mostra');
  clearTimeout(a._t); if (!fica) a._t = setTimeout(() => a.classList.add('some'), 1600);
}
export function someAviso(ms) {
  const a = document.querySelector('.mapwrap .maviso.lar.mostra'); if (!a) return;
  clearTimeout(a._t); a._t = setTimeout(() => a.classList.add('some'), ms);
}
// cor da borda: a própria cor da bolinha, mais escura
export const escurecer = (hex, f = .38) => { const n = parseInt(hex.slice(1), 16), c = x => Math.round(x * (1 - f)); return '#' + [n >> 16 & 255, n >> 8 & 255, n & 255].map(c).map(x => x.toString(16).padStart(2, '0')).join(''); };
export function popupDe(e, cur) {
  const v = comEsc(e, () => valor(cur)), dc = dcDe(v);
  const st = sta(dc, medianaEm(P, S.sel, e)), pai = paiDe(e);
  // variação da Dependência contra o período anterior, na cor da situação (verde, laranja ou rosa)
  const ip = P.indexOf(cur), ant = ip > 0 ? P[ip - 1] : null;
  let pv = '';
  if (ant) { const dca = comEsc(e, () => dcDe(valor(ant))); if (dc != null && dca != null) pv = `<span class="pv ${st}" title="Variação contra ${esc(rotulo(ant))}">${varDCc(dc, dca)} p.p.</span>`; }
  return `<div class="pop"><small>${TIPO_NOME[e.t]}${pai ? ' · ' + esc(pai) : ''}</small><b>${esc(nomeDe(e))}</b>
    <div class="pl"><span class="pill ${st}">${pct(dc)}</span><span>${STXT[st]}</span></div>
    <div class="pn">${fmtInt(v.a)} atividades · ${fmtInt(v.c)} com chamada</div><div class="pd"><span>${esc(rotulo(cur))}</span>${pv}</div></div>`;
}
// seleção = filtro: só aparece o que foi escolhido (regional/estado → seus clusters/cidades; cluster/cidade → só ele)
export function noFiltro(x, modo, tf) {
  const f = S.mapSel; if (!f) return true;
  if (f.t === modo) return x.d.pai === f.k;
  if (f.t === tf) return x.k === f.k;
  return true;
}
export function desenharMapa() {
  if (!MAP) return;
  posicionar();
  const cur = P[S.sel], g = agg(cur), modo = S.mapModo, tf = modo === 'R' ? 'C' : 'M', cor = corDe(modo);
  MAPL.clearLayers(); MAPMK = new Map();
  const todos = Object.keys(g[tf]).map(k => ({ k, d: DIM[tf][k], v: g[tf][k] })).filter(x => x.d && x.d.lat != null && x.d.lon != null && x.v.a > 0);
  // o que o mapa mostra: Atividades, Com chamada ou Dependência = tamanho do círculo (cor da regional/estado);
  // Var. dependência = cor da situação (normal, atenção, crítico) em todos, tamanho pelas atividades
  const met = S.mapMet, prev = P[S.sel - 1];
  const tam = x => met === 'COM' ? x.v.c : met === 'DC' ? (dcDe(x.v) || 0) : x.v.a;
  const mx = Math.max(met === 'DC' ? .0001 : 1, ...todos.map(tam));     // o tamanho continua comparável com o Brasil inteiro
  const itens = todos.filter(x => noFiltro(x, modo, tf)).sort((a, b) => tam(b) - tam(a) || b.v.a - a.v.a);
  for (const x of itens) {
    const e = { t: tf, k: x.k }, dc = dcDe(x.v);
    const st = met === 'VAR' ? sta(dc, medianaEm(P, S.sel, e)) : null;
    const c = st ? COR_ST[st] : cor(x.d.pai);
    const r = (modo === 'R' ? 3.5 : 2.2) + (modo === 'R' ? 10 : 7.5) * Math.sqrt(tam(x) / mx);
    const m = L.circleMarker([x.d.lat, x.d.lon], { radius: r, color: escurecer(c), weight: .8, opacity: 1, fillColor: c, fillOpacity: st ? .85 : .78 });
    m.options.situacao = st;
    m.bindPopup(() => popupDe(e, P[S.sel]), { closeButton: true, autoPan: true });
    // tocar no círculo também filtra (mapa e lista); tocar de novo no que já está filtrado volta para o grupo
    m.on('click', () => {
      if (mesmo(S.mapSel, e)) return;
      setTimeout(() => { if (MAP) MAP.closePopup(); S.mapSel = e; S.mapFit = true; manter(() => {}); }, 0);
    });
    const dica = met === 'ATIV' ? `${fmtInt(x.v.a)} atividades` : met === 'COM' ? `${fmtInt(x.v.c)} com chamada` : met === 'DC' ? pct(dc)
      : `${pct(dc)} · ${STXT[st]}${prev ? ' · ' + varDCc(dc, dcDe(valor(prev, e))) + ' p.p.' : ''}`;
    m.bindTooltip(`${esc(x.d.nome)} · ${dica}`, { direction: 'top', offset: [0, -r] });
    m.addTo(MAPL); MAPMK.set(x.k, m);
  }
  // estado escolhido (ou o estado da cidade escolhida): contorno em destaque
  if (MAPUF) MAPUF.setStyle(f => { const on = S.mapSel && ((S.mapSel.t === 'U' && f.properties.uf === S.mapSel.k) || (S.mapSel.t === 'M' && DIM.M[S.mapSel.k] && DIM.M[S.mapSel.k].pai === f.properties.uf)); return { color: on ? '#a27cc9' : DIVISA_COR, weight: on ? 1.2 : .6, opacity: 1, fillColor: on ? '#f8f4fc' : TERRA, fillOpacity: 1 }; });
  if (S.mapFit) {
    S.mapFit = false;
    const pts = itens.map(x => [x.d.lat, x.d.lon]);
    if (pts.length === 1) { MAP.setView(pts[0], 9); const m = MAPMK.get(itens[0].k); if (m) setTimeout(() => m.openPopup(), 200); }
    else if (pts.length) MAP.fitBounds(pts, { padding: [24, 24], maxZoom: S.mapSel ? 9 : 6 });
  }
}

// sair da página do mapa desliga a trava do toque (era `MAPON = false` dentro de irPara)
export function desligaMapa() { MAPON = false; }
