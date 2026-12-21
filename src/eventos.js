// Eventos do documento: o mesmo tratador por data-* do original (app.js linhas 1598-1689).
// Os elementos continuam com os mesmos data-atributos (data-act, data-i, data-t, ...); trocar cada um por um onClick do React
// é um passo posterior, listado em mudancas-claude.md. A caixa de pesquisa (digitar, Enter, Esc) já é React: CaixaPesquisa.jsx.
import { S, D, P, DIM, mesmo, escNome } from './domain/estado.js';
import { render, manter, reinicia } from './domain/render.js';
import { buscar } from './domain/carga.js';
import { irPara } from './domain/navegacao.js';
import { toast } from './toast.js';
import { abrirCal, abrirAnalise } from './popups/popups.js';
import { MAP, mapEl, desenharMapa } from './pages/localidade/mapa.js';

function focarBusca() { const i = document.getElementById('qBusca'); if (i) { i.focus(); const n = i.value.length; try { i.setSelectionRange(n, n); } catch (_) { } } }
export function ligarEventos() {
  document.addEventListener('click', e => {
    if (e.target.closest('.leaflet-container')) return;           // toques dentro do mapa ficam com o Leaflet
    if (e.target.closest('#calBg, #anBg, .prev-bg')) return;     // pop-ups cuidam dos próprios toques
    const b = e.target.closest('[data-per],[data-pg],[data-wd],[data-act],[data-i],[data-t],[data-exp],[data-ord],[data-mapmodo],[data-mapgrupo],[data-mapmet],[data-info],[data-evn],[data-an],[data-pqtipo],[data-pq],[data-rede],[data-tipo],[data-prod],[data-grp],[data-grpab],#bLimpar');
    if (!b) {
      if (S.menu) manter(() => { S.menu = false; });
      else if (S.pqAberta && !e.target.closest('#cPesq')) manter(() => { S.pqAberta = false; });
      return;
    }
    const d = b.dataset;
    if (b.id === 'bLimpar') {
      if (!b.disabled) { S.wd = -1; S.esc = null; S.rede = 'T'; S.tipo = ''; S.prod = ''; S.mapSel = null; S.mapFit = true; S.pq = null; S.pqTexto = ''; S.pqAberta = false; S.pqCaixa = false; reinicia(); render(true); scrollTo({ top: 0, behavior: 'smooth' }); toast('Filtros limpos: data mais recente e tudo selecionado.'); }
      return;
    }
    if (!D && d.act !== 'buscar') return;
    if (d.pg) { irPara(d.pg); return; }
    if (d.per) { if (S.per !== d.per) { S.per = d.per; S.wd = -1; reinicia(); render(true); } return; }
    if (d.wd != null) { const w = +d.wd; S.menu = false; if (w !== S.wd) { S.wd = w; reinicia(); render(true); } else manter(() => {}); return; }
    if (d.act === 'menu') { manter(() => { S.menu = S.menu === true ? false : true; }); return; }
    if (d.grp) { manter(() => { S.grp = d.grp; }); return; }
    if (d.grpab) { manter(() => { S.grpAb = S.grpAb === +d.grpab ? 0 : +d.grpab; }); return; }
    if (d.act === 'fmenu') { manter(() => { S.menu = S.menu === d.m ? false : d.m; }); return; }
    if (d.rede || d.tipo != null || d.prod != null) {
      const ch = d.rede ? 'rede' : d.tipo != null ? 'tipo' : 'prod', v = d.rede || (d.tipo != null ? d.tipo : d.prod);
      S.menu = false;
      if (S[ch] !== v) { S[ch] = v; manter(() => {}); } else manter(() => {});
      return;
    }
    if (S.menu) S.menu = false;   // qualquer outro toque fecha o menu
    if (d.i != null) { manter(() => { S.sel = +d.i; }); return; }
    if (d.exp != null) { manter(() => { if (S.abertas.has(d.exp)) S.abertas.delete(d.exp); else S.abertas.add(d.exp); }); return; }
    if (d.an) { if (d.an !== 'nada') abrirAnalise(d.an); return; }
    if (d.info) { manter(() => { S.info.has(d.info) ? S.info.delete(d.info) : S.info.add(d.info); }); return; }
    if (d.evn) { if (S.evN !== +d.evn) manter(() => { S.evN = +d.evn; }); return; }
    if (d.act === 'inv') { manter(() => { S.dir = -S.dir; }); return; }
    if (d.mapmet) { if (S.mapMet !== d.mapmet) manter(() => { S.mapMet = d.mapmet; S.ord = d.mapmet === 'VAR' ? 'DC' : d.mapmet; S.dir = -1; }); return; }
    if (d.ord) { manter(() => { if (S.ord === d.ord) S.dir = -S.dir; else { S.ord = d.ord; S.dir = -1; } }); return; }
    if (d.t) {
      const e2 = { t: d.t, k: d.k };
      if (S.pg === 'mapa') { if (MAP) MAP.closePopup(); S.mapSel = mesmo(S.mapSel, e2) ? null : e2; S.mapFit = true; manter(() => {}); if (S.mapSel) mapEl.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
      manter(() => { S.esc = mesmo(S.esc, e2) ? null : e2; });
      if (S.esc) toast(`Painel mostrando: ${escNome(S.esc)}`);
      return;
    }
    if (d.mapmodo) { if (S.mapModo !== d.mapmodo) manter(() => { S.mapModo = d.mapmodo; S.mapSel = null; S.mapFit = true; }); return; }
    if (d.mapgrupo != null) { const e2 = { t: S.mapModo, k: d.mapgrupo }; if (MAP) MAP.closePopup(); manter(() => { S.mapSel = mesmo(S.mapSel, e2) ? null : e2; S.mapFit = true; S.mapAnima = true; }); return; }
    if (d.pqtipo) { if (S.pqTipo !== d.pqtipo) { manter(() => { S.pqTipo = d.pqtipo; S.pqTexto = ''; S.pqAberta = true; S.pqCaixa = true; }); focarBusca(); } return; }
    if (d.pq != null) { S.pq = { t: S.pqTipo, k: d.pq }; S.pqTexto = DIM[S.pqTipo][d.pq].nome; S.pqAberta = false; S.pqCaixa = false; render(true); return; }
    if (d.act === 'pqabre') { manter(() => { S.pqCaixa = true; S.pqAberta = !!S.pqTexto && !S.pq; }); focarBusca(); return; }
    if (d.act === 'pqfecha') { manter(() => { S.pqCaixa = false; S.pqAberta = false; }); return; }
    if (d.act === 'cal') { abrirCal(); return; }
    if (d.act === 'prev' && S.sel > 0) { manter(() => { S.sel--; }); return; }
    if (d.act === 'next' && S.sel < P.length - 1) { manter(() => { S.sel++; }); return; }
    if (d.act === 'semesc') { manter(() => { S.esc = null; }); return; }
    if (d.act === 'pqtira') { manter(() => { S.pq = null; S.pqTexto = ''; S.pqAberta = false; S.pqCaixa = false; }); return; }
    if (d.act === 'pqfora') { manter(() => { S.pq = null; S.pqTexto = ''; S.pqAberta = true; S.pqCaixa = true; }); focarBusca(); return; }
    if (d.act === 'pqlimpa') { manter(() => { S.pqTexto = ''; S.pqAberta = true; }); focarBusca(); return; }
    if (d.act === 'mapall') { manter(() => { S.mapSel = null; S.mapFit = true; }); if (MAP) { MAP.closePopup(); desenharMapa(); } return; }
    if (d.act === 'faixa') { manter(() => { S.faixa = !S.faixa; }); return; }
    if (d.act === 'buscar') { buscar(); return; }
    if (d.act === 'todos') { manter(() => { S.todos = !S.todos; }); return; }
  });
  document.addEventListener('keydown', e => {
    if (!D) return;
    if (e.target && e.target.id === 'qBusca') {
      if (e.key === 'Enter') { const f = document.querySelector('#resBox [data-pq]'); if (f) f.click(); }
      if (e.key === 'Escape') { e.target.blur(); manter(() => { S.pqAberta = false; }); }
      return;
    }
    if (e.key === 'Escape' && S.menu) { manter(() => { S.menu = false; }); return; }
    if (e.key === 'ArrowLeft' && S.sel > 0) manter(() => { S.sel--; });
    if (e.key === 'ArrowRight' && S.sel < P.length - 1) manter(() => { S.sel++; });
  });
  let x0 = null, y0 = null;
  document.addEventListener('touchstart', e => { const ok = e.target.closest('#cPrin') && !e.target.closest('.leaflet-container'); x0 = ok ? e.touches[0].clientX : null; y0 = ok ? e.touches[0].clientY : null; }, { passive: true });
  document.addEventListener('touchend', e => {
    if (x0 == null || !D) return; const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null;
    if (Math.abs(dx) < 60 || Math.abs(dy) > Math.abs(dx)) return;
    if (dx > 0 && S.sel > 0) manter(() => { S.sel--; }); else if (dx < 0 && S.sel < P.length - 1) manter(() => { S.sel++; });
  }, { passive: true });

}
