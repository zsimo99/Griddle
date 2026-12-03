/* No imports here: this file is also used by scripts/migrate-to-neon.mts. */

/**
 * Postgres schema (Neon). Every statement is idempotent so it can run on cold start.
 * Run `npm run db:migrate` once after creating the Neon project to set it up ahead of time.
 */
export const SCHEMA_STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS categories (
     id               TEXT PRIMARY KEY,
     slug             TEXT NOT NULL UNIQUE,
     name             TEXT NOT NULL,
     description      TEXT NOT NULL DEFAULT '',
     icon             TEXT NOT NULL DEFAULT 'utensils',
     discount_percent INTEGER NOT NULL DEFAULT 0 CHECK (discount_percent BETWEEN 0 AND 90),
     sort_order       INTEGER NOT NULL DEFAULT 0,
     created_at       TIMESTAMPTZ NOT NULL DEFAULT now()
   )`,
  `CREATE TABLE IF NOT EXISTS products (
     id               TEXT PRIMARY KEY,
     seq              BIGINT GENERATED ALWAYS AS IDENTITY,
     name             TEXT NOT NULL,
     description      TEXT NOT NULL DEFAULT '',
     price            NUMERIC(10, 2) NOT NULL CHECK (price > 0),
     image            TEXT NOT NULL,
     category_id      TEXT NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
     discount_percent INTEGER NOT NULL DEFAULT 0 CHECK (discount_percent BETWEEN 0 AND 90),
     is_popular       BOOLEAN NOT NULL DEFAULT false,
     created_at       TIMESTAMPTZ NOT NULL DEFAULT now()
   )`,
  `CREATE INDEX IF NOT EXISTS idx_products_category ON products(category_id)`,
  `CREATE TABLE IF NOT EXISTS admins (
     id            INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
     username      TEXT NOT NULL,
     password_hash TEXT NOT NULL,
     created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
     last_login_at TIMESTAMPTZ
   )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS idx_admins_username ON admins (lower(username))`,
  `CREATE TABLE IF NOT EXISTS login_attempts (
     key      TEXT PRIMARY KEY,
     count    INTEGER NOT NULL,
     reset_at TIMESTAMPTZ NOT NULL
   )`,
];
