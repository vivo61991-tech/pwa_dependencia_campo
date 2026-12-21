import { TIPO_NOME, paiDe, escNome, nomeDe } from '../domain/estado.js';

// Faixa larga logo abaixo do título, com o ✕ sempre visível (fica claro num print).
export default function FaixaFiltro({ e, acao }) {
  if (!e) return null;
  const pai = paiDe(e);
  return (
    <button className="filtro" data-act={acao} aria-label={`Tirar o filtro de ${escNome(e)}`}>
      <span className="ft"><small>{TIPO_NOME[e.t]}</small><b>{nomeDe(e)}</b>{pai ? <em>{pai}</em> : null}</span>
      <span className="fx" aria-hidden="true">✕</span>
    </button>
  );
}
