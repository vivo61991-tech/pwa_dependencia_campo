import { S, P, D, DIM, SEP, agg, paiDe, dcDe, zero, TIPO_NOME } from '../../domain/estado.js';
import { SEM_REGIONAL } from '../../utils/regras.js';
import { fmtInt, pct } from '../../utils/formatacao.js';
import { norm } from './rotulos.js';

// Lista de resultados da pesquisa (era resultados() no original: ordem = começa com o texto → alguma palavra começa → contém; depois, mais atividades)
export default function ResultadosPesquisa() {
  const t = S.pqTipo, q = norm(S.pqTexto).trim(), g = agg(P[S.sel]);
  const todos = Object.keys(DIM[t]).filter(k => k !== SEM_REGIONAL && !k.endsWith(SEP + SEM_REGIONAL));
  const nota = x => {
    if (!q) return 0;
    const n = norm(x.d.nome), cod = norm(x.d.cod);
    if (n.startsWith(q) || cod === q || cod.startsWith(q)) return 0;
    if (n.split(/[\s·\-/]+/).some(w => w.startsWith(q))) return 1;
    if (n.includes(q)) return 2;
    return norm(x.d.paiNome).includes(q) || norm(x.k).includes(q) ? 3 : 9;
  };
  const achados = todos.map(k => ({ k, d: DIM[t][k], v: g[t][k] || zero })).map(x => (x.n = nota(x), x)).filter(x => x.n < 9)
    .sort((a, b) => a.n - b.n || b.v.a - a.v.a || a.d.nome.localeCompare(b.d.nome, 'pt-BR'));
  const mostra = achados.slice(0, 60);
  if (!mostra.length) return <div className="res vazio2">Nada encontrado em {TIPO_NOME[t]} para “{S.pqTexto}”.</div>;
  return (
    <div className="res" role="listbox">
      {mostra.map(x => {
        const pai = paiDe({ t, k: x.k });
        return (
          <button key={x.k} role="option" data-pq={x.k}>
            <span className="rn"><b>{x.d.nome}</b>{pai ? <small>{pai}</small> : null}</span>
            <span className="rv num">{fmtInt(x.v.a)}<small>{pct(dcDe(x.v))}</small></span>
          </button>
        );
      })}
      {achados.length > mostra.length ? <div className="mais2">+ {achados.length - mostra.length} — digite mais letras para afinar</div> : null}
    </div>
  );
}
