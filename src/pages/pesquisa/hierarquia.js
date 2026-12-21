// Hierarquia para o cartão "mais crítico": que nível vem logo abaixo do recorte escolhido. app.js linhas 1188-1237, sem alteração de lógica.
import { D, P, FIL, DIM, SEP, nomeDe, prodOk, linhaNoFiltro } from '../../domain/estado.js';
import { SEM_REGIONAL } from '../../utils/regras.js';

export const CHAVE_DE = {
  R: L => L[2] || SEM_REGIONAL, C: L => (L[2] || SEM_REGIONAL) + SEP + (L[3] || SEM_REGIONAL), U: L => L[4] || SEM_REGIONAL,
  M: L => (L[4] || SEM_REGIONAL) + SEP + (L[6] || SEM_REGIONAL), E: L => L[7] || L[8] || null, A: L => L[1] ? L[0] + SEP + L[1] : null
};
// soma, num período, as atividades de cada recorte do tipo T que estão DENTRO do recorte e (e nulo = tudo)
export function filhosNo(p, e, T) {
  const out = {}, fe = e ? CHAVE_DE[e.t] : null, ft = CHAVE_DE[T];
  const f = FIL, TT = D.tipos && (f.t || f.p) ? D.tipos : null, ok = TT ? prodOk(f.p) : null;   // segue os filtros de rede, tipo e produto
  for (const [s0, e0] of (p.rg || [p.r])) for (let i = s0; i < e0; i++) {
    const L = D.locs[D.rl[i]];
    if (fe && fe(L) !== e.k) continue;
    const k = ft(L); if (!k) continue;
    const ac = linhaNoFiltro(i, f, TT, ok); if (!ac) continue;
    const x = out[k] || (out[k] = { a: 0, c: 0 }); x.a += ac[0]; x.c += ac[1];
  }
  return out;
}
export const TIT_FILHO = { R: 'Regional mais crítica', C: 'Cluster mais crítico', M: 'Cidade mais crítica', E: 'Escritório (ES) mais crítico', A: 'Área telefônica (AT) mais crítica' };
// ES e AT aparecem com a sigla e o nome (o pessoal conhece mais pela sigla)
export function rotFilho(e) {
  const d = DIM[e.t][e.k] || {};
  if (e.t === 'E') return d.cod && d.nome && d.nome !== d.cod ? `${d.cod} · ${d.nome}` : (d.nome || e.k);
  return nomeDe(e);
}
// próximo nível: o primeiro da lista que tenha pelo menos 2 itens para comparar.
// SP tem ES/AT; fora de SP o mínimo é a cidade. Um nível com 1 item só (ex.: cluster com um único
// escritório) é pulado e desce para o seguinte, senão o cartão compararia o item com ele mesmo.
export const ORDEM_FILHO = { R: ['C', 'E', 'A', 'M'], U: ['M', 'A'], C: ['E', 'A', 'M'], E: ['A'], M: ['A'], A: [] };
export function tipoFilho(e, ate) {
  if (!e) return 'R';
  for (const T of ORDEM_FILHO[e.t] || []) {
    const f = filhosNo(P[ate], e, T); const ks = Object.keys(f).filter(k => k !== SEM_REGIONAL);
    if (ks.length >= 2) return T;
  }
  return null;
}
