import { S, D } from '../domain/estado.js';
import { naMaisRecente } from '../domain/render.js';
import { usarStore } from '../store.js';

// <header> do index.html original. #bLimpar só liga quando há algo para limpar.
export default function Cabecalho() {
  usarStore();
  const limpo = !D || (naMaisRecente() && !S.esc && !S.mapSel && !S.pq && S.rede === 'T' && !S.tipo && !S.prod);
  return (
    <header><div className="wrap"><div className="hrow">
      <h1>Dependência de Campo</h1>
      <button className="ib" id="bLimpar" aria-label="Limpar filtros: voltar para a data mais recente e todas as regionais" title="Limpar filtros" disabled={limpo}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 4h14l-5.5 6.5V17l-3 2v-8.5z" /><path d="M16 14l5 5M21 14l-5 5" /></svg></button>
    </div></div></header>
  );
}
