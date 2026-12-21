import { S, P, valor, dcDe, sta, comEsc, rotulo, demais } from '../../domain/estado.js';
import { MES, wdDe, ddmm, n1, pct } from '../../utils/formatacao.js';

const MESF = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];

// Calendário de calor: cada quadradinho é um período, na cor da situação.
export default function CalorCalendario({ e, meds }) {
  const cel = comEsc(e, () => P.map((p, i) => ({ p, i, dc: dcDe(valor(p)) })));
  const btn = c => {
    const stt = sta(c.dc, meds[c.i]), sel = c.i === S.sel;
    const topo = c.p.tipo === 'DIA' ? +c.p.inicio.slice(8, 10) : c.p.tipo === 'SEMANA' ? ddmm(c.p.inicio) : MES[+c.p.inicio.slice(5, 7) - 1];
    return <button key={c.i} className={`hc ${stt}${sel ? ' sel' : ''}`} data-i={c.i} aria-label={`${rotulo(c.p)}: ${pct(c.dc)}`}><small>{topo}</small><b>{c.dc == null ? '—' : n1(c.dc)}</b></button>;
  };
  let grade;
  if (S.per === 'DIA') {
    // padrão calendário: um bloco por mês, com mês e ano em cima e os dias da semana repetidos em cada mês
    const meses = [];
    for (const c of cel) { const k = c.p.inicio.slice(0, 7); if (!meses.length || meses[meses.length - 1].k !== k) meses.push({ k, cs: [] }); meses[meses.length - 1].cs.push(c); }
    const sem = S.wd < 0, pos = c => (wdDe(c.p.inicio) + 6) % 7;
    grade = meses.map(m => (
      <div className="hmes" key={m.k}>
        <h3>{MESF[+m.k.slice(5, 7) - 1]} {m.k.slice(0, 4)}</h3>
        <div className={'hgrid' + (sem ? ' sem7' : '')}>
          {sem ? ['seg', 'ter', 'qua', 'qui', 'sex', 'sáb', 'dom'].map((d, j) => <i key={d} className={j === 6 ? 'dom' : ''}>{d}</i>) : null}
          {sem ? Array.from({ length: pos(m.cs[0]) }, (_, j) => <span key={'v' + j}></span>) : null}
          {m.cs.map(btn)}
        </div>
      </div>
    ));
  } else grade = <div className="hgrid">{cel.map(btn)}</div>;
  return (
    <section className="card">
      <div className="ch"><h2>Calendário da dependência</h2></div>
      {grade}
      <div className="leg"><span><i style={{ background: '#99CC33' }} />Normal</span><span><i style={{ background: '#FF9901' }} />Em atenção</span><span><i style={{ background: '#EC357D' }} />Crítico</span><span>contra a mediana {demais()}</span></div>
    </section>
  );
}
