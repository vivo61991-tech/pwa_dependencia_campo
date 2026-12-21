import { S, valor, dcDe, sta, mesmo, medianaEm, SEP, COR, COM, SEM } from '../domain/estado.js';
import { fmtInt, pct } from '../utils/formatacao.js';
import Html from './Html.jsx';
import Ic from './Ic.jsx';
import { varDCc } from '../domain/estado.js';

// Uma linha da lista (regional/cluster ou estado/cidade), com barrinha, quantidades e Dependência.
export default function LinhaRC({ e, nome, cur, prev, medC, maxRef, filho, selAtual, ponto }) {
  const v = valor(cur, e), dc = dcDe(v), st = sta(dc, medC);
  const dcp = prev ? dcDe(valor(prev, e)) : null;
  const on = mesmo(selAtual, e);
  // barrinha horizontal: responde à ordenação (Atividades = com/sem chamada; Com chamada; Dependência = cor da situação)
  const hb = S.ord === 'DC'
    ? <i style={{ width: `${dc == null || !maxRef ? 0 : dc / maxRef * 100}%`, background: COR[st] }} />
    : S.ord === 'COM'
      ? <i style={{ width: `${maxRef ? v.c / maxRef * 100 : 0}%`, background: COM }} />
      : <><i style={{ width: `${maxRef ? v.c / maxRef * 100 : 0}%`, background: COM }} /><i style={{ width: `${maxRef ? (v.a - v.c) / maxRef * 100 : 0}%`, background: SEM }} /></>;
  const chave = e.t + SEP + e.k, aberta = !filho && S.abertas.has(chave);
  const nomeFilhos = e.t === 'R' ? 'os clusters' : 'as cidades';
  return (
    <div className={'rw' + (filho ? ' cl' : '') + (on ? ' sel' : '')}>
      {filho
        ? <span className="tgv" />
        : <button className="tg" data-exp={chave} aria-expanded={aberta} aria-label={`${aberta ? 'Fechar' : 'Abrir'} ${nomeFilhos} de ${nome}`}><Ic n="tg" /></button>}
      <button className="bd" data-t={e.t} data-k={e.k} aria-pressed={on}>
        <span className="nm">{ponto ? <i className="pt" style={{ background: ponto }} /> : null}<b>{nome}</b><small className={'qa' + (S.ord === 'ATIV' ? ' hl' : '')}>{fmtInt(v.a)}</small></span>
        <span className="sb"><span className={'qc' + (S.ord === 'COM' ? ' hl' : '')}>{fmtInt(v.c)} com chamada</span> · {fmtInt(v.a - v.c)} sem</span>
        <span className="hb">{hb}</span>
      </button>
      <span className={'dc' + (S.ord === 'DC' ? ' hl' : '')}>
        <span className={`pill ${st} num`}>{pct(dc)}</span>
        <small><Html html={prev ? varDCc(dc, dcp) : '<span class="neu">—</span>'} /></small>
      </span>
    </div>
  );
}
