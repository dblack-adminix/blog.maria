# DEV (локальный запуск)

## Предварительно
- Node.js 18+ (рекомендуется 20).
- npm (или pnpm/yarn — адаптируйте команды).

## Установка
```bash
npm install
```

## Скрипты
- `npm run dev` - dev-сервер Vite (`http://localhost:5173` по умолчанию; у нас используется 5177).
- `npm run server` - запуск Express API (порт по умолчанию 5178).
- `npm run server:dev` - запуск Express API с авто-перезапуском по изменениям (Node `--watch`).
- `npm run dev:full` - параллельно сервер + фронт (npm-run-all).
- `npm run build` - прод-сборка.
- `npm run preview` - предпросмотр сборки.
- `npm run typecheck` - проверка типов.

## Авто-перезапуск (рекомендуется)
Если Vite или API падают, удобнее запускать их через цикл перезапуска:
```powershell
powershell -ExecutionPolicy Bypass -File scripts/dev-loop.ps1
```
Логи: `scripts/logs`.

## Переменные окружения
- `VITE_SITE_URL` - базовый URL для SEO/canonical (например, `https://blog.example.com`).
- `VITE_FORMSPREE_URL` - endpoint для отправки формы контактов (если пустой, форма работает в демо-режиме).
- `VITE_API_URL` - базовый URL API (по умолчанию используется same-origin + Vite proxy).
- `PORT` - порт для Express API (по умолчанию 5178).
- `DB_PATH` (необязательно) - путь к SQLite-базе (по умолчанию `server/data/blog.db`).

## Статика
- `public/robots.txt`, `public/sitemap.xml` - обновите домен.
- `public/og-default.svg` — общая OG-картинка; можно заменить на брендированную.

## Tailwind
- Конфиг: `tailwind.config.cjs`.
- Глобальные стили: `src/index.css`.

## Запуск в сети/туннель
- Dev-сервер можно поднять с `--host 0.0.0.0 --port 5177`.
- Для внешнего доступа использовался `cloudflared` (одноразовые URL `*.trycloudflare.com`).
