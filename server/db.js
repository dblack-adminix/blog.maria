import Database from "better-sqlite3";
import { readFileSync } from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { randomBytes, pbkdf2Sync } from "crypto";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbPath = process.env.DB_PATH || path.join(__dirname, "data", "blog.db");
const db = new Database(dbPath);
db.pragma("foreign_keys = ON");

function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  const hash = pbkdf2Sync(password, salt, 10000, 64, "sha512").toString("hex");
  return `${salt}:${hash}`;
}

function verifyPassword(password, stored) {
  const [salt, hash] = stored.split(":");
  const check = pbkdf2Sync(password, salt, 10000, 64, "sha512").toString("hex");
  return check === hash;
}

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'user',
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS sessions (
    token TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at TEXT NOT NULL,
    expires_at TEXT
  );

  CREATE TABLE IF NOT EXISTS posts (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    city TEXT NOT NULL,
    date TEXT NOT NULL,
    read_time TEXT,
    category TEXT,
    tags TEXT,
    excerpt TEXT,
    content TEXT,
    facts TEXT,
    cover_a TEXT,
    cover_b TEXT,
    image TEXT,
    image_alt TEXT,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS comments (
    id TEXT PRIMARY KEY,
    post_id TEXT NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    text TEXT NOT NULL,
    created_at TEXT NOT NULL
  );
`);

// Seed posts if empty
const postCount = db.prepare("SELECT COUNT(*) as c FROM posts").get().c;
if (postCount === 0) {
  const postsPath = path.join(__dirname, "data", "posts.json");
  const posts = JSON.parse(readFileSync(postsPath, "utf-8"));
  const insert = db.prepare(`
    INSERT INTO posts (id, title, city, date, read_time, category, tags, excerpt, content, facts, cover_a, cover_b, image, image_alt, created_at)
    VALUES (@id, @title, @city, @date, @readTime, @category, @tags, @excerpt, @content, @facts, @coverA, @coverB, @image, @imageAlt, @createdAt)
  `);
  const now = new Date().toISOString();
  const tx = db.transaction((rows) => {
    rows.forEach((p) =>
      insert.run({
        id: p.id,
        title: p.title,
        city: p.city,
        date: p.date,
        readTime: p.readTime,
        category: p.category,
        tags: JSON.stringify(p.tags),
        excerpt: p.excerpt,
        content: JSON.stringify(p.content),
        facts: JSON.stringify(p.facts),
        coverA: p.cover.a,
        coverB: p.cover.b,
        image: p.image,
        imageAlt: p.imageAlt,
        createdAt: now,
      }),
    );
  });
  tx(posts);
}

function mapPost(row) {
  if (!row) return null;
  return {
    id: row.id,
    title: row.title,
    city: row.city,
    date: row.date,
    readTime: row.read_time || "",
    category: row.category || "",
    tags: JSON.parse(row.tags || "[]"),
    excerpt: row.excerpt || "",
    content: JSON.parse(row.content || "[]"),
    facts: JSON.parse(row.facts || "[]"),
    cover: { a: row.cover_a || "#0ea5e9", b: row.cover_b || "#8b5cf6" },
    image: row.image || "",
    imageAlt: row.image_alt || "",
  };
}

export const repo = {
  createUser({ id, email, name, password, role }) {
    const createdAt = new Date().toISOString();
    db.prepare(
      `INSERT INTO users (id, email, name, password_hash, role, created_at)
       VALUES (@id, @email, @name, @passwordHash, @role, @createdAt)`,
    ).run({
      id,
      email,
      name,
      passwordHash: hashPassword(password),
      role: role || "user",
      createdAt,
    });
    return this.findUserById(id);
  },
  findUserByEmail(email) {
    return db.prepare("SELECT * FROM users WHERE email = ?").get(email);
  },
  findUserById(id) {
    return db.prepare("SELECT id, email, name, role, created_at FROM users WHERE id = ?").get(id);
  },
  listUsers() {
    return db
      .prepare(
        `SELECT u.id, u.email, u.name, u.role, u.created_at,
                (SELECT COUNT(*) FROM comments c WHERE c.user_id = u.id) as comments_count
           FROM users u
          ORDER BY u.created_at DESC`,
      )
      .all()
      .map((u) => ({
        id: u.id,
        email: u.email,
        name: u.name,
        role: u.role,
        createdAt: u.created_at,
        commentsCount: u.comments_count,
      }));
  },
  updateUserRole(id, role) {
    db.prepare(`UPDATE users SET role = ? WHERE id = ?`).run(role, id);
    return this.findUserById(id);
  },
  deleteUser(id) {
    db.prepare(`DELETE FROM users WHERE id = ?`).run(id);
  },
  verifyUser(email, password) {
    const row = db.prepare("SELECT * FROM users WHERE email = ?").get(email);
    if (!row) return null;
    if (!verifyPassword(password, row.password_hash)) return null;
    return { id: row.id, email: row.email, name: row.name, role: row.role, created_at: row.created_at };
  },
  createSession(token, userId, expiresAt) {
    db.prepare(
      `INSERT INTO sessions (token, user_id, created_at, expires_at)
       VALUES (?, ?, ?, ?)`,
    ).run(token, userId, new Date().toISOString(), expiresAt || null);
  },
  getSession(token) {
    return db.prepare(
      `SELECT s.token, s.user_id, u.name, u.email, u.role
         FROM sessions s
         JOIN users u ON u.id = s.user_id
        WHERE s.token = ?`,
    ).get(token);
  },
  listPosts() {
    return db
      .prepare(
        `SELECT id, title, city, date, read_time, category, tags, excerpt, content, facts, cover_a, cover_b, image, image_alt
           FROM posts
           ORDER BY date DESC`,
      )
      .all()
      .map(mapPost);
  },
  getPost(id) {
    return mapPost(
      db.prepare(
        `SELECT id, title, city, date, read_time, category, tags, excerpt, content, facts, cover_a, cover_b, image, image_alt
           FROM posts WHERE id = ?`,
      ).get(id),
    );
  },
  createPost({
    id,
    title,
    city,
    date,
    readTime,
    category,
    tags = [],
    excerpt,
    content = [],
    facts = [],
    cover = { a: "#0ea5e9", b: "#8b5cf6" },
    image,
    imageAlt,
  }) {
    const createdAt = new Date().toISOString();
    db.prepare(
      `INSERT INTO posts (id, title, city, date, read_time, category, tags, excerpt, content, facts, cover_a, cover_b, image, image_alt, created_at)
       VALUES (@id, @title, @city, @date, @readTime, @category, @tags, @excerpt, @content, @facts, @coverA, @coverB, @image, @imageAlt, @createdAt)`,
    ).run({
      id,
      title,
      city,
      date,
      readTime,
      category: category || null,
      tags: JSON.stringify(tags || []),
      excerpt: excerpt || "",
      content: JSON.stringify(content || []),
      facts: JSON.stringify(facts || []),
      coverA: cover?.a || null,
      coverB: cover?.b || null,
      image: image || null,
      imageAlt: imageAlt || null,
      createdAt,
    });
    return this.getPost(id);
  },
  updatePost(id, data) {
    const current = this.getPost(id);
    if (!current) return null;
    const merged = {
      ...current,
      ...data,
      cover: { ...current.cover, ...(data.cover || {}) },
    };
    db.prepare(
      `UPDATE posts
          SET title=@title, city=@city, date=@date, read_time=@readTime, category=@category, tags=@tags,
              excerpt=@excerpt, content=@content, facts=@facts, cover_a=@coverA, cover_b=@coverB,
              image=@image, image_alt=@imageAlt
        WHERE id=@id`,
    ).run({
      id,
      title: merged.title,
      city: merged.city,
      date: merged.date,
      readTime: merged.readTime,
      category: merged.category || null,
      tags: JSON.stringify(merged.tags || []),
      excerpt: merged.excerpt || "",
      content: JSON.stringify(merged.content || []),
      facts: JSON.stringify(merged.facts || []),
      coverA: merged.cover?.a || null,
      coverB: merged.cover?.b || null,
      image: merged.image || null,
      imageAlt: merged.imageAlt || null,
    });
    return this.getPost(id);
  },
  deletePost(id) {
    db.prepare(`DELETE FROM posts WHERE id = ?`).run(id);
  },
  addComment({ id, postId, userId, text }) {
    db.prepare(
      `INSERT INTO comments (id, post_id, user_id, text, created_at)
       VALUES (?, ?, ?, ?, ?)`,
    ).run(id, postId, userId, text, new Date().toISOString());
  },
  deleteComment(id) {
    db.prepare(`DELETE FROM comments WHERE id = ?`).run(id);
  },
  listAllComments() {
    return db
      .prepare(
        `SELECT c.id, c.text, c.created_at, c.post_id, u.id as user_id, u.name, p.title as post_title, p.city as post_city
           FROM comments c
           JOIN users u ON u.id = c.user_id
           LEFT JOIN posts p ON p.id = c.post_id
          ORDER BY c.created_at DESC`,
      )
      .all()
      .map((c) => ({
        id: c.id,
        text: c.text,
        createdAt: c.created_at,
        postId: c.post_id,
        postTitle: c.post_title,
        postCity: c.post_city,
        author: { id: c.user_id, name: c.name },
      }));
  },
  listComments(postId) {
    return db
      .prepare(
        `SELECT c.id, c.text, c.created_at, u.id as user_id, u.name
           FROM comments c
           JOIN users u ON u.id = c.user_id
          WHERE c.post_id = ?
          ORDER BY c.created_at DESC`,
      )
      .all(postId)
      .map((c) => ({
        id: c.id,
        text: c.text,
        createdAt: c.created_at,
        author: { id: c.user_id, name: c.name },
      }));
  },
  stats() {
    const posts = db.prepare("SELECT COUNT(*) as c FROM posts").get().c;
    const users = db.prepare("SELECT COUNT(*) as c FROM users").get().c;
    const comments = db.prepare("SELECT COUNT(*) as c FROM comments").get().c;
    return { posts, users, comments };
  },
};

export function toSafeUser(row) {
  if (!row) return null;
  const { password_hash, ...safe } = row;
  return safe;
}
