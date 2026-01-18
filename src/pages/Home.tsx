import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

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
      <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
        {title}
      </h2>
      {subtitle ? (
        <p className="mt-3 text-slate-600 leading-relaxed">{subtitle}</p>
      ) : null}
    </div>
  );
}

export default function Home() {
  const [posts, setPosts] = useState<PostDto[]>([]);
  const [loadingPosts, setLoadingPosts] = useState(true);
  const [postsError, setPostsError] = useState<string | null>(null);

  const featured = useMemo(() => posts.slice(0, 3), [posts]);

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
    setSEO({
      title: "Города России и мира - блог о путешествиях, истории и культуре",
      description:
        "Маршруты по городам России с акцентом на локальные истории и выезды в города мира. Набережные, музеи, кофейни и уютные дворы — путешествия без спешки.",
    });
  }, []);

  useEffect(() => {
    loadPosts();
  }, [loadPosts]);

  useEffect(() => {
    const onFocus = () => loadPosts();
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [loadPosts]);

  return (
    <div className="space-y-14">
      <section className="pt-2 sm:pt-6">
        <div className="overflow-hidden rounded-[2rem] border border-slate-200/70 bg-gradient-to-br from-white via-white to-sky-50 shadow-sm">
          <div className="grid gap-0 lg:grid-cols-2">
            <div className="p-7 sm:p-10">
                <div className="inline-flex items-center gap-2 rounded-full bg-white/70 px-3 py-1 text-xs font-semibold text-slate-600 ring-1 ring-slate-200/70">
                  <span className="h-2 w-2 rounded-full bg-sky-500" />
                  Путешествия по городам России и миру
                </div>
              <h1 className="mt-4 font-display text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl">
                История, культура и городская поэзия —{" "}
                <span className="text-sky-700">в каждом маршруте</span>
              </h1>
              <p className="mt-4 text-slate-600 leading-relaxed">
                Привет! Я пишу о путешествиях с акцентом на города России и с
                вылазками в мир — не в формате «успеть всё», а в формате
                «почувствовать место»: прогулки, музеи, дворы, набережные,
                локальная еда и детали, которые складываются в большую историю.
              </p>

              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <Link
                  to="/blog"
                  className="inline-flex w-full items-center justify-center rounded-2xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 sm:w-auto"
                >
                  Читать блог
                </Link>
                <Link
                  to="/about"
                  className="inline-flex w-full items-center justify-center rounded-2xl bg-white px-5 py-3 text-sm font-semibold text-slate-900 ring-1 ring-slate-200 transition hover:bg-slate-50 sm:w-auto"
                >
                  О блоге
                </Link>
              </div>

              <dl className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="rounded-2xl bg-white/70 p-4 ring-1 ring-slate-200/70">
                  <dt className="text-xs text-slate-500">Тон</dt>
                  <dd className="mt-1 text-sm font-semibold text-slate-900">
                    Тёплый и честный
                  </dd>
                </div>
                <div className="rounded-2xl bg-white/70 p-4 ring-1 ring-slate-200/70">
                  <dt className="text-xs text-slate-500">Фокус</dt>
                  <dd className="mt-1 text-sm font-semibold text-slate-900">
                    Города и люди
                  </dd>
                </div>
                <div className="rounded-2xl bg-white/70 p-4 ring-1 ring-slate-200/70">
                  <dt className="text-xs text-slate-500">Формат</dt>
                  <dd className="mt-1 text-sm font-semibold text-slate-900">
                    Маршруты + контекст
                  </dd>
                </div>
              </dl>
            </div>

            <div className="relative min-h-64 lg:min-h-[420px]">
              <div className="absolute inset-0 bg-gradient-to-br from-sky-500 via-violet-400 to-rose-300" />
              <div
                className="absolute inset-0 opacity-90"
                style={{
                  background:
                    "radial-gradient(600px 280px at 75% 30%, rgba(255,255,255,.55), transparent 60%), radial-gradient(540px 260px at 30% 70%, rgba(255,255,255,.35), transparent 60%)",
                }}
              />
              <div className="absolute inset-0 p-7 sm:p-10">
                <div className="flex h-full items-end">
                  <div className="w-full rounded-3xl border border-white/70 bg-white/70 p-5 shadow-sm backdrop-blur">
                    <div className="text-xs font-semibold uppercase tracking-widest text-slate-700">
                      Идея недели
                    </div>
                    <div className="mt-2 font-display text-xl font-semibold text-slate-900">
                      «Город — это музей под открытым небом»
                    </div>
                    <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                      Выберите один район и исследуйте его без спешки: фасады,
                      подъезды, таблички, старые вывески, небольшие музеи и
                      кофе-точки.
                    </p>
                    <div className="mt-4 flex items-center justify-between">
                      <Link
                        to="/blog"
                        className="text-sm font-semibold text-sky-700 transition hover:text-sky-800"
                      >
                        Перейти к статьям →
                      </Link>
                      <span className="text-xs text-slate-500">
                        подходит для любого города
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="space-y-7">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionTitle
            eyebrow="как я пишу"
            title="Читабельные маршруты и культурный контекст"
            subtitle="Без перегруза фактами и гонки по достопримечательностям — только то, что помогает почувствовать город."
          />
          <Link
            to="/blog"
            className="text-sm font-semibold text-slate-900 hover:underline hover:underline-offset-4"
          >
            Смотреть все статьи
          </Link>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <div className="rounded-3xl border border-slate-200/70 bg-white/70 p-6 shadow-sm">
            <div className="text-sm font-semibold">Маршрут на 1–2 дня</div>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Схема прогулки и точки, где стоит задержаться.
            </p>
          </div>
          <div className="rounded-3xl border border-slate-200/70 bg-white/70 p-6 shadow-sm">
            <div className="text-sm font-semibold">История без перегруза</div>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Только то, что помогает видеть город глубже.
            </p>
          </div>
          <div className="rounded-3xl border border-slate-200/70 bg-white/70 p-6 shadow-sm">
            <div className="text-sm font-semibold">Культурные детали</div>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Локальные привычки, слова, еда и ритм района.
            </p>
          </div>
        </div>
      </section>

      <section className="pb-2 sm:pb-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <SectionTitle
            eyebrow="свежее"
            title="Новые статьи"
            subtitle="Мини-подборка заметок — контент можно заменить на ваш."
          />
          <Link
            to="/blog"
            className="text-sm font-semibold text-sky-700 transition hover:text-sky-800"
          >
            Ко всем статьям →
          </Link>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {postsError ? (
            <div className="rounded-3xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-900 sm:col-span-2 lg:col-span-3">
              {postsError}
            </div>
          ) : loadingPosts ? (
            Array.from({ length: 3 }).map((_, idx) => (
              <div
                key={idx}
                className="h-72 animate-pulse rounded-3xl border border-slate-200/70 bg-white/70 shadow-sm"
              />
            ))
          ) : featured.length === 0 ? (
            <div className="rounded-3xl border border-slate-200/70 bg-white/70 p-6 text-sm text-slate-600 sm:col-span-2 lg:col-span-3">
              Пока нет статей. Создайте первый пост в админке.
            </div>
          ) : (
            featured.map((post) => <PostCard key={post.id} post={post} />)
          )}
        </div>
      </section>
    </div>
  );
}
