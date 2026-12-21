import { useLayoutEffect } from 'react';
import { S, P, DIM, agg, COR_ST, rotuloCurto, demais } from '../../domain/estado.js';
import { SEM_REGIONAL } from '../../utils/regras.js';
import { esc } from '../../utils/formatacao.js';
import Explica from '../../components/Explica.jsx';
import NavPeriodo from '../../components/NavPeriodo.jsx';
import FiltrosCartao from '../../components/FiltrosCartao.jsx';
import { corDe } from './cores.js';
import { mapEl, MAP, MAPON, TOQUE, iniciarMapa, travaMapa, desenharMapa, escurecer } from './mapa.js';
import { norm } from '../pesquisa/rotulos.js';
import { mapaCarregado, carregarMapa } from '../../utils/libsMapa.js';
import { toast } from '../../toast.js';

const MODOS = [['R', 'Regionais › Clusters'], ['U', 'Estados › Cidades']];
const METRICAS = [['ATIV', 'Atividades'], ['COM', 'Chamadas'], ['DC', 'Dependência'], ['VAR', 'Var. dep.']];

// Cartão do mapa: data, filtros, "ver por", "o mapa mostra", o mapa (Leaflet) e as siglas que filtram.
export default function CartaoMapa() {
  const modo = S.mapModo, cor = corDe(modo), g = agg(P[S.sel]);
  const grupos = Object.keys(g[modo]).filter(k => k !== SEM_REGIONAL).sort((a, b) => g[modo][b].a - g[modo][a].a);

  // Depois de desenhar: encaixa o mapa (criado uma vez só) no lugar, e redesenha os círculos.
  useLayoutEffect(() => {
    const slot = document.getElementById('mapSlot');
    if (slot) slot.replaceWith(mapEl);
    // Leaflet, o desenho do Brasil e as posições do IBGE só são baixados na primeira vez que o mapa aparece
    const montar = () => { iniciarMapa(); travaMapa(MAPON); if (MAP) { MAP.invalidateSize(); desenharMapa(); } };
    if (mapaCarregado()) montar();
    else carregarMapa().then(() => { if (mapEl.isConnected) montar(); }, () => toast('Não foi possível carregar o mapa. Tente de novo.'));
    // a sigla escolhida abre o nome inteiro com animação (os outros vão se ajustando)
    if (S.mapAnima) { S.mapAnima = false; const ch = document.querySelector('.mleg2 button.on'); if (ch) { ch.classList.remove('on'); requestAnimationFrame(() => requestAnimationFrame(() => ch.classList.add('on'))); } }
  });

  return (
    <section className="card" id="cMapa">
      <NavPeriodo />
      <FiltrosCartao />
      <div className="seg modo" role="tablist" aria-label="Ver o mapa por">
        {MODOS.map(([id, tx]) => <button key={id} data-mapmodo={id} className={modo === id ? 'on' : ''}>{tx}</button>)}
      </div>
      <div className="mmet" role="group" aria-label="O que o mapa mostra">
        <span className="lbl">O mapa mostra</span>
        <div className="seg">
          {METRICAS.map(([id, tx]) => <button key={id} data-mapmet={id} className={S.mapMet === id ? 'on' : ''} aria-pressed={S.mapMet === id}>{tx}</button>)}
        </div>
      </div>
      <div className="mapwrap">
        <div id="mapSlot"></div>
        <div className="mapnet" id="mapaNet" hidden>Sem internet: os nomes das cidades no fundo do mapa não aparecem. O resto funciona.</div>
        <button className="mapall" data-act="mapall" aria-label="Ver o Brasil inteiro">Ver tudo</button>
      </div>
      <div className="mleg2" role="group" aria-label="Filtrar o mapa">
        {grupos.map(k => {
          const on = S.mapSel && S.mapSel.t === modo && S.mapSel.k === k, d = DIM[modo][k] || {};
          const sig = modo === 'R' ? (d.sigla || d.nome) : k, nome = d.nome || k;
          const ck = S.mapMet === 'VAR' ? '#cdbfe0' : cor(k);
          return (
            <button key={k} data-mapgrupo={k} className={on ? 'on' : ''} aria-pressed={String(on)} aria-label={nome} title={nome}>
              <i style={{ background: ck, boxShadow: `inset 0 0 0 .8px ${escurecer(ck)}` }} /><b>{sig}</b>
              {norm(sig) === norm(nome) ? null : <span className="nmc"><span>{nome}</span></span>}
            </button>
          );
        })}
      </div>
      {S.mapMet === 'VAR' ? (
        <div className="legst"><span><i style={{ background: COR_ST.ok }} />Normal</span><span><i style={{ background: COR_ST.warn }} />Em atenção</span><span><i style={{ background: COR_ST.bad }} />Crítico</span></div>
      ) : null}
      <Explica id="mp" html={`Cada ${modo === 'R' ? 'cluster' : 'cidade'} é um círculo${S.mapMet === 'VAR' ? ` na cor da sua situação em ${esc(rotuloCurto(P[S.sel]))} (contra a mediana ${demais()} dele mesmo); o tamanho acompanha as atividades. Troque a data para ver a situação mudando` : ` na cor ${modo === 'R' ? 'da sua regional' : 'do seu estado'}; o tamanho acompanha ${S.mapMet === 'COM' ? 'as atividades com chamada' : S.mapMet === 'DC' ? 'a dependência' : 'o número de atividades'} de ${esc(rotuloCurto(P[S.sel]))}`}. Escolher o que mostrar também ordena a lista de baixo (a ordenação da lista continua livre).${TOQUE ? ' No celular, arrastar em cima do mapa rola a página; para mexer no mapa, segure meio segundo nele (a borda fica roxa) e toque fora para voltar a rolar.' : ''} Toque numa sigla ou numa linha da lista para filtrar o mapa (toque de novo ou em Ver tudo para voltar); toque num círculo para ver os números.`} />
    </section>
  );
}
