import { useEffect } from 'react';
import { STXT } from '../domain/estado.js';
import Html from '../components/Html.jsx';
import { pop, fecharAn, pesquisarOnde } from './popups.js';

// Pop-up de um cartão de análise: resumo, gráfico, legenda e explicação (o conteúdo vem de montarAnalise.js).
export default function PopAnalise() {
  const { tit, st, val, quando, nmE, graf, leg, txt, extra } = pop.an;
  useEffect(() => {
    const tecla = ev => { if (ev.key === 'Escape') fecharAn(); };
    document.addEventListener('keydown', tecla);
    const fx = document.querySelector('#anBg [data-anx]'); if (fx) fx.focus({ preventScroll: true });
    return () => document.removeEventListener('keydown', tecla);
  }, []);
  const aoClicar = ev => {
    ev.stopPropagation();
    if (ev.target === ev.currentTarget || ev.target.closest('[data-anx]')) { fecharAn(); return; }
    if (ev.target.closest('[data-anpq]')) pesquisarOnde();
  };
  return (
    <div className="sheet-bg" id="anBg" onClick={aoClicar}>
      <div className={`sheet adet s-${st}`} role="dialog" aria-modal="true" aria-labelledby="anTit">
        <div className="caltop"><h3 id="anTit">{tit}</h3><button className="calx" data-anx="1">✕ Fechar</button></div>
        <div className="aresumo"><span className={`pill ${st}`}>{STXT[st]}</span><b>{val}</b><span className="aq">{quando}</span></div>
        <div className="aonde">{nmE}</div>
        <Html html={graf} /><Html html={leg} /><div className="atxt"><Html html={txt} /></div><Html html={extra} />
      </div>
    </div>
  );
}
