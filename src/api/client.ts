// По умолчанию используем same-origin (Vite проксирует /api -> backend),
// чтобы сайт открывался с телефона по LAN без настройки env.
const API_URL = import.meta.env.VITE_API_URL || "";

export type ApiError = { error: string };

export type PostDto = {
  id: string;
  title: string;
  city: string;
  date: string;
  readTime?: string;
  category?: string;
  tags: string[];
  excerpt: string;
  content: string[];
  facts: Array<{ label: string; value: string }>;
  cover: { a: string; b: string };
  image?: string;
  imageAlt?: string;
};

export type CreatePostPayload = {
  id?: string;
  title: string;
  city: string;
  date: string;
  readTime?: string;
  category?: string;
  tags?: string[];
  excerpt?: string;
  content?: string[];
  facts?: Array<{ label: string; value: string }>;
  cover?: { a?: string; b?: string };
  image?: string;
  imageAlt?: string;
};

export type AdminUserDto = {
  id: string;
  email: string;
  name: string;
  role: "admin" | "user";
  createdAt?: string;
  created_at?: string;
  commentsCount?: number;
};

async function request<T>(path: string, init: RequestInit = {}, token?: string): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    cache: init.cache ?? "no-store",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { "x-auth-token": token } : {}),
      ...(init.headers || {}),
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error((data as ApiError)?.error || "Request failed");
  }
  return data as T;
}

export const api = {
  async posts() {
    return request<PostDto[]>("/api/posts");
  },
  async post(id: string) {
    return request<PostDto>(`/api/posts/${encodeURIComponent(id)}`);
  },
  async login(email: string, password: string) {
    return request<{ token: string; user: { id: string; name: string; role: string; email: string } }>(
      "/api/auth/login",
      {
        method: "POST",
        body: JSON.stringify({ email, password }),
      },
    );
  },
  async me(token: string) {
    return request<{ user: { id: string; name: string; role: string; email: string } }>(
      "/api/me",
      {},
      token,
    );
  },
  async stats(token: string) {
    return request<{ posts: number; users: number; comments: number }>("/api/admin/stats", {}, token);
  },
  async listComments(token: string) {
    return request<
      Array<{
        id: string;
        text: string;
        createdAt: string;
        postId: string;
        postTitle?: string;
        postCity?: string;
        author: { id: string; name: string };
      }>
    >("/api/admin/comments", {}, token);
  },
  async deleteComment(id: string, token: string) {
    await request(`/api/admin/comments/${id}`, { method: "DELETE" }, token);
  },
  async adminPosts(token: string) {
    return request<PostDto[]>("/api/admin/posts", {}, token);
  },
  async createPost(payload: CreatePostPayload, token: string) {
    return request<PostDto>(
      "/api/admin/posts",
      {
        method: "POST",
        body: JSON.stringify(payload),
      },
      token,
    );
  },
  async updatePost(id: string, payload: CreatePostPayload, token: string) {
    return request<PostDto>(
      `/api/admin/posts/${encodeURIComponent(id)}`,
      {
        method: "PUT",
        body: JSON.stringify(payload),
      },
      token,
    );
  },
  async deletePost(id: string, token: string) {
    await request(`/api/admin/posts/${id}`, { method: "DELETE" }, token);
  },
  async users(token: string) {
    return request<AdminUserDto[]>("/api/admin/users", {}, token);
  },
  async createUser(
    payload: { email: string; name: string; password: string; role?: "admin" | "user" },
    token: string,
  ) {
    return request<AdminUserDto>(
      "/api/admin/users",
      {
        method: "POST",
        body: JSON.stringify(payload),
      },
      token,
    );
  },
  async setUserRole(id: string, role: "admin" | "user", token: string) {
    return request<AdminUserDto>(
      `/api/admin/users/${encodeURIComponent(id)}`,
      {
        method: "PATCH",
        body: JSON.stringify({ role }),
      },
      token,
    );
  },
  async deleteUser(id: string, token: string) {
    await request(`/api/admin/users/${encodeURIComponent(id)}`, { method: "DELETE" }, token);
  },
};
