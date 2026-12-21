import { S, P } from '../../domain/estado.js';
import { WDP, esc } from '../../utils/formatacao.js';
import Html from '../../components/Html.jsx';
import Explica from '../../components/Explica.jsx';
import { calcularAnalise } from './analise.js';
import { curto } from './rotulos.js';

// 6 cartões de análise (sempre os mesmos, para qualquer pesquisa). Cada um abre o pop-up com gráfico e explicação.
export default function AnalisePesquisa({ e, meds }) {
  const r = calcularAnalise(e, meds);
  if (!r) return null;
  const { cards, perTxt, u1, ate } = r;
  return (
    <section className="card" id="cAnal">
      <div className="ch"><h2>Análise</h2><span className="aper" aria-label={`Período da análise: ${perTxt}`}>{perTxt}</span></div>
      <div className="ans">
        {cards.map(c => (
          <button key={c.id} className={`an col ${c.st}`} data-an={c.id} aria-haspopup="dialog" aria-label={`${c.tit}: ${String(c.val).replace(/<[^>]+>/g, '')}. Toque para ver o gráfico e a explicação`}>
            <span className="at"><Html html={c.tit} /></span><b><Html html={c.val} /></b><small><Html html={c.sub} /></small>
            <svg className="anv" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
        ))}
      </div>
      <Explica id="an" html={`Período da análise: do primeiro ${u1} do arquivo até ${esc(curto(P[ate]))}, a data escolhida${S.wd >= 0 && S.per === 'DIA' ? ` (só ${WDP[S.wd]})` : ''}; tocar noutro ponto da evolução muda o fim do período. Verde = normal · laranja = atenção · rosa = crítico.`} />
    </section>
  );
}
