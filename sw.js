// Service worker: deixa o app funcionando offline.
// Ao mudar qualquer arquivo do app, aumente VERSAO para os usuários receberem a atualização.
const VERSAO = 'caderno-v15';
const ARQUIVOS = [
  './',
  'index.html',
  'manifest.webmanifest',
  'css/style.css',
  'css/aws.css',
  'css/quiz.css',
  'css/advento.css',
  'css/digitar.css',
  'js/util.js',
  'js/sync.js',
  'js/modulos/porcentagem.js',
  'js/app.js',
  'js/cobrinha-arte.js',
  'js/cobrinha.js',
  'js/aws/conteudo.js',
  'js/aws/questoes-d1.js',
  'js/aws/questoes-d2.js',
  'js/aws/questoes-d3.js',
  'js/aws/questoes-d4.js',
  'js/aws/app.js',
  'js/quiz/perguntas.js',
  'js/quiz/app.js',
  'js/advento.js',
  'js/digitar.js',
  'js/rotas.js',
  'js/pomodoro.js',
  'js/pwa.js',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/maskable-512.png',
  'icons/apple-touch-icon.png',
  'icons/favicon-32.png',
  'icons/icone.svg'
];
const FONTES = 'caderno-fontes';

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSAO).then(c => c.addAll(ARQUIVOS)));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(chaves => Promise.all(chaves.filter(k => k !== VERSAO && k !== FONTES).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// A página pede para ativar a nova versão quando o usuário clica em "Atualizar".
self.addEventListener('message', e => {
  if (e.data === 'atualizar') self.skipWaiting();
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // Fontes do Google: usa a cópia guardada e atualiza em segundo plano.
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    e.respondWith(caches.open(FONTES).then(async c => {
      const guardada = await c.match(req);
      const rede = fetch(req).then(r => { if (r.ok || r.type === 'opaque') c.put(req, r.clone()); return r; }).catch(() => guardada);
      return guardada || rede;
    }));
    return;
  }

  if (url.origin !== location.origin) return;

  // Arquivos do app: primeiro o cache (abre na hora, funciona offline).
  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then(r => r ||
      fetch(req).catch(() => req.mode === 'navigate' ? caches.match('index.html') : Response.error()))
  );
});
