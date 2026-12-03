import "server-only";
import { neon, type NeonQueryFunction } from "@neondatabase/serverless";
import { hashPassword } from "./password";
import { SEED_DATA } from "./seed-data";
import { SCHEMA_STATEMENTS } from "./schema";
import type { StoreData } from "./types";

type Sql = NeonQueryFunction<false, false>;
type GlobalWithDb = typeof globalThis & { __griddleSql?: Sql; __griddleReady?: Promise<void> };

function getSql(): Sql {
  const g = globalThis as GlobalWithDb;
  if (!g.__griddleSql) {
    const url = process.env.DATABASE_URL;
    if (!url) {
      throw new Error("DATABASE_URL is not set. Add your Neon connection string to .env.local.");
    }
    g.__griddleSql = neon(url);
  }
  return g.__griddleSql;
}

/** Builds the INSERT statements for a full menu (used for seeding and reset). */
export function menuInsertQueries(sql: Sql, data: StoreData) {
  return [
    ...data.categories.map(
      (c) => sql`
        INSERT INTO categories (id, slug, name, description, icon, discount_percent, sort_order)
        VALUES (${c.id}, ${c.slug}, ${c.name}, ${c.description}, ${c.icon}, ${c.discountPercent}, ${c.order})`
    ),
    ...data.products.map(
      (p) => sql`
        INSERT INTO products (id, name, description, price, image, category_id, discount_percent, is_popular)
        VALUES (${p.id}, ${p.name}, ${p.description}, ${p.price}, ${p.image}, ${p.categoryId}, ${p.discountPercent}, ${p.isPopular})`
    ),
  ];
}

async function setup(sql: Sql) {
  await sql.transaction(SCHEMA_STATEMENTS.map((s) => sql.query(s)));

  const [{ n: categoryCount }] = (await sql`SELECT COUNT(*)::int AS n FROM categories`) as { n: number }[];
  if (categoryCount === 0) {
    await sql.transaction(menuInsertQueries(sql, SEED_DATA));
  }

  const [{ n: adminCount }] = (await sql`SELECT COUNT(*)::int AS n FROM admins`) as { n: number }[];
  if (adminCount === 0) {
    const username = process.env.ADMIN_USERNAME?.trim();
    const password = process.env.ADMIN_PASSWORD;
    if (!username || !password) {
      console.warn(
        "[griddle] No admin account exists. Set ADMIN_USERNAME and ADMIN_PASSWORD to create one."
      );
      return;
    }
    if (password.length < 10) throw new Error("ADMIN_PASSWORD must be at least 10 characters long.");
    await sql`
      INSERT INTO admins (username, password_hash)
      VALUES (${username}, ${hashPassword(password)})
      ON CONFLICT DO NOTHING`;
  }
}

/** Returns the Neon query function, making sure the schema exists (once per server instance). */
export async function db(): Promise<Sql> {
  const g = globalThis as GlobalWithDb;
  const sql = getSql();
  if (!g.__griddleReady) {
    g.__griddleReady = setup(sql).catch((err) => {
      g.__griddleReady = undefined; // retry on next request
      throw err;
    });
  }
  await g.__griddleReady;
  return sql;
}
