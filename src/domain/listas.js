// Ordenação das listas (Regionais › Clusters · Estados › Cidades). app.js linhas 777-781, sem alteração de lógica.
import { S, dcDe } from './estado.js';
// ordena por atividades, com chamada ou Dependência; S.dir = -1 (maior primeiro) ou 1 (menor primeiro)
export function ordenar(l) {
  const chave = x => S.ord === 'DC' ? (dcDe(x.v) ?? -1) : S.ord === 'COM' ? x.v.c : x.v.a;
  return l.sort((a, b) => (a.fixo - b.fixo) || S.dir * (chave(a) - chave(b)) || b.v.a - a.v.a || a.nome.localeCompare(b.nome, 'pt-BR'));
}
export const maxDe = l => S.ord === 'DC' ? Math.max(0, ...l.map(x => dcDe(x.v) ?? 0)) : S.ord === 'COM' ? Math.max(0, ...l.map(x => x.v.c)) : Math.max(0, ...l.map(x => x.v.a));
