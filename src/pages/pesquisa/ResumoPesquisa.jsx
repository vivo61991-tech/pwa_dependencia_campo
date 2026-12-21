import { S, P, valor, dcDe, sta, comEsc, varDC, vsRotulo, STXT, TIPO_NOME, paiDe, nomeDe, escNome } from '../../domain/estado.js';
import { fmtInt, pct, pp } from '../../utils/formatacao.js';
import { anelDependencia } from '../../graficos/anel.js';
import Html from '../../components/Html.jsx';
import NavPeriodo from '../../components/NavPeriodo.jsx';
import FiltrosCartao from '../../components/FiltrosCartao.jsx';

// Faixa "Sem filtro · Todas as regionais" ou o recorte pesquisado (toque no nome troca, ✕ tira)
function FaixaPesq({ e }) {
  if (!e) return <div className="filtro tudo"><span className="ft"><small>Sem filtro</small><b>Todas as regionais</b><em>exibindo tudo</em></span></div>;
  const pai = paiDe(e);
  return (
    <div className="filtro dupla">
      <button className="fbody" data-act="pqfora" aria-label={`Trocar o filtro ${escNome(e)} por outro`}>
        <span className="ft"><small>{TIPO_NOME[e.t]}</small><b>{nomeDe(e)}</b>{pai ? <em>{pai}</em> : null}</span>
      </button>
      <button className="fx" data-act="pqtira" aria-label={`Tirar o filtro de ${escNome(e)}`} title="Tirar o filtro">✕</button>
    </div>
  );
}

// Resumo da Pesquisa: anel da Dependência, situação, mediana, distância e quantidades.
export default function ResumoPesquisa({ e, meds }) {
  const cur = P[S.sel], prev = P[S.sel - 1];
  const { v, dc, dcp } = comEsc(e, () => { const v = valor(cur); return { v, dc: dcDe(v), dcp: prev ? dcDe(valor(prev)) : null }; });
  const med = meds[S.sel], st = sta(dc, med), dist = dc != null && med != null ? dc - med : null;
  return (
    <section className="card" id="cPrin">
      <NavPeriodo />
      <FaixaPesq e={e} />
      <div className="rsm">
        <Html html={anelDependencia(dc, med, st)} />
        <div className="rsd">
          <span className={`pill ${st}`}>{STXT[st]}</span>
          <div className="rl"><span>Mediana</span><b>{pct(med)}</b></div>
          <div className="rl"><span>Distância</span><b className={dist == null ? 'neu' : dist <= 0 ? 'up' : 'dn'}>{dist == null ? '—' : (dist > 0 ? '+' : dist < 0 ? '−' : '') + pp(dist)}</b></div>
          <div className="rl"><span>vs {prev ? vsRotulo(prev) : 'anterior'}</span><b>{prev ? <Html html={varDC(dc, dcp)} /> : <span className="neu">—</span>}</b></div>
        </div>
      </div>
      <FiltrosCartao />
      <div className="qtd">
        <div><b className="num">{fmtInt(v.a)}</b><span>atividades</span></div>
        <div><b className="num">{fmtInt(v.c)}</b><span>com chamada</span></div>
        <div><b className="num">{fmtInt(v.a - v.c)}</b><span>sem chamada</span></div>
      </div>
    </section>
  );
}
