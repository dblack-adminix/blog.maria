# Архитектура

## Обзор
- Клиентское SPA на Vite/React/TS.
- Роутер: React Router v6 (`BrowserRouter` в `src/main.tsx`, маршруты в `src/App.tsx`).
- Макет: общий `Header` + `Footer`; контент страниц внутри `<main>`.
- Данные: статический файл `src/data/posts.ts` — выступает как простой in-memory storage.
- Стили: Tailwind (`src/index.css` задаёт глобальные базовые стили, шрифты и эффекты).
- SEO: утилита `setSEO` обновляет `<title>` и OG/Twitter мета-теги.

## Основные сущности
- Post (id, title, city, date, readTime, category, tags, excerpt, content[], facts[], image, cover).
- Маршруты/страницы:
  - `/` — `Home` с промо, ценностями, витриной постов.
  - `/blog` — `BlogList` с поиском, фильтрами, сортировкой и lazy карточками.
  - `/blog/:id` — `BlogPost` (контент + чеклист + факты).
  - `/about` — `About` (принципы, автор, FAQ, карта городов).
  - `/contacts` — `Contacts` (контакты + форма с Formspree endpoint).

## Потоки данных
- `posts.ts` → потребляется `Home`, `BlogList`, `BlogPost`.
- `setSEO` → вызывается на страницах для динамического SEO.
- `formatDate` → единый формат дат для карточек/страниц.

## Интеграции/заглушки
- Контактная форма отправляет POST на `VITE_FORMSPREE_URL` (если не задан — демо-режим).
- Нет Express/PostgreSQL в репозитории; backend считается внешним/будущим.

