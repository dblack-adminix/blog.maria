import { useCallback, useEffect, useMemo, useState } from "react";

import { api } from "../../api/client";
import { useAuth } from "../../state/auth";

type AdminComment = {
  id: string;
  text: string;
  createdAt: string;
  postId: string;
  postTitle?: string;
  postCity?: string;
  author: { id: string; name: string };
};

export default function AdminComments() {
  const { token } = useAuth();
  const [comments, setComments] = useState<AdminComment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [activePost, setActivePost] = useState("");

  const load = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const list = await api.listComments(token);
      setComments(list);
    } catch (err: any) {
      setError(err.message || "Ошибка загрузки");
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    load();
  }, [load]);

  const postOptions = useMemo(() => {
    const map = new Map<string, string>();
    comments.forEach((c) => {
      const label = c.postTitle
        ? `${c.postTitle}${c.postCity ? ` (${c.postCity})` : ""}`
        : c.postId;
      map.set(c.postId, label);
    });
    return Array.from(map.entries())
      .map(([id, label]) => ({ id, label }))
      .sort((a, b) => a.label.localeCompare(b.label, "ru"));
  }, [comments]);

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return comments.filter((c) => {
      const matchesQuery = normalized
        ? [c.text, c.author?.name || "", c.postTitle || "", c.postCity || "", c.postId]
            .join(" ")
            .toLowerCase()
            .includes(normalized)
        : true;
      const matchesPost = activePost ? c.postId === activePost : true;
      return matchesQuery && matchesPost;
    });
  }, [activePost, comments, query]);

  const handleDelete = async (id: string) => {
    if (!token) return;
    const ok = window.confirm("Удалить комментарий?");
    if (!ok) return;
    try {
      await api.deleteComment(id, token);
      setComments((prev) => prev.filter((c) => c.id !== id));
    } catch (err: any) {
      setError(err.message || "Не удалось удалить комментарий");
    }
  };

  return (
    <section className="space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <div className="text-xs font-semibold uppercase tracking-widest text-sky-700/80">
            Модерация
          </div>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-slate-900">
            Комментарии
          </h1>
          <p className="text-sm text-slate-600">Поиск и удаление.</p>
        </div>

        <button
          type="button"
          onClick={load}
          className="rounded-2xl bg-white px-4 py-2 text-sm font-semibold text-slate-900 ring-1 ring-slate-200/70 transition hover:bg-slate-50"
        >
          Обновить
        </button>
      </header>

      {error ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-900">
          {error}
        </div>
      ) : null}

      <div className="rounded-3xl border border-slate-200/70 bg-white/70 p-4 shadow-sm">
        <div className="grid gap-3 lg:grid-cols-12">
          <label className="lg:col-span-7">
            <span className="sr-only">Поиск</span>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Поиск по тексту, автору, посту…"
              className="w-full rounded-2xl border border-slate-200/70 bg-white/80 px-4 py-3 text-sm focus:border-sky-300 focus:outline-none"
            />
          </label>

          <div className="lg:col-span-5">
            <select
              value={activePost}
              onChange={(e) => setActivePost(e.target.value)}
              className="w-full rounded-2xl border border-slate-200/70 bg-white/80 px-4 py-3 text-sm font-semibold text-slate-700 focus:border-sky-300 focus:outline-none"
            >
              <option value="">Все посты</option>
              {postOptions.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="rounded-3xl border border-slate-200/70 bg-white/70 shadow-sm">
        {loading ? (
          <div className="p-6 text-sm text-slate-600">Загрузка…</div>
        ) : filtered.length === 0 ? (
          <div className="p-6 text-sm text-slate-600">Комментариев не найдено.</div>
        ) : (
          <div className="divide-y divide-slate-200/70">
            {filtered.map((c) => (
              <div key={c.id} className="p-4">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                  <span>Автор: {c.author?.name || "??"}</span>
                  <span>
                    Пост:{" "}
                    {c.postTitle ? (
                      <>
                        {c.postTitle} ({c.postId})
                        {c.postCity ? `, ${c.postCity}` : null}
                      </>
                    ) : (
                      c.postId
                    )}
                  </span>
                  <span>{new Date(c.createdAt).toLocaleString("ru-RU")}</span>
                </div>
                <p className="mt-2 text-sm text-slate-800">{c.text}</p>
                <div className="mt-3 flex gap-2">
                  <button
                    type="button"
                    onClick={() => handleDelete(c.id)}
                    className="rounded-xl bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-rose-700"
                  >
                    Удалить
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

