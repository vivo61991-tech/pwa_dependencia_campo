import { S, P, FIL, valor, dcDe, sta, comEsc, varQ, varDCc, rotuloCurto, antTxt, semFiltro, filtroTxt } from '../../domain/estado.js';
import { MES, WD, WDP, wdDe, ddmm, fmtInt, pct } from '../../utils/formatacao.js';
import Html from '../../components/Html.jsx';
import Ic from '../../components/Ic.jsx';
import Explica from '../../components/Explica.jsx';

// Tabela dos dias/semanas/meses da janela (ou todos). Clicar numa linha escolhe o período (data-i).
export default function TabelaPeriodos({ ini, k, meds, f = FIL }) {
  const idx = [];
  if (S.todos) for (let i = P.length - 1; i >= 0; i--) idx.push(i);
  else for (let i = ini + k - 1; i >= ini; i--) idx.push(i);
  const nome = S.per === 'DIA' ? 'Dias' : S.per === 'SEMANA' ? 'Semanas' : 'Meses';
  const linhas = comEsc(S.esc, () => idx.map(i => {
    const p = P[i], q = P[i - 1], v = valor(p), dc = dcDe(v), ast = p.completo ? '' : '*';
    return {
      i, p, v, dc, ast,
      varA: q ? varQ(v.a, valor(q).a, p.completo && q.completo, 'neu').replace(' ', '') : '—',
      varD: q ? varDCc(dc, dcDe(valor(q))) : '—',
    };
  }));
  const rotLinha = (p, ast) => p.tipo === 'DIA'
    ? <>{+p.inicio.slice(8, 10)}/{MES[+p.inicio.slice(5, 7) - 1]} <small>{WD[wdDe(p.inicio)]}</small></>
    : p.tipo === 'SEMANA' ? <>{ddmm(p.inicio)}{ast}<small className="ate2">a {ddmm(p.fim)}</small></> : <>{rotuloCurto(p) + ast}</>;
  return (
    <section className="card">
      <div className="ch">
        <h2>{nome}{S.wd >= 0 && S.per === 'DIA' ? ' · só ' + WDP[S.wd] : ''}{!semFiltro(f) ? <> · <span className="rdt">{filtroTxt(f)}</span></> : null}</h2>
        <button className="chip" data-act="todos">{S.todos ? 'Ver menos' : `Ver todos (${P.length})`} {S.todos ? '' : <Ic n="r" />}</button>
      </div>
      <table>
        <thead><tr><th>{S.per === 'DIA' ? 'Dia' : S.per === 'SEMANA' ? 'Semana' : 'Mês'}</th>{S.per === 'DIA' ? null : <th>Dias</th>}<th>Ativ.</th><th>Var.</th><th>Dep.</th><th>Var. Dep.</th></tr></thead>
        <tbody>
          {linhas.map(({ i, p, v, dc, ast, varA, varD }) => (
            <tr key={i} data-i={i} className={i === S.sel ? 'sel' : ''}>
              <td>{rotLinha(p, ast)}</td>
              {p.tipo === 'DIA' ? null : <td className={'num dz' + (p.completo ? '' : ' parc')}>{p.dias}/{p.diasPeriodo}</td>}
              <td className="num">{fmtInt(v.a)}</td>
              <td className="num vr"><Html html={varA} /></td>
              <td><span className={`pill ${sta(dc, meds[i])} num`}>{pct(dc)}</span></td>
              <td className="num vr"><Html html={varD} /></td>
            </tr>
          ))}
        </tbody>
      </table>
      <Explica id="tb" html={`Var. = variação das atividades (%) · Var. Dep. = em pontos percentuais; sempre contra ${antTxt()}.${S.per === 'DIA' ? '' : ` Dias = dias com dados ${S.per === 'SEMANA' ? 'da semana (seg a dom)' : 'do mês'}. * ${S.per === 'SEMANA' ? 'semana parcial' : 'mês parcial'} (sem variação de atividades).`}`} />
    </section>
  );
}
