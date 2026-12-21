import { S, D, prob, lista } from '../../domain/estado.js';
import { fmtData, fmtInt, ddmm } from '../../utils/formatacao.js';
import Ic from '../../components/Ic.jsx';

const OK = '<svg class="ic" viewBox="0 0 16 16"><circle cx="8" cy="8" r="8" fill="#99CC33"/><path d="M4.6 8.3l2.2 2.2 4.6-4.8" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const AVISO = cor => `<svg class="ic" viewBox="0 0 16 16"><circle cx="8" cy="8" r="8" fill="${cor}"/><path d="M8 4v5" stroke="#fff" stroke-width="2" stroke-linecap="round"/><circle cx="8" cy="11.8" r="1.1" fill="#fff"/></svg>`;
const CHEV = '<svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>';

// Faixa "Dados atualizados" (ou o problema encontrado no data.txt), que abre os detalhes da base.
export default function FaixaDados() {
  const dias = lista('DIA'), meses = lista('MES');
  const iniBase = [dias[0], meses[0]].filter(Boolean).map(p => p.inicio).sort()[0];
  const totAtiv = (meses.length ? meses : dias).reduce((s, p) => s + p.a, 0);
  const t = prob ? prob.tipo : 'ok';
  const ic = t === 'ok' ? OK : AVISO(t === 'bad' ? '#EC357D' : '#FF9901');
  const tx = prob ? prob.titulo : 'Dados atualizados';
  return (
    <div className={'bstrip' + (t === 'ok' ? '' : ' ' + t)} role="group" aria-label="Situação dos dados">
      <button data-act="faixa" aria-expanded={S.faixa}><Ic html={ic} /><span className="tx">{tx}</span><span className="ate">dados até {ddmm(D.dataRef)}</span><Ic html={CHEV} /></button>
      {S.faixa ? (
        <div className="det">
          {prob ? <ul>{prob.itens.map((x, i) => <li key={i}>{x}</li>)}</ul> : null}
          <div className="lin"><span>Dados até</span><b>{fmtData(D.dataRef)}</b></div>
          <div className="lin"><span>Linhas</span><b>{fmtInt(D.linhas)}</b></div>
          <div className="lin"><span>Total de atividades</span><b>{fmtInt(totAtiv)}</b></div>
          <div className="lin"><span>Intervalo da base{dias.length ? <small className="sm">visão por dia: {fmtData(dias[0].inicio)} a {fmtData(dias[dias.length - 1].inicio)}</small> : null}</span><b>{iniBase ? `${fmtData(iniBase)} a ${fmtData(D.dataRef)}` : '—'}</b></div>
        </div>
      ) : null}
    </div>
  );
}
