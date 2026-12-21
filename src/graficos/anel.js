// Anel da Dependência na página Pesquisa: o arco preenchido é o valor; a marca é a mediana. app.js linhas 1084-1088.
import { COR } from '../domain/estado.js';
import { n1 } from '../utils/formatacao.js';

export function anelDependencia(dc, med, st) {
    const hi = Math.max(.05, Math.ceil(Math.max(dc || 0, med || 0) * 1.6 * 20) / 20), R = 46, C = 2 * Math.PI * R;
    const fr = dc == null ? 0 : Math.min(1, dc / hi), ang = med == null ? null : Math.min(1, med / hi) * 360 - 90;
    const mk = ang == null ? '' : `<line x1="${60 + (R - 9) * Math.cos(ang * Math.PI / 180)}" y1="${60 + (R - 9) * Math.sin(ang * Math.PI / 180)}" x2="${60 + (R + 9) * Math.cos(ang * Math.PI / 180)}" y2="${60 + (R + 9) * Math.sin(ang * Math.PI / 180)}" stroke="#1f1530" stroke-width="2.4" stroke-linecap="round"/>`;
    const anel = `<svg class="anel" viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="${R}" fill="none" stroke="#f0ebf5" stroke-width="12"/><circle cx="60" cy="60" r="${R}" fill="none" stroke="${COR[st]}" stroke-width="12" stroke-linecap="round" stroke-dasharray="${C * fr} ${C}" transform="rotate(-90 60 60)"/>${mk}<text x="60" y="58" text-anchor="middle" font-size="21" font-weight="800" fill="#1f1530">${dc == null ? '—' : n1(dc)}</text><text x="60" y="76" text-anchor="middle" font-size="10.5" font-weight="700" fill="#9a90a8">% dep.</text></svg>`;
  return anel;
}
