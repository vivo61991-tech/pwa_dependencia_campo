import { S } from '../../domain/estado.js';
import { WDP, pct } from '../../utils/formatacao.js';
import { chartEvolucao } from '../../graficos/evolucao.js';
import Html from '../../components/Html.jsx';
import Explica from '../../components/Explica.jsx';
import { UN } from './rotulos.js';

// Evolução: a série inteira do arquivo (visão por dia: janela de 7, 15, 30 ou 60 dias). Toque num ponto escolhe a data.
export default function EvolucaoPesquisa({ e, meds }) {
  const { n, medG, svg } = chartEvolucao(e, meds);
  return (
    <section className="card" id="cEvol">
      <div className="ch">
        <h2>Evolução{S.per === 'DIA' ? '' : ` · ${n} ${UN()[1]}`}{S.wd >= 0 && S.per === 'DIA' ? ' (só ' + WDP[S.wd] + ')' : ''}</h2>
        {S.per !== 'DIA' ? null : (
          <span className="evn" role="group" aria-label="Quantos dias mostrar">
            {[7, 15, 30, 60].map(k => <button key={k} data-evn={k} className={S.evN === k ? 'on' : ''} aria-pressed={S.evN === k}>{k}</button>)}<em>dias</em>
          </span>
        )}
      </div>
      <Html html={svg} />
      <div className="leg"><span><i style={{ background: '#99CC33' }} />Normal</span><span><i style={{ background: '#FF9901' }} />Em atenção</span><span><i style={{ background: '#EC357D' }} />Crítico</span><span>- - mediana do período {pct(medG)}</span></div>
      <Explica id="ev" html={`Cada ponto é a Dependência de um ${UN()[0]}. Toque num ponto para escolher a data (vale para as 3 páginas).${S.per === 'DIA' ? ' Escolha 7, 15, 30 ou 60 dias para ver mais perto ou mais longe; com a data escolhida antes da janela, ela anda até a data.' : ''}`} />
    </section>
  );
}
