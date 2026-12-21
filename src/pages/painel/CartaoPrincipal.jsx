import { S, P, valor, dcDe, sta, comEsc, varDC, varQ, rotuloCurto, vsRotulo, porUnid, demais, STXT, COR, COM, SEM } from '../../domain/estado.js';
import { ATENCAO } from '../../utils/regras.js';
import { fmtInt, pct, pp } from '../../utils/formatacao.js';
import { LINHA, pct0 } from '../../graficos/geometria.js';
import { chartAtiv, chartDC } from '../../graficos/painel.js';
import Html from '../../components/Html.jsx';
import Ic from '../../components/Ic.jsx';
import Explica from '../../components/Explica.jsx';
import NavPeriodo from '../../components/NavPeriodo.jsx';
import FaixaFiltro from '../../components/FaixaFiltro.jsx';
import FiltrosCartao from '../../components/FiltrosCartao.jsx';

const LEG_DEP = `<svg width="22" height="10" style="vertical-align:-1px;margin-right:4px"><path d="M1,7 C6,7 7,3 11,3 S16,7 21,6" fill="none" stroke="${LINHA}" stroke-width="2.4" stroke-linecap="round"/><circle cx="11" cy="5" r="3.2" fill="#fff" stroke="${LINHA}" stroke-width="2"/></svg>`;

// O cartão da Dependência (Painel): data, valor, situação, mediana, filtros, gráficos e totais.
//   e = recorte (null = todas as regionais) · ini/k = janela do gráfico · meds = medianas · f = filtro de rede/tipo/produto
export default function CartaoPrincipal({ ini, k, meds, e, acaoFiltro, f }) {
  // os valores dependem do recorte (ESC) ligado enquanto se calcula
  const d = comEsc(e, () => {
    const cur = P[S.sel], prev = P[S.sel - 1];
    const v = valor(cur), dc = dcDe(v), med = meds[S.sel], st = sta(dc, med);
    const vp = prev ? valor(prev) : null, dcp = prev ? dcDe(vp) : null;
    const dist = dc != null && med != null ? dc - med : null;
    const hiT = Math.max(.05, Math.ceil(Math.max(dc || 0, med || 0) * 1.5 * 20) / 20);
    const fill = dc == null ? 0 : Math.min(100, dc / hiT * 100), mk = med == null ? null : med / hiT * 100;
    const completos = cur.completo && prev && prev.completo;
    const temParcial = P.slice(ini, ini + k).some(p => !p.completo);
    // resumo da janela que está na tela (7 dias/semanas/meses): soma das atividades e dependência do conjunto
    const jan = Array.from({ length: k }, (_, j) => valor(P[ini + j]));
    const janA = jan.reduce((s, x) => s + x.a, 0), janC = jan.reduce((s, x) => s + x.c, 0);
    const kv = [['Atividades', v.a, vp && vp.a, 'neu'], ['Com chamada', v.c, vp && vp.c, 'mau'], ['Sem chamada', v.a - v.c, vp && vp.a - vp.c, 'bom']]
      .map(([kk, a, b, tp]) => ({ kk, a, html: prev ? varQ(a, b, completos, tp) : '<span class="neu">—</span>' }));
    return { prev, v, dc, med, st, dcp, dist, hiT, fill, mk, temParcial, janA, janC, kv, ativ: chartAtiv(ini, k, meds), depe: chartDC(ini, k, meds) };
  });
  const { prev, dc, med, st, dcp, dist, hiT, fill, mk, temParcial, janA, janC, kv } = d;
  const legParc = <span><i className="hch" />{S.per === 'SEMANA' ? 'semana em aberto' : 'mês em aberto'} (parcial)</span>;
  return (
    <section className="card" id="cPrin">
      <NavPeriodo />
      <div className="lbl">Dependência de Campo</div>
      <FaixaFiltro e={e} acao={acaoFiltro} />
      <div className="hero"><div className="big num">{pct(dc)}</div><div style={{ paddingBottom: '5px' }}><span className={`pill ${st}`}>{STXT[st]}</span></div></div>
      <div className="vs">{prev ? <><Html html={varDC(dc, dcp)} /> vs {vsRotulo(prev)} · </> : null}{dist == null ? null : <b className={dist <= 0 ? 'up' : 'dn'}>{pp(dist)} {dist <= 0 ? 'abaixo' : 'acima'} da mediana</b>}</div>
      <div style={{ marginTop: '10px' }}>
        <div className="mtrack"><div className="mfill" style={{ width: `${fill}%`, background: COR[st] }} />{mk == null ? null : <div className="mmark" style={{ left: `${mk}%` }} />}</div>
        <div className="mleg"><span style={{ left: 0 }}>0%</span>{mk == null ? null : <span style={{ left: `${mk}%`, transform: 'translateX(-50%)' }}>mediana {pct(med)}</span>}<span style={{ right: 0 }}>{pct0(hiT)}</span></div>
      </div>
      <FiltrosCartao f={f} />
      <div className="divi">
        <div className="lbl lbl2"><span>Atividades {porUnid()}</span><span className="lsum" title={`Soma das atividades das ${k} barras do gráfico`}>total {fmtInt(janA)}</span></div>
        <Html html={d.ativ} />
        <div className="leg"><span><i style={{ background: COM }} />com chamada</span><span><i style={{ background: SEM }} />sem chamada</span><span><Ic html={LEG_DEP} />Dependência (eixo à direita)</span>{temParcial ? legParc : null}</div>
      </div>
      <div className="divi">
        <div className="lbl lbl2"><span>Dependência {porUnid()}</span><span className="lsum" title={`Dependência das ${k} barras juntas: com chamada ÷ atividades`}>média {pct(janA ? janC / janA : null)}</span></div>
        <Html html={d.depe} />
        <div className="leg"><span><i style={{ background: '#99CC33' }} />Normal</span><span><i style={{ background: '#FF9901' }} />Em atenção</span><span><i style={{ background: '#EC357D' }} />Crítico</span><span>- - mediana {demais()}</span>{temParcial ? legParc : null}</div>
        <Explica id="dc" html={`Normal = na mediana ou abaixo · Em atenção = até ${Math.round(ATENCAO * 100)}% acima · Crítico = mais de ${Math.round(ATENCAO * 100)}% acima. Toque numa coluna${S.pg === 'painel' ? ' ou numa linha da tabela' : ''}, ou use ‹ ›, para trocar ${S.per === 'MES' ? 'o mês' : S.per === 'SEMANA' ? 'a semana' : 'o dia'}${S.per === 'DIA' ? ' (ou toque na data para abrir o calendário)' : ''}. A data vale para as 3 páginas.`} />
      </div>
      <div className="divi">
        <div className="stats">
          {kv.map(x => <div className="st" key={x.kk}><div className="k">{x.kk}</div><div className="v num">{fmtInt(x.a)}</div><div className="x"><Html html={x.html} /></div></div>)}
        </div>
      </div>
    </section>
  );
}
