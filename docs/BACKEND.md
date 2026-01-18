# BACKEND

## Текущее состояние
- Добавлен минимальный Express API в `server/index.js`.
- Данные подхватываются из `server/data/posts.json` (копия фронтовых постов).
- Endpoint'ы:
  - `GET /health` — статус.
  - `GET /api/posts` — список постов.
  - `GET /api/posts/:id` — деталь поста.
  - `GET /api/posts/:id/comments` — комментарии к посту.
  - `POST /api/posts/:id/comments` — создать комментарий (требует auth).
  - `POST /api/auth/register` — регистрация (демо, без хеша).
  - `POST /api/auth/login` — вход (демо).
  - `GET /api/me` — профиль текущего пользователя.
  - `GET /api/admin/stats` — статистика (role=admin).
- Порт по умолчанию: `5178` (env `PORT`).

## Ограничения
- PostgreSQL не подключён; используется SQLite (better-sqlite3) локально.
- Пароли хэшируются (pbkdf2), но нет политики сложности/ограничений.
- Нет DTO/валидации/логирования/трассировки.
- Auth — через токен в заголовке `x-auth-token` без refresh/cookies.
- Нет SSR или генерации OG-изображений.

## План развития
- Вынести сервер в отдельный пакет (`/server`), добавить миграции и модель данных.
- Подключить ORM/Query Builder (Prisma/Drizzle/Knex) к PostgreSQL.
- Ввести DTO/валидацию (zod/yup) и единый формат ошибок.
- Добавить auth/админку и кэширование (Redis) при росте нагрузки.
- Генерировать sitemap/OG и отдавать стабильные статики с CDN.
