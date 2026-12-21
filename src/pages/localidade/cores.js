// Cores dos grupos do mapa: paleta por regional e cor por estado (vizinhos nunca repetem). app.js linhas 850-869.
import { DIM } from '../../domain/estado.js';
import { SEM_REGIONAL } from '../../utils/regras.js';

export const PALETA = ['#642A90', '#EC357D', '#FF9901', '#5f8a12', '#0164C9', '#00A3A3', '#B5179E', '#8a5a00', '#3949AB', '#C2185B', '#00897B', '#E65100', '#6D4C41'];
// estados que fazem divisa: na visão por estado, dois vizinhos nunca ficam com a mesma cor
export const DIVISA = { AC: 'AM RO', AL: 'PE SE BA', AP: 'PA', AM: 'AC RO MT PA RR', BA: 'SE AL PE PI TO GO MG ES', CE: 'RN PB PE PI', DF: 'GO MG', ES: 'BA MG RJ', GO: 'DF MG BA TO MT MS', MA: 'PI TO PA', MT: 'RO AM PA TO GO MS', MS: 'MT GO MG SP PR', MG: 'BA ES RJ SP MS GO DF', PA: 'AP RR AM MT TO MA', PB: 'RN CE PE', PR: 'SP MS SC', PE: 'PB CE PI BA AL', PI: 'MA CE PE BA TO', RJ: 'ES MG SP', RN: 'CE PB', RS: 'SC', RO: 'AC AM MT', RR: 'AM PA', SC: 'PR RS', SP: 'MG RJ PR MS', SE: 'AL BA', TO: 'MA PI BA GO MT PA' };
export const PAL_UF = ['#642A90', '#EC357D', '#FF9901', '#5f8a12', '#0164C9', '#00A3A3', '#8a5a00', '#B5179E'];
export let COR_UF = null;
export function coresUF() {
  if (COR_UF) return COR_UF;
  const viz = u => (DIVISA[u] || '').split(' ').filter(Boolean);
  const ufs = Object.keys(DIVISA).sort((a, b) => viz(b).length - viz(a).length || a.localeCompare(b));
  const m = new Map();
  for (const u of ufs) { const usadas = new Set(viz(u).map(v => m.get(v))); m.set(u, PAL_UF.find(c => !usadas.has(c)) || PAL_UF[0]); }
  return (COR_UF = m);
}
export const corDe = modo => {
  if (modo === 'U') { const m = coresUF(); return k => m.get(k) || '#9a90a8'; }
  const chaves = Object.keys(DIM[modo]).filter(k => k !== SEM_REGIONAL).sort((a, b) => a.localeCompare(b, 'pt-BR'));
  const m = new Map(chaves.map((k, i) => [k, PALETA[i % PALETA.length]]));
  return k => m.get(k) || '#9a90a8';
};
