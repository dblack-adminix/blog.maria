export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-slate-200/70 bg-white/60">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-10 text-sm text-slate-600 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div>
          <div className="font-display text-lg font-semibold text-slate-900">
            Города России и мира
          </div>
          <p className="mt-1 text-slate-600">
            Тёплые маршруты по России и миру: города, история и культурные детали.
          </p>
        </div>
        <p className="text-slate-500">
          © {year} • новые статьи — по мере вдохновения.
        </p>
      </div>
    </footer>
  );
}
