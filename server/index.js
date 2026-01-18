import express from "express";
import cors from "cors";
import { randomUUID } from "crypto";
import { repo, toSafeUser } from "./db.js";

const app = express();
const PORT = process.env.PORT || 5178;
const SESSION_HEADER = "x-auth-token";

app.use(cors());
app.use(express.json());
app.use((req, res, next) => {
  if (req.path === "/health" || req.path.startsWith("/api")) {
    res.setHeader("Cache-Control", "no-store");
  }
  next();
});

function requireAuth(req, res, next) {
  const token = req.header(SESSION_HEADER);
  if (!token) return res.status(401).json({ error: "Unauthorized" });
  const session = repo.getSession(token);
  if (!session) return res.status(401).json({ error: "Unauthorized" });
  req.user = { id: session.user_id, name: session.name, email: session.email, role: session.role };
  req.token = token;
  next();
}

function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== "admin") {
    return res.status(403).json({ error: "Forbidden" });
  }
  next();
}

app.get("/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// Posts
app.get("/api/posts", (_req, res) => {
  res.json(repo.listPosts());
});

app.get("/api/posts/:id", (req, res) => {
  const post = repo.getPost(req.params.id);
  if (!post) return res.status(404).json({ error: "Post not found" });
  res.json(post);
});

// Comments
app.get("/api/posts/:id/comments", (req, res) => {
  const post = repo.getPost(req.params.id);
  if (!post) return res.status(404).json({ error: "Post not found" });
  res.json(repo.listComments(req.params.id));
});

app.post("/api/posts/:id/comments", requireAuth, (req, res) => {
  const post = repo.getPost(req.params.id);
  if (!post) return res.status(404).json({ error: "Post not found" });
  const text = (req.body?.text || "").trim();
  if (!text) return res.status(400).json({ error: "Empty comment" });
  const id = randomUUID();
  repo.addComment({ id, postId: post.id, userId: req.user.id, text });
  res.status(201).json({
    id,
    text,
    createdAt: new Date().toISOString(),
    author: { id: req.user.id, name: req.user.name },
  });
});

// Auth
app.post("/api/auth/register", (req, res) => {
  const { email, name, password, role } = req.body || {};
  if (!email || !password || !name) {
    return res.status(400).json({ error: "email, name, password required" });
  }
  if (repo.findUserByEmail(email)) {
    return res.status(409).json({ error: "User already exists" });
  }
  const allowBootstrapAdmin = role === "admin" && repo.stats().users === 0;
  const user = repo.createUser({
    id: randomUUID(),
    email,
    name,
    password,
    role: allowBootstrapAdmin ? "admin" : "user",
  });
  const token = randomUUID();
  repo.createSession(token, user.id);
  res.status(201).json({ token, user: toSafeUser(user) });
});

app.post("/api/auth/login", (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ error: "email and password required" });
  }
  const user = repo.verifyUser(email, password);
  if (!user) {
    return res.status(401).json({ error: "Invalid credentials" });
  }
  const token = randomUUID();
  repo.createSession(token, user.id);
  res.json({ token, user: toSafeUser(user) });
});

app.get("/api/me", requireAuth, (req, res) => {
  res.json({ user: req.user, token: req.token });
});

// Admin
app.get("/api/admin/stats", requireAuth, requireAdmin, (_req, res) => {
  res.json(repo.stats());
});

app.get("/api/admin/comments", requireAuth, requireAdmin, (_req, res) => {
  res.json(repo.listAllComments());
});

app.delete("/api/admin/comments/:id", requireAuth, requireAdmin, (req, res) => {
  repo.deleteComment(req.params.id);
  res.status(204).end();
});

// Admin posts CRUD (минимально)
app.get("/api/admin/posts", requireAuth, requireAdmin, (_req, res) => {
  res.json(repo.listPosts());
});

app.post("/api/admin/posts", requireAuth, requireAdmin, (req, res) => {
  const { title, city, date, excerpt } = req.body || {};
  if (!title || !city || !date) {
    return res.status(400).json({ error: "title, city, date required" });
  }
  const id = req.body.id || randomUUID();
  const created = repo.createPost({
    id,
    title,
    city,
    date,
    readTime: req.body.readTime || "",
    category: req.body.category || null,
    tags: req.body.tags || [],
    excerpt: excerpt || "",
    content: req.body.content || [],
    facts: req.body.facts || [],
    cover: req.body.cover || {},
    image: req.body.image,
    imageAlt: req.body.imageAlt,
  });
  res.status(201).json(created);
});

app.put("/api/admin/posts/:id", requireAuth, requireAdmin, (req, res) => {
  const updated = repo.updatePost(req.params.id, req.body || {});
  if (!updated) return res.status(404).json({ error: "Post not found" });
  res.json(updated);
});

app.delete("/api/admin/posts/:id", requireAuth, requireAdmin, (req, res) => {
  repo.deletePost(req.params.id);
  res.status(204).end();
});

// Admin users
app.get("/api/admin/users", requireAuth, requireAdmin, (_req, res) => {
  res.json(repo.listUsers());
});

app.post("/api/admin/users", requireAuth, requireAdmin, (req, res) => {
  const { email, name, password, role } = req.body || {};
  if (!email || !password || !name) {
    return res.status(400).json({ error: "email, name, password required" });
  }
  if (repo.findUserByEmail(email)) {
    return res.status(409).json({ error: "User already exists" });
  }
  const user = repo.createUser({
    id: randomUUID(),
    email,
    name,
    password,
    role: role === "admin" ? "admin" : "user",
  });
  res.status(201).json(toSafeUser(user));
});

app.patch("/api/admin/users/:id", requireAuth, requireAdmin, (req, res) => {
  if (req.params.id === req.user.id) {
    return res.status(400).json({ error: "Cannot modify yourself" });
  }
  const role = req.body?.role;
  if (!role || (role !== "admin" && role !== "user")) {
    return res.status(400).json({ error: "role must be admin or user" });
  }
  const updated = repo.updateUserRole(req.params.id, role);
  if (!updated) return res.status(404).json({ error: "User not found" });
  res.json(toSafeUser(updated));
});

app.delete("/api/admin/users/:id", requireAuth, requireAdmin, (req, res) => {
  if (req.params.id === req.user.id) {
    return res.status(400).json({ error: "Cannot delete yourself" });
  }
  repo.deleteUser(req.params.id);
  res.status(204).end();
});

app.listen(PORT, () => {
  console.log(`API server listening on http://localhost:${PORT}`);
});
