import { FormEvent, useEffect, useState } from "react";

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

export default function Contacts() {
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const endpoint = import.meta.env.VITE_FORMSPREE_URL || "";

  useEffect(() => {
    if (!sent) return;
    const t = setTimeout(() => setSent(false), 2500);
    return () => clearTimeout(t);
  }, [sent]);

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    const formData = new FormData(event.currentTarget);

    if (!endpoint) {
      setSent(true);
      event.currentTarget.reset();
      return;
    }

    fetch(endpoint, {
      method: "POST",
      body: formData,
      headers: { Accept: "application/json" },
    })
      .then((res) => {
        if (!res.ok) throw new Error("Не удалось отправить сообщение");
        setSent(true);
        event.currentTarget.reset();
      })
      .catch((err) => {
        console.error(err);
        setError("Не получилось отправить. Попробуйте позже или напишите на почту.");
      });
  };

  return (
    <section className="space-y-10">
      <div className="grid gap-8 lg:grid-cols-2">
        <div className="space-y-6">
          <SectionTitle
            eyebrow="контакты"
            title="Давайте на связи"
            subtitle="Если хотите предложить город, маршрут, историю или сотрудничество — напишите. Я отвечаю внимательно."
          />

          <div className="rounded-3xl border border-slate-200/70 bg-white/70 p-6 shadow-sm">
            <div className="text-sm font-semibold">Где меня найти</div>
            <div className="mt-3 space-y-2 text-sm text-slate-700">
              <div className="flex items-center justify-between gap-3">
                <span className="text-slate-500">Email</span>
                <a
                  className="font-medium hover:underline"
                  href="mailto:hello@goroda-russia.example"
                >
                  hello@goroda-russia.example
                </a>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-slate-500">Telegram</span>
                <span className="font-medium">@goroda_russia</span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-slate-500">Instagram*</span>
                <span className="font-medium">@goroda.russia.blog</span>
              </div>
            </div>
            <div className="mt-4 text-xs text-slate-500">
              *Ссылки — заглушки для демо. В реальном проекте замените на свои.
            </div>
          </div>

          <div className="rounded-3xl border border-slate-200/70 bg-gradient-to-br from-sky-50 to-rose-50 p-6">
            <div className="text-sm font-semibold">Идеи для письма</div>
            <ul className="mt-3 space-y-2 text-sm text-slate-700">
              <li>— «Хочу маршрут по моему городу: какие точки обязательно?»</li>
              <li>— «Есть редкое место/музей — расскажу детали»</li>
              <li>— «Сотрудничество: пресс-тур, проживание, экскурсия»</li>
            </ul>
          </div>
        </div>

        <div className="overflow-hidden rounded-[2rem] border border-slate-200/70 bg-white/60 shadow-sm">
          <div className="p-7 sm:p-10">
            <div className="font-display text-2xl font-semibold text-slate-900">
              Сообщение автору
            </div>
            <p className="mt-2 text-slate-600">
              Форма демонстрационная: сообщение не отправляется на сервер.
            </p>

            <form onSubmit={onSubmit} className="mt-6 space-y-4">
              <div>
                <label className="text-sm font-medium text-slate-700">
                  Имя
                </label>
                <input
                  name="name"
                  required
                  className="mt-2 w-full rounded-2xl border border-slate-200/70 bg-white/80 px-4 py-3 text-sm focus:border-sky-300 focus:outline-none"
                  placeholder="Как к вам обращаться"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-slate-700">
                  Email
                </label>
                <input
                  name="email"
                  type="email"
                  required
                  className="mt-2 w-full rounded-2xl border border-slate-200/70 bg-white/80 px-4 py-3 text-sm focus:border-sky-300 focus:outline-none"
                  placeholder="name@example.com"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-slate-700">
                  Сообщение
                </label>
                <textarea
                  name="message"
                  rows={5}
                  required
                  className="mt-2 w-full rounded-2xl border border-slate-200/70 bg-white/80 px-4 py-3 text-sm focus:border-sky-300 focus:outline-none"
                  placeholder="О чём хотите рассказать?"
                />
              </div>
              <button
                type="submit"
                className="w-full rounded-2xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
              >
                Отправить
              </button>

              <div
                className={`rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900 transition ${
                  sent ? "opacity-100" : "opacity-0"
                }`}
                aria-live="polite"
              >
                Сообщение «отправлено» (демо). Спасибо! В реальном проекте
                подключите API.
              </div>
              {error ? (
                <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-900">
                  {error}
                </div>
              ) : null}
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
