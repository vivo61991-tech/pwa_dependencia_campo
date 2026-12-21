// Troca de página e botão voltar do Android. app.js linhas 1379-1414, sem alteração de lógica.
// O que mudou: a rota (React Router) é avisada pela função registrada em ligarRota().
import { S } from './estado.js';
import { render, manter } from './render.js';
import { MAP, MAPON, travaMapa, desligaMapa } from '../pages/localidade/mapa.js';
import { toast } from '../toast.js';
import { fecharPopups } from '../popups/popups.js';

let avisaRota = null;
export const ligarRota = fn => { avisaRota = fn; };

const pgPilha = [];
export function irPara(pg, voltando) {
  if (S.pg === pg) return;
  if (!voltando) { pgPilha.push(S.pg); if (pgPilha.length > 20) pgPilha.shift(); }
  if (pg !== 'mapa') desligaMapa();
  S.ordPg[S.pg] = { ord: S.ord, dir: S.dir }; S.pg = pg;
  Object.assign(S, S.ordPg[pg] || (pg === 'mapa' ? { ord: S.mapMet === 'VAR' ? 'DC' : S.mapMet, dir: -1 } : { ord: 'ATIV', dir: -1 }));
  S.menu = false; S.pqAberta = false;
  if (avisaRota) avisaRota(pg);
  render(true); scrollTo(0, 0);
}

// o voltar fecha o que estiver aberto, depois volta de página; no Painel avisa e só sai no segundo toque
let guarda = false, saidaT = null;
function armaVoltar() { if (guarda) return; try { history.pushState({ dc: Date.now() }, ''); guarda = true; } catch (e) {} }
function voltarUmPasso() {
  if (fecharPopups()) return true;
  if (S.menu) { manter(() => { S.menu = false; }); return true; }
  if (S.pg === 'mapa' && MAPON) { travaMapa(false); return true; }
  if (S.pg === 'mapa' && MAP && MAP._popup && MAP.hasLayer(MAP._popup)) { MAP.closePopup(); return true; }
  if (S.pg === 'pesq' && S.pqCaixa) { manter(() => { S.pqCaixa = false; S.pqAberta = false; }); return true; }
  while (pgPilha.length && pgPilha[pgPilha.length - 1] === S.pg) pgPilha.pop();
  if (pgPilha.length) { irPara(pgPilha.pop(), true); return true; }
  if (S.pg !== 'painel') { irPara('painel', true); return true; }
  return false;
}
export function ligarVoltar() {
  window.addEventListener('popstate', () => {
    guarda = false;
    clearTimeout(saidaT); saidaT = null;
    if (voltarUmPasso()) { armaVoltar(); return; }
    toast('Toque em voltar de novo para sair');
    saidaT = setTimeout(() => { saidaT = null; armaVoltar(); }, 2500);
  });
  // a entrada de histórico precisa nascer de um toque da pessoa (o Chrome ignora as criadas sozinhas)
  document.addEventListener('pointerdown', () => { if (guarda) return; clearTimeout(saidaT); saidaT = null; armaVoltar(); }, true);
}
