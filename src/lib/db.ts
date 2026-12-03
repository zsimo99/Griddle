import "server-only";
import { existsSync, mkdirSync, readFileSync, renameSync } from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { hashPassword } from "./password";
import { SEED_DATA } from "./seed-data";
import type { StoreData } from "./types";

const DATA_DIR = path.join(process.cwd(), "data");
const DB_PATH = process.env.DATABASE_PATH ?? path.join(DATA_DIR, "griddle.db");
const LEGACY_JSON_PATH = path.join(DATA_DIR, "store.json");

const SCHEMA = `
CREATE TABLE IF NOT EXISTS categories (
  id               TEXT PRIMARY KEY,
  slug             TEXT NOT NULL UNIQUE,
  name             TEXT NOT NULL,
  description      TEXT NOT NULL DEFAULT '',
  icon             TEXT NOT NULL DEFAULT 'utensils',
  discount_percent INTEGER NOT NULL DEFAULT 0 CHECK (discount_percent BETWEEN 0 AND 90),
  sort_order       INTEGER NOT NULL DEFAULT 0,
  created_at       TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS products (
  id               TEXT PRIMARY KEY,
  name             TEXT NOT NULL,
  description      TEXT NOT NULL DEFAULT '',
  price            REAL NOT NULL CHECK (price > 0),
  image            TEXT NOT NULL,
  category_id      TEXT NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
  discount_percent INTEGER NOT NULL DEFAULT 0 CHECK (discount_percent BETWEEN 0 AND 90),
  is_popular       INTEGER NOT NULL DEFAULT 0,
  created_at       TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category_id);

CREATE TABLE IF NOT EXISTS admins (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  username      TEXT NOT NULL UNIQUE COLLATE NOCASE,
  password_hash TEXT NOT NULL,
  created_at    TEXT NOT NULL DEFAULT (datetime('now')),
  last_login_at TEXT
);
`;

type GlobalWithDb = typeof globalThis & { __griddleDb?: DatabaseSync };

export function insertStoreData(db: DatabaseSync, data: StoreData) {
  const insertCategory = db.prepare(
    `INSERT INTO categories (id, slug, name, description, icon, discount_percent, sort_order)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  );
  const insertProduct = db.prepare(
    `INSERT INTO products (id, name, description, price, image, category_id, discount_percent, is_popular)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  );
  for (const c of data.categories) {
    insertCategory.run(c.id, c.slug, c.name, c.description, c.icon, c.discountPercent, c.order);
  }
  for (const p of data.products) {
    insertProduct.run(
      p.id, p.name, p.description, p.price, p.image, p.categoryId, p.discountPercent, p.isPopular ? 1 : 0
    );
  }
}

export function transaction<T>(db: DatabaseSync, fn: () => T): T {
  db.exec("BEGIN IMMEDIATE");
  try {
    const result = fn();
    db.exec("COMMIT");
    return result;
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }
}

function seedMenu(db: DatabaseSync) {
  const { n } = db.prepare("SELECT COUNT(*) AS n FROM categories").get() as { n: number };
  if (n > 0) return;

  // One-time migration from the old JSON file store, otherwise use seed data.
  let initial: StoreData = SEED_DATA;
  if (existsSync(LEGACY_JSON_PATH)) {
    try {
      const parsed = JSON.parse(readFileSync(LEGACY_JSON_PATH, "utf-8")) as StoreData;
      if (Array.isArray(parsed.categories) && Array.isArray(parsed.products)) {
        initial = parsed;
      }
    } catch {
      // fall back to seed data
    }
  }

  transaction(db, () => insertStoreData(db, initial));

  if (existsSync(LEGACY_JSON_PATH)) {
    renameSync(LEGACY_JSON_PATH, `${LEGACY_JSON_PATH}.migrated`);
  }
}

function seedAdmin(db: DatabaseSync) {
  const { n } = db.prepare("SELECT COUNT(*) AS n FROM admins").get() as { n: number };
  if (n > 0) return;

  const username = process.env.ADMIN_USERNAME?.trim();
  const password = process.env.ADMIN_PASSWORD;
  if (!username || !password) {
    console.warn(
      "[griddle] No admin account exists. Set ADMIN_USERNAME and ADMIN_PASSWORD in .env.local to create one."
    );
    return;
  }
  if (password.length < 10) {
    throw new Error("ADMIN_PASSWORD must be at least 10 characters long.");
  }
  db.prepare("INSERT INTO admins (username, password_hash) VALUES (?, ?)").run(
    username,
    hashPassword(password)
  );
}

function openDatabase(): DatabaseSync {
  mkdirSync(path.dirname(DB_PATH), { recursive: true });
  const db = new DatabaseSync(DB_PATH);
  db.exec("PRAGMA journal_mode = WAL;");
  db.exec("PRAGMA foreign_keys = ON;");
  db.exec("PRAGMA busy_timeout = 5000;");
  db.exec(SCHEMA);
  seedMenu(db);
  seedAdmin(db);
  return db;
}

/** Shared connection (cached on globalThis so dev hot-reloads don't leak handles). */
export function getDb(): DatabaseSync {
  const g = globalThis as GlobalWithDb;
  if (!g.__griddleDb) {
    g.__griddleDb = openDatabase();
  }
  return g.__griddleDb;
}
