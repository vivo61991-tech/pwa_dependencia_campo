import { createElement, Fragment, useMemo } from 'react';

// Transforma um trecho de HTML (texto) em elementos React de verdade, SEM elemento extra em volta.
// Usado onde o original montava o trecho em string: ícones SVG, variações (▲/▼), desenho dos gráficos e textos
// explicativos. Os elementos nascem do mesmo HTML, então tags, classes, atributos e textos ficam idênticos.
const BOOL = new Set(['hidden', 'disabled', 'checked', 'selected', 'open']);
const ESPECIAIS = { class: 'className', for: 'htmlFor', tabindex: 'tabIndex', colspan: 'colSpan', rowspan: 'rowSpan' };

function estilo(txt) {
  const o = {};
  for (const par of txt.split(';')) {
    const i = par.indexOf(':'); if (i < 0) continue;
    const k = par.slice(0, i).trim(), v = par.slice(i + 1).trim(); if (!k) continue;
    o[k.startsWith('--') ? k : k.replace(/-([a-z])/g, (_, c) => c.toUpperCase())] = v;
  }
  return o;
}
function props(el) {
  const p = {};
  for (const a of el.attributes) {
    let k = a.name;
    if (k === 'style') { p.style = estilo(a.value); continue; }
    if (BOOL.has(k)) { p[k] = true; continue; }
    if (ESPECIAIS[k]) k = ESPECIAIS[k];
    else if (!k.startsWith('data-') && !k.startsWith('aria-')) k = k.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
    p[k] = a.value;
  }
  return p;
}
function nodo(n) {
  if (n.nodeType === 3) return n.nodeValue;
  if (n.nodeType !== 1) return null;
  return createElement(n.localName, props(n), ...Array.from(n.childNodes).map(nodo));
}
export function htmlParaReact(html) {
  const t = document.createElement('template');
  t.innerHTML = html;
  return Array.from(t.content.childNodes).map(nodo);
}
export default function Html({ html }) {
  const filhos = useMemo(() => htmlParaReact(html || ''), [html]);
  return createElement(Fragment, null, ...filhos);
}
