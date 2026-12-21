import { S, D, P, DIM, sta, mediana, agg } from './domain/estado.js';
import { processar } from './utils/dados.js';
import { APP_VERSION } from './versao.js';
import { iniciar } from './domain/carga.js';
import { irPara, ligarRota, ligarVoltar } from './domain/navegacao.js';
import { semForcar } from './store.js';
import { ligarEventos } from './eventos.js';
import { ligarCompartilhar } from './compartilhar.js';
import { MAP, MAPMK } from './pages/localidade/mapa.js';
import { coresUF } from './pages/localidade/cores.js';

let ligado = false;

// Liga o painel (uma vez só, depois que a casca está no DOM). pagina = página da rota; aoMudarPagina avisa a rota.
export function iniciarPainel({ pagina, aoMudarPagina }) {
  if (ligado) return;
  ligado = true;
  S.pg = pagina || 'painel';
  ligarRota(aoMudarPagina);
  ligarEventos();
  ligarCompartilhar();
  ligarVoltar();
  // exposto só para os testes automáticos
  window.DCPainel = { versao: APP_VERSION, processar, mediana, sta, estado: () => ({ D, S, P, DIM }), coresUF: () => coresUF(), agg: p => agg(p), mostrar: mostrarPagina, mapa: () => MAP, marcadores: () => MAPMK };
  if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => {});
  iniciar();
}

// A rota mudou (link direto, # digitado, voltar do navegador): a página do painel acompanha. Chamado de dentro de um efeito.
export function mostrarPagina(pg) {
  if (!ligado || S.pg === pg) return;
  semForcar(() => irPara(pg, true));
}
