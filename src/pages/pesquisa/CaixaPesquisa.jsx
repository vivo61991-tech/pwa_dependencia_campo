import { useRef } from 'react';
import { S, TIPO_NOME } from '../../domain/estado.js';
import { manter } from '../../domain/render.js';
import Ic from '../../components/Ic.jsx';
import Explica from '../../components/Explica.jsx';
import ResultadosPesquisa from './ResultadosPesquisa.jsx';
import { TIPOS_PQ } from './rotulos.js';
import { avisaBusca, useBusca } from './buscaStore.js';
import { usarStore } from '../../store.js';

const PH = { R: 'Digite o nome da regional', C: 'Digite o nome do cluster', U: 'Digite o estado ou a sigla', M: 'Digite o nome da cidade', E: 'Digite o nome ou o código do escritório', A: 'Digite o código ou o nome do AT' };

// Caixa "Pesquisar": retrátil (fechada fica só o cabeçalho com a lupa). Digitar filtra a lista sem redesenhar a página.
export default function CaixaPesquisa() {
  useBusca();
  // O ícone (i) de ajuda só é decidido quando a página inteira é desenhada (como no original): digitar atualiza a lista de
  // resultados, mas não faz o (i) sumir ou aparecer.
  const versao = usarStore(), decisao = useRef({ versao: -1, explica: false });
  if (decisao.current.versao !== versao) decisao.current = { versao, explica: !S.pq && !S.pqAberta };
  const t = S.pqTipo, ph = PH[t];
  if (!S.pqCaixa) {
    return (
      <section className="card fech" id="cPesq">
        <button className="ch pqab" data-act="pqabre" aria-expanded="false" aria-label="Abrir a pesquisa"><h2>Pesquisar</h2><span className="lupa"><Ic n="lupa" /></span></button>
      </section>
    );
  }
  const aoDigitar = ev => { S.pqTexto = ev.target.value; S.pqAberta = true; avisaBusca(); };
  const aoFocar = () => { S.pqAberta = true; avisaBusca(); };
  const aoTeclar = ev => {
    if (ev.key === 'Enter') { const f = document.querySelector('#resBox [data-pq]'); if (f) f.click(); }
    if (ev.key === 'Escape') { ev.target.blur(); manter(() => { S.pqAberta = false; }); }
  };
  return (
    <section className="card" id="cPesq">
      <div className="ch"><button className="pqab" data-act="pqfecha" aria-expanded="true" aria-label="Fechar a pesquisa"><h2>Pesquisar</h2></button><button className="pqx" data-act="pqfecha" aria-label="Fechar a pesquisa sem mudar nada" title="Fechar">✕</button></div>
      <div className="tipos" role="tablist" aria-label="O que pesquisar">
        {TIPOS_PQ.map(x => <button key={x} data-pqtipo={x} className={t === x ? 'on' : ''} aria-pressed={t === x}>{TIPO_NOME[x]}</button>)}
      </div>
      <div className="busca">
        <Ic n="lupa" />
        <input id="qBusca" type="search" inputMode="search" autoComplete="off" placeholder={ph} value={S.pqTexto} aria-label={ph} onChange={aoDigitar} onFocus={aoFocar} onKeyDown={aoTeclar} />
        {S.pqTexto ? <button className="limpa" data-act="pqlimpa" aria-label="Apagar a pesquisa">✕</button> : null}
      </div>
      <div id="resBox">{S.pqAberta ? <ResultadosPesquisa /> : null}</div>
      {decisao.current.explica ? <Explica id="pq" html="Escolha o tipo e digite: a lista vai filtrando. Sem nada escolhido, a análise abaixo mostra todas as regionais." /> : null}
    </section>
  );
}
