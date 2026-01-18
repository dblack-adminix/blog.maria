# DATABASE

Код работы с БД в репозитории отсутствует. Сейчас данные хранятся статически в `src/data/posts.ts`.

Предлагаемая модель (PostgreSQL):
- `posts`  
  - `id` (slug, pk)  
  - `title`  
  - `city`  
  - `country` (если пойдём шире России)  
  - `category` (enum)  
  - `date` (date)  
  - `read_time` (string/int)  
  - `excerpt`  
  - `content` (text/json)  
  - `tags` (text[])  
  - `facts` (jsonb)  
  - `cover_from`, `cover_to` (gradient colors)  
  - `image_url`, `image_alt`  
  - `created_at`, `updated_at`

- `users`  
  - `id` (uuid)  
  - `email` (unique)  
  - `password_hash`  
  - `name`  
  - `role` (user/admin)  
  - `created_at`

- `sessions` (или JWT)  
  - `user_id`, `token`, `expires_at`

- `comments`  
  - `id` (uuid)  
  - `post_id` (fk posts)  
  - `user_id` (fk users)  
  - `text`  
  - `created_at`

- `authors` (опционально)  
  - `id`, `name`, `bio`, `avatar_url`, `links`

- `cities`/`locations` (опционально)  
  - `id`, `name`, `country`, `region`, `lat`, `lng`

Связи:
- `posts.author_id -> authors.id`
- `posts.city_id -> cities.id` (если добавим нормализацию)

Миграции/ORM:
- При появлении backend выбрать инструмент (Prisma/Drizzle/Knex) и вести миграции в `/server/db/migrations`.
