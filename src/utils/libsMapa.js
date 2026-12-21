// Carga sob demanda do mapa: Leaflet (js + css), contorno do Brasil (mapa-base.js) e posições do IBGE (municipios.js).
// Antes eram <script> no index.html e baixavam/liam ~500 KB em toda abertura, mesmo sem abrir o mapa.
// Os endereços e versões são os mesmos de antes (e do sw.js), então a cópia offline continua valendo.
const CSS = 'leaflet.css?v=1.9.4';
const JS_LEAFLET = 'leaflet.js?v=1.9.4';
const JS_DADOS = ['municipios.js?v=1', 'mapa-base.js?v=1'];

const script = src => new Promise((ok, erro) => {
  const s = document.createElement('script');
  s.src = src; s.async = true;
  s.onload = ok; s.onerror = () => { s.remove(); erro(new Error('Falha ao carregar ' + src)); };
  document.head.appendChild(s);
});
const estilo = href => {
  if (document.querySelector('link[data-mapa]')) return;
  const l = document.createElement('link');
  l.rel = 'stylesheet'; l.href = href; l.setAttribute('data-mapa', '1');
  document.head.appendChild(l);
};

export const mapaCarregado = () => typeof L !== 'undefined' && !!window.MAPA_BASE && !!window.MUNICIPIOS_IBGE;

let promessa = null;
export function carregarMapa() {
  if (mapaCarregado()) return Promise.resolve();
  if (!promessa) {
    estilo(CSS);
    promessa = Promise.all([script(JS_LEAFLET), ...JS_DADOS.map(script)])
      .then(() => undefined)
      .catch(e => { promessa = null; throw e; }); // falhou (sem internet e sem cópia): deixa tentar de novo na próxima vez
  }
  return promessa;
}
