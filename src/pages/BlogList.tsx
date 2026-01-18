import { useCallback, useEffect, useMemo, useState } from "react";

import { api, PostDto } from "../api/client";
import PostCard from "../components/PostCard";
import { setSEO } from "../utils/seo";

function SectionTitle({
  eyebrow,
  title,
  subtitle,
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="max-w-2xl">
      <div className="text-xs font-semibold uppercase tracking-widest text-sky-700/80">
        {eyebrow}
      </div>
      <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-slate-900">
        {title}
      </h1>
      {subtitle ? (
        <p className="mt-3 text-slate-600 leading-relaxed">{subtitle}</p>
      ) : null}
    </div>
  );
}

export default function BlogList() {
  const [posts, setPosts] = useState<PostDto[]>([]);
  const [loadingPosts, setLoadingPosts] = useState(true);
  const [postsError, setPostsError] = useState<string | null>(null);

  const [query, setQuery] = useState("");
  const [activeTag, setActiveTag] = useState<string>("");
  const [activeCity, setActiveCity] = useState<string>("");
  const [sort, setSort] = useState<"new" | "old" | "city">("new");
  const [visibleCount, setVisibleCount] = useState(6);

  useEffect(() => {
    setSEO({
      title: "Блог - Города России и мира",
      description:
        "Заметки о городах России с выходами в мир: маршруты, архитектура, музеи, локальная кухня и атмосфера улиц.",
      url: `${import.meta.env.VITE_SITE_URL || window.location.origin}/blog`,
    });
  }, []);

  const loadPosts = useCallback(async () => {
    setLoadingPosts(true);
    setPostsError(null);
    try {
      const list = await api.posts();
      setPosts(list);
    } catch (err: any) {
      setPostsError(err.message || "Не удалось загрузить посты");
    } finally {
      setLoadingPosts(false);
    }
  }, []);

  useEffect(() => {
    loadPosts();
  }, [loadPosts]);

  useEffect(() => {
    const onFocus = () => loadPosts();
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [loadPosts]);

  const sortedPosts = useMemo(
    () => [...posts].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
    [posts],
  );

  const tags = useMemo(() => {
    const set = new Set<string>();
    posts.forEach((post) => post.tags.forEach((tag) => set.add(tag)));
    return Array.from(set).sort((a, b) => a.localeCompare(b, "ru"));
  }, [posts]);

  const cities = useMemo(() => {
    const set = new Set<string>();
    posts.forEach((post) => set.add(post.city));
    return Array.from(set).sort((a, b) => a.localeCompare(b, "ru"));
  }, [posts]);

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    const filteredPosts = sortedPosts.filter((post) => {
      const matchesQuery = normalized
        ? [post.city, post.title, post.excerpt, ...post.tags]
            .join(" ")
            .toLowerCase()
            .includes(normalized)
        : true;

      const matchesTag = activeTag ? post.tags.includes(activeTag) : true;
      const matchesCity = activeCity ? post.city === activeCity : true;
      return matchesQuery && matchesTag && matchesCity;
    });

    if (sort === "old") {
      return [...filteredPosts].reverse();
    }
    if (sort === "city") {
      return [...filteredPosts].sort((a, b) => a.city.localeCompare(b.city, "ru"));
    }
    return filteredPosts;
  }, [activeCity, activeTag, query, sort, sortedPosts]);

  return (
    <div className="space-y-10">
      <section className="space-y-6">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <SectionTitle
            eyebrow="статьи"
            title="Блог"
            subtitle="Города России и мира — это истории, архитектура, музыка улиц и свет в окнах."
          />

          <div className="flex w-full flex-col gap-3 sm:flex-row lg:w-auto">
            <label className="w-full sm:w-80">
              <span className="sr-only">Поиск</span>
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Поиск по городу, заголовку, тегам…"
                className="w-full rounded-2xl border border-slate-200/70 bg-white/80 px-4 py-3 text-sm outline-none transition focus:border-sky-300 focus:ring-0"
              />
            </label>
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setActiveTag("");
              }}
              className="rounded-2xl border border-slate-200/70 bg-white/80 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-white"
            >
              Сброс
            </button>
          </div>
        </div>

        <div className="rounded-3xl border border-slate-200/70 bg-white/60 p-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="mr-1 text-xs font-semibold uppercase tracking-widest text-slate-500">
                Теги:
              </span>
              <button
                type="button"
                onClick={() => setActiveTag("")}
                className={`rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-slate-200 transition ${
                  activeTag === ""
                    ? "bg-slate-900 text-white"
                    : "bg-white/80 text-slate-700 hover:bg-white"
                }`}
              >
                Все
              </button>
              {tags.map((tag) => {
                const active = activeTag === tag;
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => setActiveTag(tag)}
                    className={`rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-slate-200 transition ${
                      active
                        ? "bg-slate-900 text-white"
                        : "bg-white/80 text-slate-700 hover:bg-white"
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-widest text-slate-500">
                Город:
              </span>
              <select
                value={activeCity}
                onChange={(e) => setActiveCity(e.target.value)}
                className="rounded-xl border border-slate-200/70 bg-white/80 px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm transition focus:border-sky-300 focus:outline-none"
              >
                <option value="">Все</option>
                {cities.map((city) => (
                  <option key={city} value={city}>
                    {city}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-widest text-slate-500">
                Сортировка:
              </span>
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as typeof sort)}
                className="rounded-xl border border-slate-200/70 bg-white/80 px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm transition focus:border-sky-300 focus:outline-none"
              >
                <option value="new">Сначала новые</option>
                <option value="old">Сначала старые</option>
                <option value="city">По городу (А–Я)</option>
              </select>
            </div>
          </div>
        </div>
      </section>

      <section className="pb-6 sm:pb-8">
        {postsError ? (
          <div className="rounded-3xl border border-rose-200 bg-rose-50 p-8 text-sm text-rose-900 shadow-sm">
            {postsError}
          </div>
        ) : loadingPosts ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="h-72 animate-pulse rounded-3xl border border-slate-200/70 bg-white/70 shadow-sm"
              />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-3xl border border-slate-200/70 bg-white/70 p-8 text-center shadow-sm">
            <div className="font-display text-2xl font-semibold">
              Ничего не найдено
            </div>
            <p className="mt-2 text-slate-600">
              Попробуйте другой запрос или сбросьте фильтры.
            </p>
          </div>
        ) : (
          <>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.slice(0, visibleCount).map((post) => (
                <PostCard key={post.id} post={post} />
              ))}
            </div>
            {filtered.length > visibleCount ? (
              <div className="mt-6 flex justify-center">
                <button
                  type="button"
                  onClick={() => setVisibleCount((prev) => prev + 6)}
                  className="rounded-2xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800"
                >
                  Показать ещё
                </button>
              </div>
            ) : null}
          </>
        )}
      </section>
    </div>
  );
}
