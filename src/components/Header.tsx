import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";

const navItems = [
  { to: "/", label: "Главная" },
  { to: "/blog", label: "Блог" },
  { to: "/about", label: "О блоге" },
  { to: "/contacts", label: "Контакты" },
  { to: "/admin", label: "Админка" },
] as const;

function isNavActive(pathname: string, to: (typeof navItems)[number]["to"]) {
  if (to === "/") return pathname === "/";
  return pathname === to || pathname.startsWith(`${to}/`);
}

export default function Header() {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [pathname]);

  const linkClasses = (active: boolean) => {
    const base =
      "px-3 py-2 rounded-xl text-sm font-medium transition focus-visible:outline-none";
    const on = "bg-sky-50 text-sky-800 ring-1 ring-sky-100";
    const off = "text-slate-700 hover:text-slate-900 hover:bg-white/70";
    return `${base} ${active ? on : off}`;
  };

  return (
    <header className="fixed inset-x-0 top-0 z-40">
      <div className="border-b border-slate-200/70 bg-white/85 backdrop-blur supports-[backdrop-filter]:bg-white/70">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <Link to="/" className="group flex items-center gap-3 min-w-0">
            <div className="h-9 w-9 rounded-2xl bg-gradient-to-br from-sky-500 to-violet-400 ring-1 ring-white/60 shadow-sm" />
            <div className="min-w-0 leading-tight">
              <div className="font-display text-lg font-semibold tracking-tight text-slate-900">
                Города России и мира
              </div>
              <div className="hidden text-xs text-slate-500 sm:block">
                путешествия • история • культура
              </div>
            </div>
          </Link>

          <nav
            className="hidden items-center gap-1 md:flex"
            aria-label="Навигация"
          >
            {navItems.map((item) => {
              const active = isNavActive(pathname, item.to);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  aria-current={active ? "page" : undefined}
                  className={linkClasses(active)}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="md:hidden">
            <button
              type="button"
              aria-expanded={open}
              aria-controls="mobileMenu"
              onClick={() => setOpen((prev) => !prev)}
              className="inline-flex items-center justify-center rounded-xl px-3 py-2 text-sm font-medium text-slate-700 ring-1 ring-slate-200/70 transition hover:bg-white/70"
            >
              Меню
            </button>
          </div>
        </div>

        <div
          id="mobileMenu"
          className={`md:hidden border-t border-slate-200/70 bg-white/90 backdrop-blur ${
            open ? "block" : "hidden"
          }`}
        >
          <div className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-3 sm:px-6">
            {navItems.map((item) => {
              const active = isNavActive(pathname, item.to);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  aria-current={active ? "page" : undefined}
                  className={linkClasses(active)}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </header>
  );
}
