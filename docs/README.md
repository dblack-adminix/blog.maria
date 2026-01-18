# Города России и мира — обзор проекта

Frontend SPA на React + TypeScript + Tailwind + React Router (Vite). Блог-платформа с маршрутами по городам России и выездами в мир. В репозитории отсутствует Express/PostgreSQL — контент статический в `src/data/posts.ts`.

## Основные области
- UI: компоненты `Header`, `Footer`, карточки, страницы `Home`, `Blog`, `BlogPost`, `About`, `Contacts`.
- Данные: статический массив постов (`src/data/posts.ts`) с полями для SEO/OG.
- Утилиты: `formatDate`, `setSEO`.
- Сборка: Vite + Tailwind + PostCSS; ESLint/Prettier не подключены.
- Публичные файлы: `robots.txt`, `sitemap.xml` (шаблон с `example.com`), `og-default.svg`.

## Скрипты
- `npm run dev` — dev-сервер Vite.
- `npm run build` — прод-сборка.
- `npm run preview` — предпросмотр сборки.
- `npm run typecheck` — проверка типов.

## Контент и SEO
- Метаданные выставляются через `setSEO` на страницах.
- Ограниченные данные OG (общая картинка `og-default.svg`), для постов используется `post.image`.
- `robots.txt` и `sitemap.xml` нужно обновить под реальный домен.

