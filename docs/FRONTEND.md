# FRONTEND

## Стек
- React 18 (SPA)
- TypeScript (strict)
- React Router v6
- Tailwind CSS (custom base стили)
- Vite

## Структура
- `src/main.tsx` — точка входа, `BrowserRouter` с future-флагами.
- `src/App.tsx` — маршруты, общая сетка.
- `src/components/`
  - `Header` — навигация, мобильное меню.
  - `Footer` — подвал с текстом.
  - `PostCard` — карточка поста (изображение, категория, мета, теги).
- `src/pages/`
  - `Home` — hero, ценности, витрина постов (top-3).
  - `BlogList` — поиск, фильтр по тегу и городу, сортировка (новые/старые/город), “показать ещё”.
  - `BlogPost` — контент статьи, факты, чеклист, копирование ссылки, SEO.
  - `About` — принципы, автор, FAQ, карта городов.
  - `Contacts` — контактные данные + форма (Formspree endpoint).
- `src/data/posts.ts` — статический массив постов с SEO/OG полями.
- `src/utils/`
  - `formatDate` — форматирование дат.
  - `seo` — установка title/OG/Twitter/canonical.

## Стили
- Tailwind config в `tailwind.config.cjs`.
- Глобальные слои и фон/scroll-behavior в `src/index.css`.

## SEO
- Базовые мета в `index.html`.
- Динамические мета через `setSEO` на страницах.
- Общая OG-картинка `public/og-default.svg`.
- `robots.txt` и `sitemap.xml` — шаблон с `example.com`, требуют обновления домена.

## Ресурсы
- Статические картинки постов — внешние ссылки (Unsplash). Рассмотреть локальный хостинг/CDN.

