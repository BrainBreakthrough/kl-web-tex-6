# Блинная книга — PWA

Лабораторная работа № 6 «Создание прогрессивного веб-приложения (PWA)».

Одностраничный сайт-рецепт (текст, изображение, калькулятор порций и чек-лист шагов),
превращённый в устанавливаемое приложение, которое работает без интернета.

## Структура

```
index.html            — страница рецепта; подключены manifest.json и meta theme-color
css/styles.css        — стили
js/main.js            — калькулятор порций, чек-лист, индикатор сети, регистрация SW
images/logo.png       — главная картинка
images/icons/         — иконки 192x192, 512x512, maskable 512x512, apple-touch-icon, favicon
manifest.json         — Web App Manifest (name, short_name, icons, start_url, display, colors, scope)
sw.js                 — Service Worker: precache при install, очистка старых кэшей при activate,
                        стратегия Cache First в fetch
```

## Запуск локально

Service Worker не регистрируется при открытии через `file://`, нужен HTTP-сервер:

```
python -m http.server 8000
```

и открыть http://localhost:8000/.

## Обновление

При изменении любых файлов увеличьте `CACHE_NAME` в `sw.js` (`bliny-pwa-v3` → `bliny-pwa-v4`):
новый воркер создаст новый кэш, а старый удалит в обработчике `activate`.

## Деплой на GitHub Pages

Все пути относительные (`./`, `sw.js`, `manifest.json`), поэтому сайт работает и в подпапке
`https://<user>.github.io/<repo>/`. Settings → Pages → Deploy from a branch → `main` / root.
