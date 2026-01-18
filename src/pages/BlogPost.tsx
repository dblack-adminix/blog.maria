import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import { api, PostDto } from "../api/client";
import { formatDate } from "../utils/formatDate";
import { setSEO } from "../utils/seo";

function NotFound() {
  return (
    <div className="mx-auto max-w-2xl rounded-[2rem] border border-slate-200/70 bg-white/70 p-8 text-center shadow-sm">
      <div className="text-xs font-semibold uppercase tracking-widest text-slate-500">404</div>
      <h1 className="mt-3 font-display text-3xl font-semibold text-slate-900">
        Страница не найдена
      </h1>
      <p className="mt-3 text-slate-600">
        Возможно, ссылка устарела — вернёмся к статьям или на главную.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link
          to="/"
          className="rounded-2xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
        >
          На главную
        </Link>
        <Link
          to="/blog"
          className="rounded-2xl bg-white px-5 py-3 text-sm font-semibold text-slate-900 ring-1 ring-slate-200 transition hover:bg-slate-50"
        >
          К статьям
        </Link>
      </div>
    </div>
  );
}

export default function BlogPost() {
  const { id } = useParams<{ id: string }>();
  const [post, setPost] = useState<PostDto | null>(null);
  const [loadingPost, setLoadingPost] = useState(true);
  const [postError, setPostError] = useState<string | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const loadPost = useCallback(async () => {
    if (!id) {
      setNotFound(true);
      setLoadingPost(false);
      return;
    }

    setLoadingPost(true);
    setPostError(null);
    setNotFound(false);

    try {
      const loaded = await api.post(id);
      setPost(loaded);
    } catch (err: any) {
      const message = err.message || "Не удалось загрузить пост";
      if (message === "Post not found") {
        setNotFound(true);
        setPost(null);
      } else {
        setPostError(message);
      }
    } finally {
      setLoadingPost(false);
    }
  }, [id]);

  useEffect(() => {
    loadPost();
  }, [loadPost]);

  useEffect(() => {
    const onFocus = () => loadPost();
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [loadPost]);

  useEffect(() => {
    if (!post) return;
    const siteUrl = import.meta.env.VITE_SITE_URL || window.location.origin;
    setSEO({
      title: `${post.title} - Города России и мира`,
      description: post.excerpt,
      image: post.image,
      url: `${siteUrl}/blog/${post.id}`,
    });
  }, [post]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const copyLink = async () => {
    if (!post) return;
    const url = window.location.href;
    try {
      await navigator.clipboard.writeText(url);
      setToast("Ссылка скопирована");
    } catch {
      setToast("Не удалось скопировать");
    }
  };

  if (loadingPost) {
    return (
      <div className="mx-auto max-w-3xl space-y-4">
        <div className="h-6 w-40 animate-pulse rounded bg-slate-200/70" />
        <div className="h-10 w-full animate-pulse rounded-2xl bg-slate-200/70" />
        <div className="h-56 w-full animate-pulse rounded-[2rem] bg-slate-200/70 sm:h-72" />
      </div>
    );
  }

  if (postError) {
    return (
      <div className="mx-auto max-w-2xl rounded-[2rem] border border-rose-200 bg-rose-50 p-8 text-sm text-rose-900 shadow-sm">
        {postError}
      </div>
    );
  }

  if (notFound || !post) {
    return <NotFound />;
  }

  const gradient = `linear-gradient(135deg, ${post.cover.a}, ${post.cover.b})`;

  return (
    <article className="relative">
      <div className="flex flex-col gap-10 lg:flex-row">
        <div className="flex-1 space-y-6">
          <Link
            to="/blog"
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-700 transition hover:text-slate-900"
          >
            <span aria-hidden>←</span> К списку статей
          </Link>

          <header className="space-y-3">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-xs text-slate-500">
              <span className="inline-flex items-center rounded-full bg-white/70 px-3 py-1 ring-1 ring-slate-200">
                {post.city}
              </span>
              <span>{formatDate(post.date)}</span>
              {post.readTime ? (
                <>
                  <span aria-hidden>•</span>
                  <span>{post.readTime}</span>
                </>
              ) : null}
            </div>

            <h1 className="font-display text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
              {post.title}
            </h1>
            <p className="text-slate-600 leading-relaxed">{post.excerpt}</p>

            {post.tags?.length ? (
              <div className="flex flex-wrap gap-2">
                {post.tags.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            ) : null}
          </header>

          <div className="overflow-hidden rounded-[2rem] border border-slate-200/70 shadow-sm">
            {post.image ? (
              <img
                src={post.image}
                alt={post.imageAlt || post.title}
                className="h-56 w-full object-cover sm:h-72"
                loading="lazy"
                style={{ background: gradient }}
              />
            ) : (
              <div className="h-56 w-full sm:h-72" style={{ background: gradient }} />
            )}
          </div>

          <div className="space-y-5 text-slate-700 leading-relaxed">
            {post.content?.length ? (
              post.content.map((paragraph, index) => (
                <p key={index} className="text-[15px] sm:text-base">
                  {paragraph}
                </p>
              ))
            ) : (
              <p className="text-sm text-slate-600">Пока нет текста — добавьте контент в админке.</p>
            )}

            <div className="rounded-3xl border border-slate-200/70 bg-white/70 p-6">
              <div className="text-sm font-semibold">Мини-чеклист прогулки</div>
              <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-slate-700 sm:text-base">
                <li>Начать рано утром, чтобы увидеть город без суеты.</li>
                <li>Свернуть с главных улиц в переулки и дворы.</li>
                <li>Зайти в один музей для контекста, а не ради галочки.</li>
                <li>Оставить время на кофе/чай и заметки.</li>
              </ul>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={copyLink}
                className="inline-flex w-full items-center justify-center rounded-2xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 sm:w-auto"
              >
                Скопировать ссылку
              </button>
              <Link
                to="/contacts"
                className="inline-flex w-full items-center justify-center rounded-2xl bg-white px-5 py-3 text-sm font-semibold text-slate-900 ring-1 ring-slate-200 transition hover:bg-slate-50 sm:w-auto"
              >
                Написать автору
              </Link>
            </div>
          </div>
        </div>

        <aside className="shrink-0 lg:w-80">
          <div className="sticky top-24 space-y-4">
            <div className="rounded-3xl border border-slate-200/70 bg-white/70 p-6 shadow-sm">
              <div className="text-sm font-semibold">Коротко о маршруте</div>
              {post.facts?.length ? (
                <dl className="mt-3 space-y-3">
                  {post.facts.map((fact) => (
                    <div key={fact.label} className="flex items-start justify-between gap-4">
                      <dt className="text-xs text-slate-500">{fact.label}</dt>
                      <dd className="text-right text-sm font-medium text-slate-800">
                        {fact.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              ) : (
                <p className="mt-2 text-sm text-slate-600">Пока нет фактов.</p>
              )}
            </div>

            <div className="rounded-3xl border border-slate-200/70 bg-gradient-to-br from-sky-50 to-violet-50 p-6">
              <div className="text-sm font-semibold">Ещё идеи</div>
              <p className="mt-2 text-sm text-slate-600">
                Выберите одну улицу и исследуйте её как роман: начало, кульминация и финал у воды.
              </p>
              <Link
                to="/blog"
                className="mt-4 inline-flex text-sm font-semibold text-sky-700 transition hover:text-sky-800"
              >
                К другим статьям →
              </Link>
            </div>
          </div>
        </aside>
      </div>

      {toast ? (
        <div className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-2xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white shadow-lg">
          {toast}
        </div>
      ) : null}
    </article>
  );
}
