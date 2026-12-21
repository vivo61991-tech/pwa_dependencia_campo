import { useEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import { S } from '../domain/estado.js';
import { MESES_NOME, WDP, diasNoMes, fmtData } from '../utils/formatacao.js';
import { diaCurto } from '../domain/estado.js';
import Ic from '../components/Ic.jsx';
import { pop, fecharCal, escolherDia } from './popups.js';

// Calendário (modo Dia): só os dias que existem no arquivo. Cada mês é uma grade; ‹ › troca o mês.
export default function Calendario() {
  const { dias, disp, atual, minM, maxM } = pop.cal;
  const [mesV, setMesV] = useState(pop.cal.mes);
  useEffect(() => {
    const tecla = e => { if (e.key === 'Escape') fecharCal(); };
    document.addEventListener('keydown', tecla);
    return () => document.removeEventListener('keydown', tecla);
  }, []);
  const [y, m] = mesV.split('-').map(Number), n = diasNoMes(y, m), w0 = new Date(Date.UTC(y, m - 1, 1)).getUTCDay();
  const cel = [];
  for (let i = 0; i < w0; i++) cel.push(<span key={'v' + i}></span>);
  for (let d = 1; d <= n; d++) {
    const iso = `${mesV}-${String(d).padStart(2, '0')}`, dom = (w0 + d - 1) % 7 === 0;
    cel.push(disp.has(iso)
      ? <button key={d} className={'cd' + (iso === atual ? ' on' : '') + (dom ? ' dom' : '')} data-dia={iso} aria-label={diaCurto(iso)}>{d}</button>
      : <span key={d} className="cd off" aria-hidden="true">{d}</span>);
  }
  const aoClicar = e => {
    e.stopPropagation();
    if (e.target === e.currentTarget || e.target.closest('[data-calx]')) { fecharCal(); return; }
    const mv = e.target.closest('[data-calm]');
    if (mv && !mv.disabled) { const t = new Date(Date.UTC(y, m - 1 + +mv.dataset.calm, 1)); flushSync(() => setMesV(t.toISOString().slice(0, 7))); return; }
    const b = e.target.closest('[data-dia]');
    if (b) escolherDia(b.dataset.dia);
  };
  return (
    <div className="sheet-bg" id="calBg" onClick={aoClicar}>
      <div className="sheet cal" role="dialog" aria-modal="true" aria-label="Escolher o dia">
        <div className="caltop"><h3>Escolher o dia</h3><button className="calx" data-calx="1">✕ Fechar</button></div>
        <div className="calnav"><button className="a" data-calm="-1" disabled={mesV <= minM} aria-label="Mês anterior"><Ic n="l" /></button><b>{MESES_NOME[m - 1]} {y}</b><button className="a" data-calm="1" disabled={mesV >= maxM} aria-label="Próximo mês"><Ic n="r" /></button></div>
        <div className="calg">{['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map((x, i) => <i key={i} className={i === 0 ? 'dom' : ''}>{x}</i>)}{cel}</div>
        <div className="hint">{S.wd >= 0 ? `Só ${WDP[S.wd]} (filtro "Só ${WDP[S.wd]}" ligado)` : 'Só os dias com dados'}: {fmtData(dias[0].inicio)} a {fmtData(dias[dias.length - 1].inicio)}.</div>
      </div>
    </div>
  );
}
