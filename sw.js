/**
 * Service worker de Navegador Emocional (fase 5): permite usar la app sin conexion.
 *
 * Estrategia "primero la red": si hay conexion se sirve siempre lo publicado (asi
 * los cambios del catalogo y de la app llegan al instante durante la revision) y
 * se guarda una copia; sin conexion se sirve la ultima copia guardada.
 *
 * Al instalarse precarga los archivos de la app. Para forzar una precarga nueva
 * (por ejemplo, si se agrega un archivo), subir VERSION: al activarse, la version
 * nueva borra los caches anteriores.
 */
const VERSION = 'nave-emo-v3';

/** Archivos que se precargan para que la app abra sin conexion desde el primer uso. */
const ARCHIVOS = [
  './',
  'index.html',
  'manifest.webmanifest',
  'css/app.css',
  'fonts/figtree-latin.woff2',
  'icons/icono-192.png',
  'icons/icono-512.png',
  'icons/icono-maskable-512.png',
  'data/catalogo.json',
  'js/app.js',
  'js/almacen.js',
  'js/catalogo.js',
  'js/cronometro.js',
  'js/motor.js',
  'js/navegacion.js',
  'js/recomendador.js',
  'js/revision.js',
  'js/util.js',
  'js/vistas.js',
  'pruebas.html',
  'js/pruebas.js'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(ARCHIVOS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(claves => Promise.all(claves.filter(k => k !== VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

/**
 * Primero la red; si falla, la copia guardada. Una navegacion sin copia propia
 * recibe index.html. Solo se atienden pedidos GET del mismo origen.
 * El pedido a la red va con cache 'no-cache': el navegador revalida con el
 * servidor en lugar de usar su cache HTTP, que podia mezclar modulos JS nuevos
 * con viejos (GitHub Pages permite guardarlos 10 minutos). Se pide por URL porque
 * un Request de navegacion no se puede copiar con otras opciones.
 */
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(
    fetch(req.url, {cache: 'no-cache'})
      .then(resp => {
        if (resp.ok) {
          const copia = resp.clone();
          caches.open(VERSION).then(c => c.put(req, copia));
        }
        return resp;
      })
      .catch(async () => {
        const guardada = await caches.match(req, {ignoreSearch: true});
        if (guardada) return guardada;
        if (req.mode === 'navigate') return caches.match('index.html');
        return new Response('Sin conexión y sin copia guardada de este archivo.', {status: 503, headers: {'Content-Type': 'text/plain; charset=utf-8'}});
      })
  );
});
