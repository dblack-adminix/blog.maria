import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbPath = process.env.DB_PATH || path.join(__dirname, "..", "server", "data", "blog.db");
const db = new Database(dbPath);

const email = process.argv[2] || "admin@blog.local";

const user = db.prepare("SELECT id, email, name, role FROM users WHERE email = ?").get(email);
if (!user) {
  console.log(`User with email "${email}" not found`);
  process.exit(1);
}

db.prepare("UPDATE users SET role = 'admin' WHERE id = ?").run(user.id);
console.log(`User "${user.name}" (${user.email}) is now admin`);

// Show all users
const users = db.prepare("SELECT id, email, name, role FROM users").all();
console.log("\nAll users:");
users.forEach(u => console.log(`  - ${u.email} (${u.role})`));
