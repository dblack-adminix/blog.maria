import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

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

export default function AdminDashboard() {
  const { token } = useAuth();
  const [stats, setStats] = useState<{ posts: number; users: number; comments: number } | null>(
    null,
  );
  const [comments, setComments] = useState<AdminComment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) return;
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const [s, cs] = await Promise.all([api.stats(token), api.listComments(token)]);
        setStats(s);
        setComments(cs);
      } catch (err: any) {
        setError(err.message || "Ошибка загрузки");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [token]);

  const latest = useMemo(() => comments.slice(0, 10), [comments]);

  return (
    <section className="space-y-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <div className="text-xs font-semibold uppercase tracking-widest text-sky-700/80">
            Дашборд
          </div>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-slate-900">
            Панель управления
          </h1>
          <p className="text-sm text-slate-600">Статистика и быстрые действия.</p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            to="/admin/posts/new"
            className="rounded-2xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800"
          >
            Новый пост
          </Link>
          <Link
            to="/admin/posts"
            className="rounded-2xl bg-white px-4 py-2 text-sm font-semibold text-slate-900 ring-1 ring-slate-200/70 transition hover:bg-slate-50"
          >
            Посты
          </Link>
          <Link
            to="/admin/users"
            className="rounded-2xl bg-white px-4 py-2 text-sm font-semibold text-slate-900 ring-1 ring-slate-200/70 transition hover:bg-slate-50"
          >
            Пользователи
          </Link>
          <Link
            to="/admin/comments"
            className="rounded-2xl bg-white px-4 py-2 text-sm font-semibold text-slate-900 ring-1 ring-slate-200/70 transition hover:bg-slate-50"
          >
            Комментарии
          </Link>
        </div>
      </header>

      {error ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-900">
          {error}
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard title="Посты" value={stats?.posts ?? "..."} loading={loading} />
        <StatCard title="Пользователи" value={stats?.users ?? "..."} loading={loading} />
        <StatCard title="Комментарии" value={stats?.comments ?? "..."} loading={loading} />
      </div>

      <div className="rounded-3xl border border-slate-200/70 bg-white/70 p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold text-slate-900">Последние комментарии</h2>
          <Link
            to="/admin/comments"
            className="text-sm font-semibold text-sky-700 hover:text-sky-800"
          >
            Все комментарии →
          </Link>
        </div>

        {latest.length === 0 ? (
          <p className="mt-2 text-sm text-slate-600">Пока нет комментариев.</p>
        ) : (
          <div className="mt-4 overflow-hidden rounded-2xl border border-slate-200/70 bg-white/80">
            <div className="divide-y divide-slate-200/70">
              {latest.map((c) => (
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
                  <p className="mt-2 max-h-12 overflow-hidden text-sm text-slate-800">
                    {c.text}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

function StatCard({ title, value, loading }: { title: string; value: string | number; loading: boolean }) {
  return (
    <div className="rounded-3xl border border-slate-200/70 bg-white/70 p-4 shadow-sm">
      <div className="text-sm text-slate-500">{title}</div>
      <div className="mt-2 text-2xl font-semibold text-slate-900">{loading ? "..." : value}</div>
    </div>
  );
}
