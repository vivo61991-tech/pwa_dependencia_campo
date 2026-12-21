import { D } from '../domain/estado.js';
import { estado } from '../domain/render.js';
import { usarStore } from '../store.js';

// FAB de compartilhar a imagem do painel; só aparece com dados. O clique é ligado em compartilhar.js (ligarCompartilhar).
export default function BotaoCompartilhar() {
  usarStore();
  return (
    <button className="fab" id="fabShare" aria-label="Compartilhar a imagem do painel" title="Compartilhar o painel" hidden={estado.renderizado ? !D : undefined}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="2.6" /><circle cx="6" cy="12" r="2.6" /><circle cx="18" cy="19" r="2.6" /><path d="M8.3 10.8l7.4-4.4M8.3 13.2l7.4 4.4" /></svg></button>
  );
}
