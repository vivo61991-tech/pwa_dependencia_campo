import { S, D, P, FIL, valor, dcDe, comEsc, rotuloCurto, REDE_NOME, TIPO_OS_NOME, PROD_PAI, PROD_NOME, PROD_FILHOS } from '../../domain/estado.js';
import { fmtInt, pct } from '../../utils/formatacao.js';
import Explica from '../../components/Explica.jsx';

const POUCO = 20;          // abaixo disso o percentual aparece apagado (pouco volume)

// "Dependência por grupo" (Painel, acima da lista de regionais). Cada aba compara os itens de um filtro (rede, tipo de OS ou produto)
// no período e recorte escolhidos; ela ignora o próprio filtro e respeita os outros dois. A linha preta = todos os itens juntos.
export default function CartaoGrupos() {
  const tem = !!D.tipos, aba = tem ? S.grp : 'R', p = P[S.sel], e = S.esc;
  const base = { ...FIL };
  if (aba === 'R') base.r = 'T'; else if (aba === 'T') base.t = ''; else base.p = '';
  const val = f => comEsc(e, () => valor(p, e, f));
  const ref = dcDe(val(base));
  let itens = [];   // [chave, nome, filtro, filho?, pai?]
  if (aba === 'R') itens = ['V1', 'V2'].map(r => [r, REDE_NOME[r], { ...base, r }]);
  else if (aba === 'T') itens = ['I', 'A', 'R'].map(t => [t, TIPO_OS_NOME[t], { ...base, t }]);
  else for (const b of [1, 2, 4]) {
    itens.push(['P' + b, PROD_PAI[b], { ...base, p: 'P' + b }, 0, b]);
    if (S.grpAb === b) for (const m of PROD_FILHOS[b]) itens.push(['C' + m, PROD_NOME[m], { ...base, p: 'C' + m }, 1]);
  }
  const vs = itens.map(it => val(it[2]));
  const mx = Math.max(ref || 0, ...vs.map(v => dcDe(v) || 0)) * 1.15 || 1;
  const atual = aba === 'R' ? FIL.r : aba === 'T' ? FIL.t : FIL.p;
  const cor = x => x == null ? 'na' : ref == null ? 'na' : x - ref > 0.015 ? 'bad' : x - ref > 0 ? 'warn' : 'ok';

  const linha = (it, i) => {
    const v = vs[i], x = dcDe(v), pouco = v.a > 0 && v.a < POUCO, c = pouco ? 'na' : cor(x), fi = it[3], pai = it[4];
    const ab = pai && S.grpAb === pai;
    const marc = atual && (atual === it[0]) ? ' sel' : '';
    const cls = 'gb' + (fi ? ' fi' : '') + (pai ? ' pai' : '') + marc;
    const txt = v.a ? `${fmtInt(v.c)} de ${fmtInt(v.a)}` : 'sem atividades';
    const dentro = (
      <>
        <div className="gt">
          <span className="gn">
            {pai ? <svg className={'gch' + (ab ? ' ab' : '')} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M9 6l6 6-6 6" /></svg> : null}
            <b>{it[1]}</b> <small className="num">{txt}</small>
          </span>
          <span className={'gp num ' + (pouco ? 'pouco' : 'c-' + c)} title={pouco ? `Menos de ${POUCO} atividades: percentual pouco confiável` : undefined}>{x == null ? '—' : pct(x)}</span>
        </div>
        <div className="gtr"><i className={'g-' + c} style={{ width: `${Math.min(100, (x || 0) / mx * 100)}%` }} />{ref != null ? <span className="gref" style={{ left: `${ref / mx * 100}%` }} /> : null}</div>
      </>
    );
    return pai
      ? <button key={it[0]} data-grpab={pai} className={cls} aria-expanded={!!ab}>{dentro}</button>
      : <div key={it[0]} className={cls}>{dentro}</div>;
  };

  // agrupa os filhos (combinações) numa faixa recuada logo abaixo do produto aberto
  const corpo = [];
  for (let i = 0; i < itens.length; i++) {
    if (itens[i][3]) {
      let j = i; const g = [];
      while (j < itens.length && itens[j][3]) { g.push(linha(itens[j], j)); j++; }
      corpo.push(<div className="ggr" key={'g' + i}>{g}</div>);
      i = j - 1;
    } else corpo.push(linha(itens[i], i));
  }
  const todos = aba === 'R' ? 'todas as redes' : aba === 'T' ? 'todos os tipos' : 'todos os produtos';
  const explicacao = `A <b>linha preta</b> em cada barra é a dependência de ${todos} juntos: <b>${pct(ref)}</b>. Barra que passa da linha está acima da média.<br>
        Cores: <b>verde</b> até a linha · <b>laranja</b> até 1,5 p.p. acima · <b>rosa</b> mais de 1,5 p.p. acima · <b>cinza</b> com menos de ${POUCO} atividades (percentual pouco confiável).<br>
        Os números ao lado do nome são as atividades com chamada de um total de atividades.${aba === 'P' ? `<br>
        Toque num produto para ver as combinações (barras mais claras). Quem tem 2 ou 3 produtos conta em cada um (Triple Play entra em Banda, Voz e TV).` : ''}`;
  return (
    <section className="card" id="cGrp">
      <div className="ch"><h2>Dependência por grupo · {rotuloCurto(p)}</h2></div>
      {tem && (
        <div className="seg gabas" role="tablist">
          {[['R', 'Rede'], ['T', 'Tipo de OS'], ['P', 'Produto']].map(([k, n]) => <button key={k} role="tab" data-grp={k} aria-selected={aba === k} className={aba === k ? 'on' : ''}>{n}</button>)}
        </div>
      )}
      <div className="gbs">{corpo}</div>
      <Explica id="grp" html={explicacao} />
    </section>
  );
}
