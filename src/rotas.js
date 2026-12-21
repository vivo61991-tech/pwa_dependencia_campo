// Rotas (HashRouter): endereço <-> página (S.pg).
export const ROTAS = [
  { caminho: '/painel', pg: 'painel' },
  { caminho: '/localidade', pg: 'mapa' },
  { caminho: '/pesquisa', pg: 'pesq' },
];
export const pgDe = caminho => (ROTAS.find(r => r.caminho === caminho) || ROTAS[0]).pg;
export const caminhoDe = pg => (ROTAS.find(r => r.pg === pg) || ROTAS[0]).caminho;
