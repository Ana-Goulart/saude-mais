/* =========================================================
   Saúde+ — service worker (permite instalar o app e abrir sem internet)

   COMO ATUALIZAR: ao publicar uma versão nova, troque CACHE_VERSION
   (ex.: 'v1' -> 'v2'). O navegador apaga o cache antigo sozinho.

   Estratégia:
   - HTML, JS, JSON e CSS: "network first" (busca na internet primeiro,
     assim você sempre vê a versão mais nova; sem internet, usa a cópia salva).
   - Imagens/ícones: "cache first" (mais rápido; quase nunca mudam).
   - API (pasta /api/): "network only" — o service worker NÃO mexe nesses
     pedidos e nunca os guarda (o PHP também manda Cache-Control: no-store).
     Sem internet, o site usa as cópias salvas de data/unidades.json e
     data/noticias.json e avisa "Dados de demonstração".
   ========================================================= */
const CACHE_VERSION = 'v11'; // v11: nova logo (ícone em quadrado branco) e visual mais compacto
const CACHE_NAME = 'saudemais-' + CACHE_VERSION;

const ARQUIVOS_BASE = [
  './',
  'index.html',
  'manifest.json',
  'assets/css/style.css',
  'assets/js/i18n.js',
  'assets/js/comum.js',
  'assets/js/cidades.js',
  'assets/js/dados.js',
  'assets/js/movimento.js',
  'assets/js/unidades.js',
  'assets/js/triagem.js',
  'assets/js/onde-ir.js',
  'assets/js/voz.js',
  'assets/js/acessibilidade.js',
  'assets/js/cartoes.js',
  'assets/js/clima.js',
  'assets/js/noticias.js',
  'assets/js/painel.js',
  'assets/js/app.js',
  'data/unidades.json',
  'data/noticias.json',
  'i18n/idiomas.json',
  'i18n/pt.json',
  'i18n/en.json',
  'i18n/es.json',
  'i18n/fr.json',
  'i18n/ht.json',
  'icons/icon.svg',
  'icons/icon-192.png',
  'icons/icon-512.png'
];

self.addEventListener('install', function (evento) {
  evento.waitUntil(
    caches.open(CACHE_NAME)
      .then(function (cache) { return cache.addAll(ARQUIVOS_BASE); })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (evento) {
  evento.waitUntil(
    caches.keys()
      .then(function (nomes) {
        return Promise.all(nomes
          .filter(function (n) { return n.startsWith('saudemais-') && n !== CACHE_NAME; })
          .map(function (n) { return caches.delete(n); }));
      })
      .then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (evento) {
  const pedido = evento.request;
  if (pedido.method !== 'GET') return;

  const url = new URL(pedido.url);
  if (url.origin !== self.location.origin) return; // outros sites: não mexe
  if (url.pathname.includes('/api/')) return;      // API: sempre direto da internet

  const redePrimeiro = pedido.mode === 'navigate' ||
    url.pathname.endsWith('/') ||
    /\.(html|js|json|css)$/.test(url.pathname);

  evento.respondWith(redePrimeiro ? buscarRedePrimeiro(pedido) : buscarCachePrimeiro(pedido));
});

async function buscarRedePrimeiro(pedido) {
  const cache = await caches.open(CACHE_NAME);
  try {
    const resposta = await fetch(pedido, { cache: 'no-cache' });
    if (resposta.ok) cache.put(pedido, resposta.clone());
    return resposta;
  } catch (erro) {
    const salvo = await cache.match(pedido, { ignoreSearch: true });
    if (salvo) return salvo;
    if (pedido.mode === 'navigate') return cache.match('index.html');
    throw erro;
  }
}

async function buscarCachePrimeiro(pedido) {
  const cache = await caches.open(CACHE_NAME);
  const salvo = await cache.match(pedido);
  if (salvo) return salvo;
  const resposta = await fetch(pedido);
  if (resposta.ok) cache.put(pedido, resposta.clone());
  return resposta;
}
