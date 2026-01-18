import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

import { api, PostDto } from "../../api/client";
import { useAuth } from "../../state/auth";

type Sort = "new" | "old" | "city";

export default function AdminPosts() {
  const { token } = useAuth();
  const [posts, setPosts] = useState<PostDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [query, setQuery] = useState("");
  const [activeCity, setActiveCity] = useState("");
  const [activeCategory, setActiveCategory] = useState("");
  const [sort, setSort] = useState<Sort>("new");

  const load = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const list = await api.adminPosts(token);
      setPosts(list);
    } catch (err: any) {
      setError(err.message || "Ошибка загрузки");
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    load();
  }, [load]);

  const cities = useMemo(() => {
    const set = new Set<string>();
    posts.forEach((p) => set.add(p.city));
    return Array.from(set).sort((a, b) => a.localeCompare(b, "ru"));
  }, [posts]);

  const categories = useMemo(() => {
    const set = new Set<string>();
    posts.forEach((p) => {
      if (p.category) set.add(p.category);
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b, "ru"));
  }, [posts]);

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    let list = posts.filter((p) => {
      const matchesQuery = normalized
        ? [p.title, p.city, p.excerpt, ...(p.tags || [])]
            .join(" ")
            .toLowerCase()
            .includes(normalized)
        : true;
      const matchesCity = activeCity ? p.city === activeCity : true;
      const matchesCategory = activeCategory ? p.category === activeCategory : true;
      return matchesQuery && matchesCity && matchesCategory;
    });

    if (sort === "old") {
      list = [...list].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    } else if (sort === "city") {
      list = [...list].sort((a, b) => a.city.localeCompare(b.city, "ru"));
    } else {
      list = [...list].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    }

    return list;
  }, [activeCategory, activeCity, posts, query, sort]);

  const handleDelete = async (id: string) => {
    if (!token) return;
    const ok = window.confirm("Удалить пост? Комментарии к нему тоже будут удалены.");
    if (!ok) return;
    try {
      await api.deletePost(id, token);
      setPosts((prev) => prev.filter((p) => p.id !== id));
    } catch (err: any) {
      setError(err.message || "Не удалось удалить пост");
    }
  };

  return (
    <section className="space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <div className="text-xs font-semibold uppercase tracking-widest text-sky-700/80">
            Контент
          </div>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-slate-900">
            Посты
          </h1>
          <p className="text-sm text-slate-600">Создание, редактирование и удаление.</p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={load}
            className="rounded-2xl bg-white px-4 py-2 text-sm font-semibold text-slate-900 ring-1 ring-slate-200/70 transition hover:bg-slate-50"
          >
            Обновить
          </button>
          <Link
            to="/admin/posts/new"
            className="rounded-2xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800"
          >
            Новый пост
          </Link>
        </div>
      </header>

      {error ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-900">
          {error}
        </div>
      ) : null}

      <div className="rounded-3xl border border-slate-200/70 bg-white/70 p-4 shadow-sm">
        <div className="grid gap-3 lg:grid-cols-12">
          <label className="lg:col-span-5">
            <span className="sr-only">Поиск</span>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Поиск по городу, заголовку, тегам…"
              className="w-full rounded-2xl border border-slate-200/70 bg-white/80 px-4 py-3 text-sm focus:border-sky-300 focus:outline-none"
            />
          </label>

          <div className="lg:col-span-3">
            <select
              value={activeCity}
              onChange={(e) => setActiveCity(e.target.value)}
              className="w-full rounded-2xl border border-slate-200/70 bg-white/80 px-4 py-3 text-sm font-semibold text-slate-700 focus:border-sky-300 focus:outline-none"
            >
              <option value="">Все города</option>
              {cities.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-2">
            <select
              value={activeCategory}
              onChange={(e) => setActiveCategory(e.target.value)}
              className="w-full rounded-2xl border border-slate-200/70 bg-white/80 px-4 py-3 text-sm font-semibold text-slate-700 focus:border-sky-300 focus:outline-none"
            >
              <option value="">Все категории</option>
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-2">
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as Sort)}
              className="w-full rounded-2xl border border-slate-200/70 bg-white/80 px-4 py-3 text-sm font-semibold text-slate-700 focus:border-sky-300 focus:outline-none"
            >
              <option value="new">Сначала новые</option>
              <option value="old">Сначала старые</option>
              <option value="city">По городу</option>
            </select>
          </div>
        </div>
      </div>

      <div className="rounded-3xl border border-slate-200/70 bg-white/70 shadow-sm">
        {loading ? (
          <div className="p-6 text-sm text-slate-600">Загрузка…</div>
        ) : filtered.length === 0 ? (
          <div className="p-6 text-sm text-slate-600">Ничего не найдено.</div>
        ) : (
          <>
            <div className="hidden overflow-x-auto md:block">
              <table className="min-w-full text-sm">
                <thead className="border-b border-slate-200/70 bg-white/60 text-left text-xs font-semibold uppercase tracking-widest text-slate-500">
                  <tr>
                    <th className="px-5 py-3">Пост</th>
                    <th className="px-5 py-3">Город</th>
                    <th className="px-5 py-3">Дата</th>
                    <th className="px-5 py-3">Категория</th>
                    <th className="px-5 py-3 text-right">Действия</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/70">
                  {filtered.map((p) => (
                    <tr key={p.id} className="bg-white/70">
                      <td className="px-5 py-4">
                        <div className="font-semibold text-slate-900">{p.title}</div>
                        <div className="mt-1 text-xs text-slate-500">{p.id}</div>
                      </td>
                      <td className="px-5 py-4 text-slate-700">{p.city}</td>
                      <td className="px-5 py-4 text-slate-700">
                        {new Date(p.date).toLocaleDateString("ru-RU")}
                      </td>
                      <td className="px-5 py-4 text-slate-700">{p.category || "—"}</td>
                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-2">
                          <Link
                            to={`/admin/posts/${p.id}`}
                            className="rounded-xl bg-white px-3 py-1.5 text-xs font-semibold text-slate-900 ring-1 ring-slate-200 transition hover:bg-slate-50"
                          >
                            Редактировать
                          </Link>
                          <Link
                            to={`/blog/${p.id}`}
                            className="rounded-xl bg-white px-3 py-1.5 text-xs font-semibold text-slate-900 ring-1 ring-slate-200 transition hover:bg-slate-50"
                          >
                            Открыть
                          </Link>
                          <button
                            type="button"
                            onClick={() => handleDelete(p.id)}
                            className="rounded-xl bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-rose-700"
                          >
                            Удалить
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="divide-y divide-slate-200/70 md:hidden">
              {filtered.map((p) => (
                <div key={p.id} className="p-4">
                  <div className="font-semibold text-slate-900">{p.title}</div>
                  <div className="mt-1 text-xs text-slate-500">
                    {p.city} • {new Date(p.date).toLocaleDateString("ru-RU")} • {p.category || "—"}
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Link
                      to={`/admin/posts/${p.id}`}
                      className="rounded-xl bg-white px-3 py-2 text-xs font-semibold text-slate-900 ring-1 ring-slate-200 transition hover:bg-slate-50"
                    >
                      Редактировать
                    </Link>
                    <Link
                      to={`/blog/${p.id}`}
                      className="rounded-xl bg-white px-3 py-2 text-xs font-semibold text-slate-900 ring-1 ring-slate-200 transition hover:bg-slate-50"
                    >
                      Открыть
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleDelete(p.id)}
                      className="rounded-xl bg-rose-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-rose-700"
                    >
                      Удалить
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
