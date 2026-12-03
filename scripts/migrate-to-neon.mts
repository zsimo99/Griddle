/**
 * One-time setup / migration to Neon.
 *
 *   npm run db:migrate            # create tables, copy data/griddle.db + data/uploads into Neon
 *   npm run db:migrate -- --schema-only
 *   npm run db:migrate -- --force # overwrite menu data already in Neon
 *
 * Reads DATABASE_URL, AWS_* and NEON_STORAGE_BUCKET from .env.local.
 */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { neon } from "@neondatabase/serverless";
import { HeadObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { SCHEMA_STATEMENTS } from "../src/lib/schema.ts";

const args = new Set(process.argv.slice(2));
const ROOT = path.resolve(import.meta.dirname, "..");
const SQLITE_PATH = path.join(ROOT, "data", "griddle.db");
const UPLOAD_DIR = path.join(ROOT, "data", "uploads");
const FILE_NAME_RE = /^[a-f0-9-]{36}\.(jpg|png|webp|gif)$/;
type Row = Record<string, string | number>;
const TYPES: Record<string, string> = { jpg: "image/jpeg", png: "image/png", webp: "image/webp", gif: "image/gif" };

function need(name: string): string {
  const v = process.env[name];
  if (!v) {
    console.error(`✗ Missing ${name} in .env.local`);
    process.exit(1);
  }
  return v;
}

const sql = neon(need("DATABASE_URL"));

console.log("→ Creating tables in Neon…");
await sql.transaction(SCHEMA_STATEMENTS.map((s) => sql.query(s)));
console.log("✓ Schema ready");

if (args.has("--schema-only")) process.exit(0);

/* ---------- Database rows ---------- */
if (!existsSync(SQLITE_PATH)) {
  console.log("• No data/griddle.db found — the app will seed the default menu on first start.");
} else {
  const lite = new DatabaseSync(SQLITE_PATH, { readOnly: true });
  const categories = lite.prepare("SELECT * FROM categories ORDER BY sort_order").all() as Row[];
  const products = lite.prepare("SELECT * FROM products ORDER BY rowid").all() as Row[];
  const admins = lite.prepare("SELECT * FROM admins ORDER BY id").all() as Row[];
  lite.close();

  const [{ n }] = (await sql`SELECT COUNT(*)::int AS n FROM categories`) as { n: number }[];
  if (n > 0 && !args.has("--force")) {
    console.log(`• Neon already has ${n} categories — skipping menu copy (use --force to overwrite).`);
  } else {
    await sql.transaction([
      sql`DELETE FROM products`,
      sql`DELETE FROM categories`,
      ...categories.map(
        (c) => sql`
          INSERT INTO categories (id, slug, name, description, icon, discount_percent, sort_order)
          VALUES (${c.id}, ${c.slug}, ${c.name}, ${c.description}, ${c.icon}, ${c.discount_percent}, ${c.sort_order})`
      ),
      ...products.map(
        (p) => sql`
          INSERT INTO products (id, name, description, price, image, category_id, discount_percent, is_popular)
          VALUES (${p.id}, ${p.name}, ${p.description}, ${p.price}, ${p.image}, ${p.category_id},
                  ${p.discount_percent}, ${p.is_popular === 1})`
      ),
    ]);
    console.log(`✓ Copied ${categories.length} categories and ${products.length} products`);
  }

  // Admins keep their existing password hashes (same scrypt format).
  let copiedAdmins = 0;
  for (const a of admins) {
    const rows = await sql`
      INSERT INTO admins (username, password_hash)
      VALUES (${a.username}, ${a.password_hash})
      ON CONFLICT DO NOTHING
      RETURNING id`;
    copiedAdmins += rows.length;
  }
  console.log(`✓ Admin accounts: ${copiedAdmins} copied, ${admins.length - copiedAdmins} already present`);
}

/* ---------- Uploaded photos ---------- */
const files = existsSync(UPLOAD_DIR) ? readdirSync(UPLOAD_DIR).filter((f) => FILE_NAME_RE.test(f)) : [];
if (files.length === 0) {
  console.log("• No uploaded photos to copy.");
} else {
  const s3 = new S3Client({
    region: process.env.AWS_REGION || "us-east-2",
    endpoint: need("AWS_ENDPOINT_URL_S3"),
    credentials: { accessKeyId: need("AWS_ACCESS_KEY_ID"), secretAccessKey: need("AWS_SECRET_ACCESS_KEY") },
    forcePathStyle: true,
    requestChecksumCalculation: "WHEN_REQUIRED",
  });
  const Bucket = process.env.NEON_STORAGE_BUCKET || "griddle-uploads";
  let uploaded = 0;
  for (const name of files) {
    const Key = `products/${name}`;
    try {
      await s3.send(new HeadObjectCommand({ Bucket, Key }));
      continue; // already there
    } catch {
      // not found → upload
    }
    await s3.send(
      new PutObjectCommand({
        Bucket,
        Key,
        Body: readFileSync(path.join(UPLOAD_DIR, name)),
        ContentType: TYPES[name.split(".").pop()!],
        CacheControl: "public, max-age=31536000, immutable",
      })
    );
    uploaded++;
  }
  console.log(`✓ Photos: ${uploaded} uploaded, ${files.length - uploaded} already in bucket "${Bucket}"`);
}

console.log("\nDone. Start the app with: npm run dev");
