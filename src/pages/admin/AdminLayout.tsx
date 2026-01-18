import { useState } from "react";
import { Link, NavLink, Navigate, Outlet } from "react-router-dom";

import { useAuth } from "../../state/auth";

const navItems = [
  { to: "/admin", label: "Дашборд" },
  { to: "/admin/posts", label: "Посты" },
  { to: "/admin/users", label: "Пользователи" },
  { to: "/admin/comments", label: "Комментарии" },
] as const;

function navLinkClass(isActive: boolean) {
  const base =
    "inline-flex items-center justify-center rounded-2xl px-4 py-2 text-sm font-semibold transition focus-visible:outline-none";
  const on = "bg-slate-900 text-white";
  const off = "bg-white/70 text-slate-800 ring-1 ring-slate-200/70 hover:bg-white";
  return `${base} ${isActive ? on : off}`;
}

export default function AdminLayout() {
  const { user, token, login, logout, loading } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await login(email, password);
    } catch (err: any) {
      setError(err.message || "Ошибка авторизации");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 px-4 py-10">
        <div className="mx-auto max-w-md rounded-3xl border border-slate-200/70 bg-white/70 p-6 shadow-sm">
          <div className="h-4 w-40 animate-pulse rounded bg-slate-200/70" />
          <div className="mt-4 h-10 w-full animate-pulse rounded-2xl bg-slate-200/70" />
          <div className="mt-3 h-10 w-full animate-pulse rounded-2xl bg-slate-200/70" />
        </div>
      </div>
    );
  }

  if (!user || !token) {
    return (
      <div className="min-h-screen bg-slate-50 px-4 py-10">
        <div className="mx-auto w-full max-w-md space-y-6">
          <header className="space-y-2">
            <div className="text-xs font-semibold uppercase tracking-widest text-sky-700/80">
              Админка
            </div>
            <h1 className="font-display text-3xl font-semibold tracking-tight text-slate-900">
              Вход
            </h1>
            <p className="text-sm text-slate-600">Доступ только для администраторов.</p>
          </header>

          <form
            onSubmit={handleLogin}
            className="space-y-4 rounded-3xl border border-slate-200/70 bg-white/70 p-6 shadow-sm"
          >
            <div>
              <label className="text-sm font-medium text-slate-700">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-2 w-full rounded-2xl border border-slate-200/70 bg-white/80 px-4 py-3 text-sm focus:border-sky-300 focus:outline-none"
                required
              />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700">Пароль</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-2 w-full rounded-2xl border border-slate-200/70 bg-white/80 px-4 py-3 text-sm focus:border-sky-300 focus:outline-none"
                required
              />
            </div>

            {error ? (
              <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-900">
                {error}
              </div>
            ) : null}

            <button
              type="submit"
              className="w-full rounded-2xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
            >
              Войти
            </button>

            <div className="text-xs text-slate-500">
              Вернуться на сайт:{" "}
              <Link to="/" className="font-semibold text-sky-700 hover:text-sky-800">
                главная
              </Link>
            </div>
          </form>
        </div>
      </div>
    );
  }

  if (user.role !== "admin") {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/80 backdrop-blur supports-[backdrop-filter]:bg-white/70">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="min-w-0">
            <div className="truncate font-display text-lg font-semibold tracking-tight text-slate-900">
              Города России и мира — админка
            </div>
            <div className="hidden truncate text-xs text-slate-500 sm:block">
              {user.name} • {user.email}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to="/"
              className="rounded-2xl bg-white/70 px-4 py-2 text-sm font-semibold text-slate-900 ring-1 ring-slate-200/70 transition hover:bg-white"
            >
              На сайт
            </Link>
            <button
              type="button"
              onClick={logout}
              className="rounded-2xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800"
            >
              Выйти
            </button>
          </div>
        </div>
      </div>

      <a
        href="#admin-main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-xl focus:bg-white focus:px-4 focus:py-2 focus:shadow-soft"
      >
        Перейти к содержимому
      </a>

      <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:flex lg:gap-6">
        <aside className="lg:w-64">
          <div className="rounded-3xl border border-slate-200/70 bg-white/70 p-4 shadow-sm">
            <div className="text-xs font-semibold uppercase tracking-widest text-slate-500">
              Навигация
            </div>
            <nav className="mt-3 flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:gap-1">
              {navItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === "/admin"}
                  className={({ isActive }) => navLinkClass(isActive)}
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>
          </div>
        </aside>

        <main id="admin-main" className="mt-6 flex-1 lg:mt-0">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
