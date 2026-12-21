import { S, P, lista, unid, rotulo, subRotulo } from '../domain/estado.js';
import { WDP, wdDe, ontem } from '../utils/formatacao.js';
import Ic from './Ic.jsx';

// ‹ data › + menu "Todos os dias / Só segundas…": o mesmo controle nas 3 páginas (o período é compartilhado).
export default function NavPeriodo() {
  const cur = P[S.sel], ult = S.sel === P.length - 1;
  const diasDisp = S.per === 'DIA' ? new Set(lista('DIA').map(p => wdDe(p.inicio))) : null;
  // modo Dia: só a data, maior. Domingo em vermelho; o dia esperado (ontem), quando já está na base, em verde forte.
  const corDia = S.per !== 'DIA' ? '' : cur.inicio === ontem() ? ' esperado' : wdDe(cur.inicio) === 0 ? ' dom' : '';
  const dTxt = S.per === 'DIA'
    ? <button className={'d dbt' + corDia} data-act="cal" aria-label={`${rotulo(cur)}${corDia === ' esperado' ? ' (dia esperado, base em dia)' : ''}: escolher o dia no calendário`}><span>{rotulo(cur)}</span></button>
    : <span className="d">{rotulo(cur)}<small>{subRotulo(cur)}</small></span>;
  return (
    <div className="ch">
      <div className="nav">
        <button className="a" data-act="prev" disabled={S.sel === 0} aria-label={`${unid()} anterior`}><Ic n="l" /></button>
        {dTxt}
        <button className="a" data-act="next" disabled={ult} aria-label={`próximo ${unid()}`}><Ic n="r" /></button>
      </div>
      {S.per === 'DIA' && (
        <div className="wdbox">
          <button className={'chip' + (S.wd >= 0 ? ' on' : '')} data-act="menu" aria-haspopup="menu" aria-expanded={S.menu === true}>{S.wd < 0 ? 'Todos os dias' : 'Só ' + WDP[S.wd]} <Ic n="dd" /></button>
          {S.menu === true && (
            <div className="menu" role="menu">
              <button data-wd="-1" className={S.wd < 0 ? 'on' : ''}>Todos os dias {S.wd < 0 ? <Ic n="ck" /> : null}</button>
              <hr />
              {[1, 2, 3, 4, 5, 6, 0].filter(w => diasDisp.has(w)).map(w => (
                <button key={w} data-wd={w} className={S.wd === w ? 'on' : ''}>Só {WDP[w]} {S.wd === w ? <Ic n="ck" /> : null}</button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
