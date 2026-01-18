import { useCallback, useEffect, useMemo, useState } from "react";

import { AdminUserDto, api } from "../../api/client";
import { useAuth } from "../../state/auth";

type RoleFilter = "" | "admin" | "user";

function getCreatedAt(u: AdminUserDto) {
  return u.createdAt || u.created_at || "";
}

export default function AdminUsers() {
  const { token, user: currentUser } = useAuth();
  const [users, setUsers] = useState<AdminUserDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [query, setQuery] = useState("");
  const [role, setRole] = useState<RoleFilter>("");

  const [createOpen, setCreateOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [createEmail, setCreateEmail] = useState("");
  const [createName, setCreateName] = useState("");
  const [createPassword, setCreatePassword] = useState("");
  const [createRole, setCreateRole] = useState<"admin" | "user">("user");

  const load = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const list = await api.users(token);
      setUsers(list);
    } catch (err: any) {
      setError(err.message || "Ошибка загрузки");
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return users.filter((u) => {
      const matchesQuery = normalized
        ? [u.name, u.email, u.role].join(" ").toLowerCase().includes(normalized)
        : true;
      const matchesRole = role ? u.role === role : true;
      return matchesQuery && matchesRole;
    });
  }, [query, role, users]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setError(null);
    setCreating(true);
    try {
      const created = await api.createUser(
        {
          email: createEmail.trim(),
          name: createName.trim(),
          password: createPassword,
          role: createRole,
        },
        token,
      );
      setUsers((prev) => [created, ...prev]);
      setCreateOpen(false);
      setCreateEmail("");
      setCreateName("");
      setCreatePassword("");
      setCreateRole("user");
    } catch (err: any) {
      setError(err.message || "Не удалось создать пользователя");
    } finally {
      setCreating(false);
    }
  };

  const handleSetRole = async (id: string, next: "admin" | "user") => {
    if (!token) return;
    setError(null);
    try {
      const updated = await api.setUserRole(id, next, token);
      setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, role: updated.role } : u)));
    } catch (err: any) {
      setError(err.message || "Не удалось изменить роль");
    }
  };

  const handleDelete = async (id: string) => {
    if (!token) return;
    const ok = window.confirm("Удалить пользователя? Его комментарии тоже будут удалены.");
    if (!ok) return;
    setError(null);
    try {
      await api.deleteUser(id, token);
      setUsers((prev) => prev.filter((u) => u.id !== id));
    } catch (err: any) {
      setError(err.message || "Не удалось удалить пользователя");
    }
  };

  return (
    <section className="space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <div className="text-xs font-semibold uppercase tracking-widest text-sky-700/80">
            Доступ
          </div>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-slate-900">
            Пользователи
          </h1>
          <p className="text-sm text-slate-600">Роли и управление аккаунтами.</p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={load}
            className="rounded-2xl bg-white px-4 py-2 text-sm font-semibold text-slate-900 ring-1 ring-slate-200/70 transition hover:bg-slate-50"
          >
            Обновить
          </button>
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="rounded-2xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800"
          >
            Новый пользователь
          </button>
        </div>
      </header>

      {error ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-900">
          {error}
        </div>
      ) : null}

      <div className="rounded-3xl border border-slate-200/70 bg-white/70 p-4 shadow-sm">
        <div className="grid gap-3 lg:grid-cols-12">
          <label className="lg:col-span-8">
            <span className="sr-only">Поиск</span>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Поиск по имени, email…"
              className="w-full rounded-2xl border border-slate-200/70 bg-white/80 px-4 py-3 text-sm focus:border-sky-300 focus:outline-none"
            />
          </label>

          <div className="lg:col-span-4">
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as RoleFilter)}
              className="w-full rounded-2xl border border-slate-200/70 bg-white/80 px-4 py-3 text-sm font-semibold text-slate-700 focus:border-sky-300 focus:outline-none"
            >
              <option value="">Все роли</option>
              <option value="admin">admin</option>
              <option value="user">user</option>
            </select>
          </div>
        </div>
      </div>

      <div className="rounded-3xl border border-slate-200/70 bg-white/70 shadow-sm">
        {loading ? (
          <div className="p-6 text-sm text-slate-600">Загрузка…</div>
        ) : filtered.length === 0 ? (
          <div className="p-6 text-sm text-slate-600">Пользователей не найдено.</div>
        ) : (
          <>
            <div className="hidden overflow-x-auto md:block">
              <table className="min-w-full text-sm">
                <thead className="border-b border-slate-200/70 bg-white/60 text-left text-xs font-semibold uppercase tracking-widest text-slate-500">
                  <tr>
                    <th className="px-5 py-3">Пользователь</th>
                    <th className="px-5 py-3">Роль</th>
                    <th className="px-5 py-3">Комментарии</th>
                    <th className="px-5 py-3">Создан</th>
                    <th className="px-5 py-3 text-right">Действия</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/70">
                  {filtered.map((u) => {
                    const isSelf = currentUser?.id === u.id;
                    const createdAt = getCreatedAt(u);
                    return (
                      <tr key={u.id} className="bg-white/70">
                        <td className="px-5 py-4">
                          <div className="font-semibold text-slate-900">{u.name}</div>
                          <div className="mt-1 text-xs text-slate-500">{u.email}</div>
                        </td>
                        <td className="px-5 py-4">
                          <select
                            value={u.role}
                            disabled={isSelf}
                            onChange={(e) => handleSetRole(u.id, e.target.value as "admin" | "user")}
                            className="rounded-xl border border-slate-200/70 bg-white/80 px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm transition focus:border-sky-300 focus:outline-none disabled:opacity-60"
                          >
                            <option value="admin">admin</option>
                            <option value="user">user</option>
                          </select>
                        </td>
                        <td className="px-5 py-4 text-slate-700">{u.commentsCount ?? "—"}</td>
                        <td className="px-5 py-4 text-slate-700">
                          {createdAt ? new Date(createdAt).toLocaleString("ru-RU") : "—"}
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              disabled={isSelf}
                              onClick={() => handleDelete(u.id)}
                              className="rounded-xl bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                              Удалить
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="divide-y divide-slate-200/70 md:hidden">
              {filtered.map((u) => {
                const isSelf = currentUser?.id === u.id;
                const createdAt = getCreatedAt(u);
                return (
                  <div key={u.id} className="p-4">
                    <div className="font-semibold text-slate-900">{u.name}</div>
                    <div className="mt-1 text-xs text-slate-500">{u.email}</div>
                    <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span>Роль:</span>
                      <select
                        value={u.role}
                        disabled={isSelf}
                        onChange={(e) => handleSetRole(u.id, e.target.value as "admin" | "user")}
                        className="rounded-xl border border-slate-200/70 bg-white/80 px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm transition focus:border-sky-300 focus:outline-none disabled:opacity-60"
                      >
                        <option value="admin">admin</option>
                        <option value="user">user</option>
                      </select>
                      <span>Комментариев: {u.commentsCount ?? "—"}</span>
                      <span>
                        Создан: {createdAt ? new Date(createdAt).toLocaleString("ru-RU") : "—"}
                      </span>
                    </div>
                    <div className="mt-3">
                      <button
                        type="button"
                        disabled={isSelf}
                        onClick={() => handleDelete(u.id)}
                        className="rounded-xl bg-rose-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        Удалить
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>

      {createOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-slate-900/30 backdrop-blur-sm"
            onClick={() => (creating ? null : setCreateOpen(false))}
          />
          <div className="relative w-full max-w-lg rounded-[2rem] border border-slate-200/70 bg-white/90 p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="text-xs font-semibold uppercase tracking-widest text-slate-500">
                  Пользователь
                </div>
                <div className="mt-1 font-display text-2xl font-semibold text-slate-900">
                  Новый аккаунт
                </div>
              </div>
              <button
                type="button"
                onClick={() => (creating ? null : setCreateOpen(false))}
                className="rounded-2xl bg-white px-3 py-2 text-sm font-semibold text-slate-900 ring-1 ring-slate-200 transition hover:bg-slate-50 disabled:opacity-60"
                disabled={creating}
              >
                Закрыть
              </button>
            </div>

            <form onSubmit={handleCreate} className="mt-6 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="text-sm font-medium text-slate-700">Имя</label>
                  <input
                    value={createName}
                    onChange={(e) => setCreateName(e.target.value)}
                    className="mt-2 w-full rounded-2xl border border-slate-200/70 bg-white px-4 py-3 text-sm focus:border-sky-300 focus:outline-none"
                    required
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-sm font-medium text-slate-700">Email</label>
                  <input
                    type="email"
                    value={createEmail}
                    onChange={(e) => setCreateEmail(e.target.value)}
                    className="mt-2 w-full rounded-2xl border border-slate-200/70 bg-white px-4 py-3 text-sm focus:border-sky-300 focus:outline-none"
                    required
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-sm font-medium text-slate-700">Пароль</label>
                  <input
                    type="password"
                    value={createPassword}
                    onChange={(e) => setCreatePassword(e.target.value)}
                    className="mt-2 w-full rounded-2xl border border-slate-200/70 bg-white px-4 py-3 text-sm focus:border-sky-300 focus:outline-none"
                    required
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-sm font-medium text-slate-700">Роль</label>
                  <select
                    value={createRole}
                    onChange={(e) => setCreateRole(e.target.value as "admin" | "user")}
                    className="mt-2 w-full rounded-2xl border border-slate-200/70 bg-white px-4 py-3 text-sm font-semibold text-slate-700 focus:border-sky-300 focus:outline-none"
                  >
                    <option value="user">user</option>
                    <option value="admin">admin</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row">
                <button
                  type="submit"
                  disabled={creating}
                  className="inline-flex w-full items-center justify-center rounded-2xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                >
                  {creating ? "Создаю…" : "Создать"}
                </button>
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
                  disabled={creating}
                  className="inline-flex w-full items-center justify-center rounded-2xl bg-white px-5 py-3 text-sm font-semibold text-slate-900 ring-1 ring-slate-200 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                >
                  Отмена
                </button>
              </div>

              <div className="text-xs text-slate-500">
                Совет: используйте менеджер паролей и уникальные пароли для админов.
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </section>
  );
}

