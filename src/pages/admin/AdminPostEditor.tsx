import type { ReactNode } from "react";
import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import { api, CreatePostPayload, PostDto } from "../../api/client";
import { useAuth } from "../../state/auth";

type DraftPost = {
  id: string;
  title: string;
  city: string;
  date: string;
  category: string;
  readTime: string;
  tags: string;
  excerpt: string;
  image: string;
  imageAlt: string;
  coverA: string;
  coverB: string;
  content: string;
  facts: string;
};

const categoryOptions = [
  "выходные",
  "история",
  "культура",
  "еда",
  "архитектура",
  "море",
  "город",
] as const;

function makeEmptyDraft(): DraftPost {
  return {
    id: "",
    title: "",
    city: "",
    date: new Date().toISOString().slice(0, 10),
    category: "выходные",
    readTime: "",
    tags: "",
    excerpt: "",
    image: "",
    imageAlt: "",
    coverA: "#0ea5e9",
    coverB: "#8b5cf6",
    content: "",
    facts: "",
  };
}

function parseTags(value: string) {
  return value
    .split(/[,;]/g)
    .map((x) => x.trim())
    .filter(Boolean);
}

function parseParagraphs(value: string) {
  return value
    .split(/\r?\n\s*\r?\n/g)
    .map((x) => x.trim())
    .filter(Boolean);
}

function factsToText(facts: Array<{ label: string; value: string }>) {
  return (facts || []).map((f) => `${f.label}: ${f.value}`).join("\n");
}

function parseFacts(value: string) {
  return value
    .split(/\r?\n/g)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const match = line.match(/^(.+?)(?:\s*[:—-]\s*)(.+)$/);
      if (!match) return null;
      return { label: match[1].trim(), value: match[2].trim() };
    })
    .filter((x): x is { label: string; value: string } => Boolean(x));
}

function postToDraft(post: PostDto): DraftPost {
  return {
    id: post.id,
    title: post.title || "",
    city: post.city || "",
    date: post.date || new Date().toISOString().slice(0, 10),
    category: post.category || "выходные",
    readTime: post.readTime || "",
    tags: (post.tags || []).join(", "),
    excerpt: post.excerpt || "",
    image: post.image || "",
    imageAlt: post.imageAlt || "",
    coverA: post.cover?.a || "#0ea5e9",
    coverB: post.cover?.b || "#8b5cf6",
    content: (post.content || []).join("\n\n"),
    facts: factsToText(post.facts || []),
  };
}

function draftToPayload(draft: DraftPost): CreatePostPayload {
  return {
    ...(draft.id.trim() ? { id: draft.id.trim() } : {}),
    title: draft.title.trim(),
    city: draft.city.trim(),
    date: draft.date,
    category: draft.category.trim() || undefined,
    readTime: draft.readTime.trim() || undefined,
    tags: parseTags(draft.tags),
    excerpt: draft.excerpt.trim(),
    image: draft.image.trim() || undefined,
    imageAlt: draft.imageAlt.trim() || undefined,
    cover: { a: draft.coverA, b: draft.coverB },
    content: parseParagraphs(draft.content),
    facts: parseFacts(draft.facts),
  };
}

export default function AdminPostEditor() {
  const { token } = useAuth();
  const { id } = useParams<{ id: string }>();
  const isNew = !id;
  const navigate = useNavigate();

  const [draft, setDraft] = useState<DraftPost>(() => makeEmptyDraft());
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);

  useEffect(() => {
    if (isNew) {
      setDraft(makeEmptyDraft());
      setLoading(false);
      return;
    }
    if (!token || !id) return;
    setLoading(true);
    setError(null);
    api
      .post(id)
      .then((post) => setDraft(postToDraft(post)))
      .catch((err: any) => setError(err.message || "Не удалось загрузить пост"))
      .finally(() => setLoading(false));
  }, [id, isNew, token]);

  useEffect(() => {
    if (!ok) return;
    const t = window.setTimeout(() => setOk(null), 2200);
    return () => window.clearTimeout(t);
  }, [ok]);

  const preview = useMemo(() => {
    const title = draft.title.trim() || "Заголовок поста";
    const excerpt =
      draft.excerpt.trim() || "Короткое описание: что ждать от маршрута и почему он стоит внимания.";
    const city = draft.city.trim() || "Город";
    const date = draft.date ? new Date(draft.date).toLocaleDateString("ru-RU") : "Дата";
    const gradient = `linear-gradient(135deg, ${draft.coverA}, ${draft.coverB})`;
    return { title, excerpt, city, date, gradient };
  }, [draft]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setError(null);
    setOk(null);

    if (!draft.title.trim() || !draft.city.trim() || !draft.date) {
      setError("Заполните обязательные поля: заголовок, город, дата.");
      return;
    }

    setSaving(true);
    try {
      const payload = draftToPayload(draft);
      if (isNew) {
        const created = await api.createPost(payload, token);
        setOk("Пост создан");
        navigate(`/admin/posts/${created.id}`, { replace: true });
        return;
      }
      if (!id) return;
      const updated = await api.updatePost(id, payload, token);
      setDraft(postToDraft(updated));
      setOk("Изменения сохранены");
    } catch (err: any) {
      setError(err.message || "Не удалось сохранить");
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <Link
            to="/admin/posts"
            className="text-sm font-semibold text-slate-700 transition hover:text-slate-900"
          >
            ← К постам
          </Link>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-slate-900">
            {isNew ? "Новый пост" : "Редактирование поста"}
          </h1>
          <p className="text-sm text-slate-600">
            {isNew ? "Создайте пост и откройте его на сайте." : "Сохраните изменения и проверьте страницу."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!isNew ? (
            <Link
              to={`/blog/${id}`}
              className="rounded-2xl bg-white px-4 py-2 text-sm font-semibold text-slate-900 ring-1 ring-slate-200/70 transition hover:bg-slate-50"
            >
              Открыть на сайте
            </Link>
          ) : null}
          <button
            type="submit"
            form="postEditorForm"
            disabled={saving || loading}
            className="rounded-2xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? "Сохраняю…" : "Сохранить"}
          </button>
        </div>
      </header>

      {error ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-900">
          {error}
        </div>
      ) : null}

      {ok ? (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
          {ok}
        </div>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <form
            id="postEditorForm"
            onSubmit={handleSave}
            className="space-y-6 rounded-3xl border border-slate-200/70 bg-white/70 p-6 shadow-sm"
          >
            {loading ? (
              <div className="text-sm text-slate-600">Загрузка…</div>
            ) : (
              <>
                <Section title="Основное">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <label className="text-sm font-medium text-slate-700">Заголовок *</label>
                      <input
                        value={draft.title}
                        onChange={(e) => setDraft((p) => ({ ...p, title: e.target.value }))}
                        className="mt-2 w-full rounded-2xl border border-slate-200/70 bg-white/80 px-4 py-3 text-sm focus:border-sky-300 focus:outline-none"
                        required
                      />
                    </div>

                    <div>
                      <label className="text-sm font-medium text-slate-700">Город *</label>
                      <input
                        value={draft.city}
                        onChange={(e) => setDraft((p) => ({ ...p, city: e.target.value }))}
                        className="mt-2 w-full rounded-2xl border border-slate-200/70 bg-white/80 px-4 py-3 text-sm focus:border-sky-300 focus:outline-none"
                        required
                      />
                    </div>

                    <div>
                      <label className="text-sm font-medium text-slate-700">Дата *</label>
                      <input
                        type="date"
                        value={draft.date}
                        onChange={(e) => setDraft((p) => ({ ...p, date: e.target.value }))}
                        className="mt-2 w-full rounded-2xl border border-slate-200/70 bg-white/80 px-4 py-3 text-sm focus:border-sky-300 focus:outline-none"
                        required
                      />
                    </div>

                    <div>
                      <label className="text-sm font-medium text-slate-700">Категория</label>
                      <select
                        value={draft.category}
                        onChange={(e) => setDraft((p) => ({ ...p, category: e.target.value }))}
                        className="mt-2 w-full rounded-2xl border border-slate-200/70 bg-white/80 px-4 py-3 text-sm font-semibold text-slate-700 focus:border-sky-300 focus:outline-none"
                      >
                        {categoryOptions.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="text-sm font-medium text-slate-700">Время чтения</label>
                      <input
                        value={draft.readTime}
                        onChange={(e) => setDraft((p) => ({ ...p, readTime: e.target.value }))}
                        placeholder="7 мин"
                        className="mt-2 w-full rounded-2xl border border-slate-200/70 bg-white/80 px-4 py-3 text-sm focus:border-sky-300 focus:outline-none"
                      />
                    </div>
                  </div>
                </Section>

                <Section title="Ссылка и мета">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <label className="text-sm font-medium text-slate-700">ID (slug)</label>
                      <input
                        value={draft.id}
                        onChange={(e) => setDraft((p) => ({ ...p, id: e.target.value }))}
                        disabled={!isNew}
                        placeholder="kazan-weekend"
                        className="mt-2 w-full rounded-2xl border border-slate-200/70 bg-white/80 px-4 py-3 text-sm disabled:opacity-60 focus:border-sky-300 focus:outline-none"
                      />
                      <p className="mt-1 text-xs text-slate-500">
                        Для красивых ссылок задайте slug латиницей. Если оставить пустым — будет UUID.
                      </p>
                    </div>

                    <div className="sm:col-span-2">
                      <label className="text-sm font-medium text-slate-700">Теги (через запятую)</label>
                      <input
                        value={draft.tags}
                        onChange={(e) => setDraft((p) => ({ ...p, tags: e.target.value }))}
                        placeholder="маршрут, история, прогулка"
                        className="mt-2 w-full rounded-2xl border border-slate-200/70 bg-white/80 px-4 py-3 text-sm focus:border-sky-300 focus:outline-none"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="text-sm font-medium text-slate-700">Короткое описание</label>
                      <textarea
                        value={draft.excerpt}
                        onChange={(e) => setDraft((p) => ({ ...p, excerpt: e.target.value }))}
                        rows={3}
                        className="mt-2 w-full rounded-2xl border border-slate-200/70 bg-white/80 px-4 py-3 text-sm focus:border-sky-300 focus:outline-none"
                        placeholder="1–2 предложения: чем хорош маршрут и что ждать."
                      />
                    </div>
                  </div>
                </Section>

                <Section title="Медиа">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <label className="text-sm font-medium text-slate-700">Фото (URL)</label>
                      <input
                        value={draft.image}
                        onChange={(e) => setDraft((p) => ({ ...p, image: e.target.value }))}
                        placeholder="https://…"
                        className="mt-2 w-full rounded-2xl border border-slate-200/70 bg-white/80 px-4 py-3 text-sm focus:border-sky-300 focus:outline-none"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="text-sm font-medium text-slate-700">Alt для фото</label>
                      <input
                        value={draft.imageAlt}
                        onChange={(e) => setDraft((p) => ({ ...p, imageAlt: e.target.value }))}
                        placeholder="Короткое описание изображения"
                        className="mt-2 w-full rounded-2xl border border-slate-200/70 bg-white/80 px-4 py-3 text-sm focus:border-sky-300 focus:outline-none"
                      />
                    </div>

                    <div className="flex items-end gap-4 sm:col-span-2">
                      <div>
                        <label className="text-sm font-medium text-slate-700">Cover A</label>
                        <input
                          type="color"
                          value={draft.coverA}
                          onChange={(e) => setDraft((p) => ({ ...p, coverA: e.target.value }))}
                          className="mt-2 h-11 w-16 rounded-xl border border-slate-200/70 bg-white/80 p-1"
                        />
                      </div>
                      <div>
                        <label className="text-sm font-medium text-slate-700">Cover B</label>
                        <input
                          type="color"
                          value={draft.coverB}
                          onChange={(e) => setDraft((p) => ({ ...p, coverB: e.target.value }))}
                          className="mt-2 h-11 w-16 rounded-xl border border-slate-200/70 bg-white/80 p-1"
                        />
                      </div>
                      <div className="pb-1 text-xs text-slate-500">
                        Градиент для карточки (на случай если фото не загрузится).
                      </div>
                    </div>
                  </div>
                </Section>

                <Section title="Контент">
                  <div className="grid gap-4">
                    <div>
                      <label className="text-sm font-medium text-slate-700">Текст (абзацы)</label>
                      <textarea
                        value={draft.content}
                        onChange={(e) => setDraft((p) => ({ ...p, content: e.target.value }))}
                        rows={10}
                        className="mt-2 w-full rounded-2xl border border-slate-200/70 bg-white/80 px-4 py-3 text-sm leading-relaxed focus:border-sky-300 focus:outline-none"
                        placeholder="Каждый абзац — через пустую строку."
                      />
                    </div>

                    <div>
                      <label className="text-sm font-medium text-slate-700">Факты (по строкам)</label>
                      <textarea
                        value={draft.facts}
                        onChange={(e) => setDraft((p) => ({ ...p, facts: e.target.value }))}
                        rows={4}
                        className="mt-2 w-full rounded-2xl border border-slate-200/70 bg-white/80 px-4 py-3 text-sm leading-relaxed focus:border-sky-300 focus:outline-none"
                        placeholder={"Лучший сезон: май–сентябрь\nКак добраться: поезд/самолёт"}
                      />
                    </div>
                  </div>
                </Section>
              </>
            )}
          </form>
        </div>

        <aside className="lg:col-span-4">
          <div className="sticky top-20 space-y-4">
            <div className="rounded-3xl border border-slate-200/70 bg-white/70 p-6 shadow-sm">
              <div className="text-sm font-semibold text-slate-900">Превью карточки</div>
              <div className="mt-3 overflow-hidden rounded-3xl border border-slate-200/70 bg-white/80 shadow-sm">
                <div className="relative h-40 w-full overflow-hidden">
                  {draft.image.trim() ? (
                    <img
                      src={draft.image.trim()}
                      alt={draft.imageAlt.trim() || preview.title}
                      className="h-full w-full object-cover"
                      loading="lazy"
                    />
                  ) : (
                    <div className="h-full w-full" style={{ background: preview.gradient }} />
                  )}
                </div>
                <div className="p-4">
                  <div className="text-xs text-slate-500">
                    {preview.city} • {preview.date}
                  </div>
                  <div className="mt-2 font-display text-lg font-semibold text-slate-900">
                    {preview.title}
                  </div>
                  <p className="mt-2 text-sm text-slate-600">{preview.excerpt}</p>
                </div>
              </div>
            </div>

            <div className="rounded-3xl border border-slate-200/70 bg-gradient-to-br from-sky-50 to-violet-50 p-6 shadow-sm">
              <div className="text-sm font-semibold text-slate-900">Подсказки</div>
              <ul className="mt-3 space-y-2 text-sm text-slate-700">
                <li>— Старайтесь держать описание в 1–2 предложениях.</li>
                <li>— Фото лучше 1600px по ширине и выше.</li>
                <li>— Факты пишите как «Ключ: значение».</li>
              </ul>
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-3">
      <div className="text-xs font-semibold uppercase tracking-widest text-slate-500">{title}</div>
      {children}
    </section>
  );
}
