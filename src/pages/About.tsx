import { Link } from "react-router-dom";

import { useEffect } from "react";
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

export default function About() {
  useEffect(() => {
    setSEO({
      title: "О блоге — Города России и мира",
      description:
        "Блог о путешествиях по городам России с выездами в города мира: принципы, формат статей, автор и ответы на частые вопросы.",
      url: `${import.meta.env.VITE_SITE_URL || window.location.origin}/about`,
    });
  }, []);

  return (
    <section className="space-y-10">
      <div className="grid gap-8 lg:grid-cols-2">
        <div className="space-y-6">
          <SectionTitle
            eyebrow="о блоге"
            title="Тёплый путеводитель по городам России и мира"
            subtitle="Этот блог — про путешествия без спешки: акцент на России и города мира, культурная память и то, как места становятся близкими."
          />
          <div className="space-y-4 text-slate-700 leading-relaxed">
            <p>
              Я — автор и путешественница. Мне важно не «собрать» город, а
              услышать его ритм: как звучит утро на рынке, где прячется старый
              двор, какие истории хранит фасад.
            </p>
            <p>
              Здесь вы найдёте маршруты на 1–2 дня, небольшие исторические
              справки (ровно настолько, чтобы стало интересно), и заметки о
              культуре — без снобизма и с любовью к деталям.
            </p>
          </div>

          <div className="rounded-3xl border border-slate-200/70 bg-white/70 p-6">
            <div className="text-sm font-semibold">Принципы</div>
            <ul className="mt-3 space-y-2 text-sm text-slate-700">
              <li className="flex gap-2">
                <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-sky-500" />
                Точность в фактах и уважение к местам.
              </li>
              <li className="flex gap-2">
                <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-violet-400" />
                Эстетика и комфорт: маршрут должен быть красивым и реальным.
              </li>
              <li className="flex gap-2">
                <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-rose-400" />
                Локальность: маленькие места важны не меньше «главных».
              </li>
            </ul>
          </div>
        </div>

        <div className="rounded-[2rem] overflow-hidden border border-slate-200/70 bg-white/60 shadow-sm">
          <div className="p-7 sm:p-10">
            <div className="font-display text-2xl font-semibold text-slate-900">
              Как читать статьи
            </div>
            <p className="mt-3 text-slate-600 leading-relaxed">
              Каждый пост устроен одинаково — чтобы было легко планировать
              поездку.
            </p>

            <div className="mt-6 space-y-4">
              <div className="rounded-3xl border border-slate-200/70 bg-white/70 p-5">
                <div className="text-sm font-semibold">1) Сначала — настроение</div>
                <p className="mt-1 text-sm text-slate-600">
                  Короткий абзац, чтобы понять, «ваш» ли это город и темп.
                </p>
              </div>
              <div className="rounded-3xl border border-slate-200/70 bg-white/70 p-5">
                <div className="text-sm font-semibold">2) Потом — маршрут</div>
                <p className="mt-1 text-sm text-slate-600">
                  Опорные точки, откуда удобно строить прогулку.
                </p>
              </div>
              <div className="rounded-3xl border border-slate-200/70 bg-white/70 p-5">
                <div className="text-sm font-semibold">3) В конце — детали</div>
                <p className="mt-1 text-sm text-slate-600">
                  Еда, дворы, музеи, набережные, редкие места.
                </p>
              </div>
            </div>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Link
                to="/blog"
                className="inline-flex w-full items-center justify-center rounded-2xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 sm:w-auto"
              >
                Перейти к статьям
              </Link>
              <Link
                to="/contacts"
                className="inline-flex w-full items-center justify-center rounded-2xl bg-white px-5 py-3 text-sm font-semibold text-slate-900 ring-1 ring-slate-200 transition hover:bg-slate-50 sm:w-auto"
              >
                Связаться со мной
              </Link>
            </div>

            <div className="mt-8 text-xs text-slate-500">
              Подсказка для будущего расширения: легко добавить категории, карту
              городов, фото-галереи и «избранное».
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-[2rem] border border-slate-200/70 bg-white/70 p-8 shadow-sm">
        <div className="grid gap-8 lg:grid-cols-2">
          <div className="space-y-3">
            <div className="text-xs font-semibold uppercase tracking-widest text-sky-700/80">
              Автор
            </div>
            <h2 className="font-display text-2xl font-semibold text-slate-900">
              Привет! Я Аня, автор «Городов России и мира»
            </h2>
            <p className="text-slate-700 leading-relaxed">
              Люблю медленные прогулки, музеи без очередей и чай с видом на
              набережную. Пишу так, чтобы можно было собрать маршрут на уикенд и
              почувствовать город, а не «отметить» его.
            </p>
            <div className="flex flex-wrap gap-2 text-sm text-slate-600">
              <span className="rounded-full bg-slate-100 px-3 py-1 font-medium">
                Редактура
              </span>
              <span className="rounded-full bg-slate-100 px-3 py-1 font-medium">
                Фотографии
              </span>
              <span className="rounded-full bg-slate-100 px-3 py-1 font-medium">
                Маршруты
              </span>
            </div>
          </div>
          <div className="rounded-2xl bg-gradient-to-br from-sky-50 to-rose-50 p-6 ring-1 ring-slate-200/60">
            <div className="text-sm font-semibold text-slate-900">
              FAQ (коротко)
            </div>
            <ul className="mt-3 space-y-3 text-sm text-slate-700">
              <li>
                <span className="font-semibold text-slate-900">
                  Как часто выходят статьи?
                </span>
                <br />
                Раз в 2–3 недели или чаще, если в пути.
              </li>
              <li>
                <span className="font-semibold text-slate-900">
                  Можно ли предложить город?
                </span>
                <br />
                Да! Напишите в контакты — интересны редкие маршруты.
              </li>
              <li>
                <span className="font-semibold text-slate-900">
                  Фото ваши?
                </span>
                <br />
                Часть мои, часть — стоковые, пока дополняю собственными кадрами.
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className="rounded-[2rem] border border-slate-200/70 bg-white/70 p-8 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <SectionTitle
            eyebrow="карта городов"
            title="Куда уже сходили (и куда хочется)"
            subtitle="Список пополняется — подкиньте идеи!"
          />
          <Link
            to="/blog"
            className="rounded-2xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
          >
            Смотреть статьи
          </Link>
        </div>
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[
            "Ярославль",
            "Псков",
            "Мурманск",
            "Нижний Новгород",
            "Казань",
            "Владивосток",
            "Суздаль (в планах)",
            "Калининград (в планах)",
            "Томск (в планах)",
          ].map((city) => (
            <div
              key={city}
              className="rounded-2xl border border-slate-200/70 bg-white/80 px-4 py-3 text-sm font-semibold text-slate-800 shadow-sm"
            >
              {city}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
