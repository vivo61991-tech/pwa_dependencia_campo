/* Dependência de Campo — service worker */
const VERSION = '3.15.2';
const CACHE = 'dc-painel-v' + VERSION;
const CORE = ['./', 'index.html', 'app.js?v=' + VERSION, 'leaflet.js?v=1.9.4', 'municipios.js?v=1', 'mapa-base.js?v=1', 'leaflet.css?v=1.9.4', 'manifest.webmanifest', 'icon-192.png?v=2', 'icon-512.png?v=2', 'icon-maskable-512.png?v=2', 'html2canvas.min.js?v=1.4.1', 'tipos-os.js?v=1'];

// instala mesmo se algum arquivo faltar (um arquivo ausente não pode travar a atualização do app)
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(CORE.map(u =>
    fetch(u, { cache: 'reload' }).then(r => r.ok ? c.put(u, r) : null).catch(() => null)
  ))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
// rede primeiro, sempre conferindo com o servidor; sem rede, usa a última cópia.
// O data.txt não passa por aqui: a cópia offline dele é a última versão VÁLIDA, salva pelo app no IndexedDB.
// As imagens do mapa (de outro endereço) também não passam: o mapa de fundo precisa de internet.
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  if (/\/data\.txt$/.test(url.pathname)) return;
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(res => {
    if (res.ok) { const cp = res.clone(); caches.open(CACHE).then(c => c.put(e.request, cp)); }
    return res;
  }).catch(() => caches.match(e.request).then(r => r || caches.match(e.request, { ignoreSearch: true })).then(r => r || (e.request.mode === 'navigate' ? caches.match('index.html') : Response.error()))));
});
