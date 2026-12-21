import { S, P, DIM, SEP, agg, medianaEm, nomeDe, antTxt, demais, rotuloCurto } from '../domain/estado.js';
import { ordenar, maxDe } from '../domain/listas.js';
import { SEM_REGIONAL } from '../utils/regras.js';
import Explica from './Explica.jsx';
import LinhaRC from './LinhaRC.jsx';
import Ic from './Ic.jsx';

// Listas com abre/fecha (Regionais › Clusters · Estados › Cidades). Painel e Localidade usam a mesma.
//   modo: 'R' (regionais) ou 'U' (estados) · selAtual: recorte marcado · cores(k): cor do pontinho · dica: texto do (i)
//   foco (Localidade): o filtro do mapa também filtra a lista, como no Power BI.
export default function ListaRegionais({ modo, selAtual, cores, dica, foco }) {
  const cur = P[S.sel], prev = P[S.sel - 1], g = agg(cur);
  const tf = modo === 'R' ? 'C' : 'M';
  // regional/estado → só ela, já aberta com todos os clusters/cidades; cluster/cidade → o grupo dele aberto, só com ele
  let fg = null, ff = null;
  if (foco && (foco.t === modo || foco.t === tf)) {
    if (foco.t === modo) fg = foco.k; else { ff = foco.k; fg = DIM[tf][foco.k] ? DIM[tf][foco.k].pai : null; }
  }
  const ordBtn = (id, txt) => (
    <button data-ord={id} className={S.ord === id ? 'on' : ''} aria-pressed={S.ord === id}>{txt}{S.ord === id ? (S.dir < 0 ? <Ic n="down" /> : <Ic n="upA" />) : null}</button>
  );
  const tops = ordenar(Object.keys(g[modo]).filter(k => fg == null || k === fg).map(k => ({ k, nome: DIM[modo][k] ? DIM[modo][k].nome : k, v: g[modo][k], fixo: k === SEM_REGIONAL ? 1 : 0 })));
  const mxT = maxDe(tops);
  const corpo = [];
  for (const r of tops) {
    const e = { t: modo, k: r.k };
    corpo.push(<LinhaRC key={modo + SEP + r.k} e={e} nome={r.nome} cur={cur} prev={prev} medC={medianaEm(P, S.sel, e)} maxRef={mxT} filho={false} selAtual={selAtual} ponto={cores ? cores(r.k) : null} />);
    if (fg != null || S.abertas.has(modo + SEP + r.k)) {
      const fs = ordenar(Object.keys(r.v.sub).map(n => ({ k: r.k + SEP + n, nome: n, v: r.v.sub[n], fixo: 0 })).filter(f => ff == null || f.k === ff));
      const mxF = maxDe(fs);
      for (const f of fs) {
        const ef = { t: tf, k: f.k };
        corpo.push(<LinhaRC key={tf + SEP + f.k} e={ef} nome={f.nome} cur={cur} prev={prev} medC={medianaEm(P, S.sel, ef)} maxRef={mxF} filho selAtual={selAtual} />);
      }
    }
  }
  const vsTxt = !prev ? '' : antTxt();
  return (
    <section className="card" id="cRegs">
      <div className="ch"><h2>{modo === 'R' ? 'Regionais' : 'Estados'} · {rotuloCurto(cur)}</h2></div>
      <div className="ordbar">
        <button className={'oic' + (S.dir > 0 ? ' inv' : '')} data-act="inv" aria-label={`Inverter a ordem (agora: ${S.dir < 0 ? 'maior primeiro' : 'menor primeiro'})`} title="Inverter a ordem"><Ic n="ord" /></button>
        <div className="seg">{ordBtn('ATIV', 'Atividades')}{ordBtn('COM', 'Com chamada')}{ordBtn('DC', 'Dependência')}</div>
      </div>
      <div className="rcab"><span></span><span>{S.ord === 'DC' ? 'Barra: dependência' : S.ord === 'COM' ? 'Barra: com chamada' : 'Barra: atividades'}</span><span>Dep.</span></div>
      {fg != null ? <div className="lfiltro"><b>Filtrado pelo mapa: {nomeDe(foco)}</b><button className="chip" data-act="mapall">Ver tudo ✕</button></div> : null}
      {corpo.length ? (fg != null ? <div className="grpsel">{corpo}</div> : corpo) : <div className="hint">Sem atividades nesta data para o filtro escolhido.</div>}
      <Explica id="ls" html={`${dica} · toque de novo na ordenação para inverter. Cor = situação contra a mediana ${demais()} da própria ${modo === 'R' ? 'regional ou cluster' : 'UF ou cidade'}${vsTxt ? `; embaixo, a variação contra ${vsTxt} (p.p.)` : ''}.`} />
    </section>
  );
}
