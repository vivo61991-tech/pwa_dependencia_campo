import { S } from '../domain/estado.js';

// Ícone "i" que abre/fecha o texto explicativo (estado em S.info). O texto vem pronto, como HTML.
export default function Explica({ id, html }) {
  const ab = S.info.has(id);
  return (
    <div className={'info' + (ab ? ' ab' : '')}>
      <button className={'ib' + (ab ? ' on' : '')} data-info={id} aria-expanded={ab} aria-label={(ab ? 'Fechar' : 'Abrir') + ' a explicação'} title={(ab ? 'Fechar' : 'Ver') + ' a explicação'}>i</button>
      {ab && <div className="hint dobra" dangerouslySetInnerHTML={{ __html: html }} />}
    </div>
  );
}
