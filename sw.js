// Имя версии кэша: при изменении файлов сайта увеличиваем номер (v2, v3, ...),
// тогда новый SW создаст новый кэш, а старый будет удалён при активации.
const CACHE_NAME = 'bliny-pwa-v3';

// Ресурсы, необходимые для работы офлайн (пути относительно sw.js)
const STATIC_ASSETS = [
  './',
  './index.html',
  './css/styles.css',
  './js/main.js',
  './images/logo.png',
  './manifest.json',
  './images/icons/icon-192.png',
  './images/icons/icon-512.png',
  './images/icons/maskable-512.png',
  './images/icons/apple-touch-icon.png',
  './images/icons/favicon.png'
];

// 1. Установка: заранее кладём статику в кэш
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      // cache: 'reload' — берём свежие файлы с сервера, минуя HTTP-кэш браузера
      .then(cache => cache.addAll(STATIC_ASSETS.map(url => new Request(url, { cache: 'reload' }))))
      .then(() => self.skipWaiting()) // сразу переходим к активации
  );
});

// 2. Активация: удаляем кэши старых версий
self.addEventListener('activate', event => {
  const validCaches = [CACHE_NAME];
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys.filter(key => !validCaches.includes(key)).map(key => caches.delete(key))
      ))
      .then(() => self.clients.claim()) // берём под контроль уже открытые вкладки
  );
});

// 3. Перехват запросов: стратегия Cache First
self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET') return; // POST и т. п. не кэшируем

  event.respondWith(
    caches.match(request, { ignoreSearch: request.mode === 'navigate' }).then(cached => {
      if (cached) return cached;                 // есть в кэше — отдаём сразу

      return fetch(request)                      // нет — идём в сеть
        .then(response => {
          // успешные ответы своего сайта докладываем в кэш на будущее
          if (response.ok && new URL(request.url).origin === self.location.origin) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => {
          // сети нет и в кэше пусто: для навигации отдаём главную страницу
          if (request.mode === 'navigate') return caches.match('./index.html');
          return Response.error();
        });
    })
  );
});
