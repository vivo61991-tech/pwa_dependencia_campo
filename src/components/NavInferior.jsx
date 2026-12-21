import { S } from '../domain/estado.js';
import { usarStore } from '../store.js';

// Menu de baixo: Painel · Localidade · Pesquisa (as 3 telas). O botão da página aberta fica "on".
export default function NavInferior() {
  usarStore();
  const svg = { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' };
  const on = pg => S.pg === pg;
  const props = pg => ({ 'data-pg': pg, className: on(pg) ? 'on' : '', 'aria-current': on(pg) ? 'page' : 'false' });
  return (
    <nav className="bnav" id="nav" aria-label="Páginas"><div className="wrap">
      <button {...props('painel')}><svg {...svg}><rect className="ch" x="3" y="11" width="4.5" height="9" rx="1.2" /><rect className="ch" x="9.75" y="4" width="4.5" height="16" rx="1.2" /><rect className="ch" x="16.5" y="13" width="4.5" height="7" rx="1.2" /></svg><span>Painel</span></button>
      <button {...props('mapa')}><svg {...svg}><path className="ch" d="M12 22s-7-6.2-7-12a7 7 0 0 1 14 0c0 5.8-7 12-7 12z" /><circle className="in" cx="12" cy="10" r="2.6" /></svg><span>Localidade</span></button>
      <button {...props('pesq')}><svg {...svg}><circle className="ch" cx="10.5" cy="10.5" r="6.5" /><path className="in" d="M8 9.2a3 3 0 0 1 2.4-1.9" /><path d="M20.5 20.5l-5.2-5.2" strokeWidth="2.6" /></svg><span>Pesquisa</span></button>
    </div></nav>
  );
}
