/* Dependência de Campo — service worker (4.0.1)
   Estratégias (antes era "rede primeiro, sempre" para tudo, e sem limite de espera):
   - index.html / navegação ........ rede primeiro, mas só espera 4 s; passou disso (rede ruim), abre a cópia guardada.
   - /assets/* (nome com hash) ..... cópia primeiro: o nome muda quando o conteúdo muda, então nunca fica velho.
   - demais arquivos do app ........ cópia primeiro e atualiza em segundo plano (leaflet, ícones, manifest...).
   - data.txt e outros endereços ... não passam por aqui (o app guarda a última versão VÁLIDA do data.txt no IndexedDB). */
const VERSION = '4.0.1';
const PREFIXO = 'dc-painel-v';
const CACHE = PREFIXO + VERSION;
const ESPERA_REDE_MS = 4000;
// arquivos soltos do app (public/). O de dentro de assets/ é descoberto lendo o index.html, na instalação.
const CORE = ['./', 'index.html', 'leaflet.js?v=1.9.4', 'municipios.js?v=1', 'mapa-base.js?v=1', 'leaflet.css?v=1.9.4', 'manifest.webmanifest', 'icon-192.png?v=2', 'icon-512.png?v=2', 'icon-maskable-512.png?v=2', 'html2canvas.min.js?v=1.4.1', 'tipos-os.js?v=1'];

// grava na cópia; se o evento já terminou (resposta tardia), a gravação segue mesmo assim
const guardar = (e, c, req, res) => {
  if (!res || !res.ok) return;
  const p = c.put(req, res.clone()).catch(() => {});
  try { e.waitUntil(p); } catch (_) { /* evento já encerrado */ }
};

// instala mesmo se algum arquivo faltar (um arquivo ausente não pode travar a atualização do app)
self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    const baixa = u => fetch(u, { cache: 'reload' }).then(r => (r.ok ? c.put(u, r.clone()).then(() => r) : null)).catch(() => null);
    const [, indice] = await Promise.all([Promise.all(CORE.slice(2).map(baixa)), baixa('index.html')]);
    // os arquivos com hash (assets/index-XXXX.js e .css) que o index.html usa: guardados já na instalação, para abrir offline na 1ª vez
    if (indice) {
      try {
        const html = await indice.text();
        const achados = new Set();
        for (const m of html.matchAll(/(?:src|href)=["']([^"']*assets\/[^"']+)["']/g)) achados.add(new URL(m[1], self.registration.scope).href);
        await Promise.all([...achados].map(baixa));
      } catch (_) { /* sem isso, os arquivos entram na cópia na primeira vez que forem usados */ }
    }
    await baixa('./');
    await self.skipWaiting();
  })());
});

// só mexe nas cópias do próprio painel (dc-painel-v…); cópias de outros apps no mesmo endereço ficam como estão
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith(PREFIXO) && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

async function redePrimeiro(e, req) {
  const c = await caches.open(CACHE);
  const rede = fetch(req, { cache: 'no-cache' }).then(res => { guardar(e, c, req, res); return res; }).catch(() => null);
  const limite = new Promise(ok => setTimeout(() => ok(null), ESPERA_REDE_MS));
  const res = await Promise.race([rede, limite]);
  if (res) return res;
  // sem rede, ou rede lenta demais: usa a última cópia (a requisição segue e atualiza a cópia quando chegar)
  const copia = (await c.match(req)) || (await c.match(req, { ignoreSearch: true })) || (req.mode === 'navigate' ? (await c.match('index.html')) || (await c.match('./')) : null);
  if (copia) return copia;
  return (await rede) || Response.error();
}

async function copiaPrimeiro(e, req) {
  const c = await caches.open(CACHE);
  const copia = await c.match(req);
  if (copia) return copia;
  try { const res = await fetch(req); guardar(e, c, req, res); return res; }
  catch (_) { return (await c.match(req, { ignoreSearch: true })) || Response.error(); }
}

async function copiaEAtualiza(e, req) {
  const c = await caches.open(CACHE);
  const copia = await c.match(req);
  const rede = fetch(req, { cache: 'no-cache' }).then(res => { guardar(e, c, req, res); return res; }).catch(() => null);
  if (copia) { try { e.waitUntil(rede); } catch (_) {} return copia; }
  return (await rede) || (await c.match(req, { ignoreSearch: true })) || Response.error();
}

self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  if (/\/data\.txt$/.test(url.pathname)) return;
  if (req.mode === 'navigate' || /\/(index\.html)?$/.test(url.pathname)) { e.respondWith(redePrimeiro(e, req)); return; }
  if (/\/assets\//.test(url.pathname)) { e.respondWith(copiaPrimeiro(e, req)); return; }
  e.respondWith(copiaEAtualiza(e, req));
});
