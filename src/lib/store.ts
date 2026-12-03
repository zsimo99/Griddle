import "server-only";
import { randomUUID } from "node:crypto";
import { db, menuInsertQueries } from "./db";
import { clampDiscount, roundCurrency } from "./pricing";
import { SEED_DATA } from "./seed-data";
import type { Category, CategoryIconKey, Product, StoreData } from "./types";

const ICON_KEYS: CategoryIconKey[] = [
  "burger", "fries", "pizza", "chicken", "drink", "dessert", "utensils",
];

interface CategoryRow {
  id: string;
  slug: string;
  name: string;
  description: string;
  icon: string;
  discount_percent: number;
  sort_order: number;
}

interface ProductRow {
  id: string;
  name: string;
  description: string;
  price: string | number; // NUMERIC comes back as a string
  image: string;
  category_id: string;
  discount_percent: number;
  is_popular: boolean;
}

function toCategory(row: CategoryRow): Category {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    description: row.description,
    icon: (ICON_KEYS as string[]).includes(row.icon) ? (row.icon as CategoryIconKey) : "utensils",
    discountPercent: row.discount_percent,
    order: row.sort_order,
  };
}

function toProduct(row: ProductRow): Product {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    price: Number(row.price),
    image: row.image,
    categoryId: row.category_id,
    discountPercent: row.discount_percent,
    isPopular: row.is_popular,
  };
}

function safeIcon(icon: unknown): CategoryIconKey | undefined {
  return typeof icon === "string" && (ICON_KEYS as string[]).includes(icon)
    ? (icon as CategoryIconKey)
    : undefined;
}

/** Only allow local images or http(s) URLs, to avoid javascript:/data: payloads. */
function safeImage(image: string | undefined): string | undefined {
  const value = image?.trim();
  if (!value) return undefined;
  if (value.startsWith("/") && !value.startsWith("//")) return value;
  try {
    const url = new URL(value);
    if (url.protocol === "https:" || url.protocol === "http:") return url.toString();
  } catch {
    // invalid URL
  }
  throw new Error("Image must be a local path (/images/...) or an http(s) URL.");
}

function slugify(input: string): string {
  const base = input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return base || `category-${Date.now()}`;
}

async function getCategoryRow(id: string): Promise<CategoryRow | undefined> {
  const sql = await db();
  const rows = (await sql`SELECT * FROM categories WHERE id = ${id}`) as CategoryRow[];
  return rows[0];
}

async function getProductRow(id: string): Promise<ProductRow | undefined> {
  const sql = await db();
  const rows = (await sql`SELECT * FROM products WHERE id = ${id}`) as ProductRow[];
  return rows[0];
}

export async function getStoreData(): Promise<StoreData> {
  const sql = await db();
  const [categoryRows, productRows] = await sql.transaction(
    [
      sql`SELECT * FROM categories ORDER BY sort_order, name`,
      sql`SELECT * FROM products ORDER BY seq`,
    ],
    { readOnly: true }
  );
  return {
    categories: (categoryRows as CategoryRow[]).map(toCategory),
    products: (productRows as ProductRow[]).map(toProduct),
  };
}

export async function addCategory(input: {
  name: string;
  description?: string;
  icon?: CategoryIconKey;
  discountPercent?: number;
}): Promise<Category> {
  const sql = await db();
  const trimmedName = input.name?.trim();
  if (!trimmedName) throw new Error("Category name is required.");

  const baseSlug = slugify(trimmedName);
  const existing = new Set(
    ((await sql`SELECT slug FROM categories WHERE slug = ${baseSlug} OR slug LIKE ${`${baseSlug}-%`}`) as {
      slug: string;
    }[]).map((r) => r.slug)
  );
  let slug = baseSlug;
  for (let suffix = 2; existing.has(slug); suffix++) slug = `${baseSlug}-${suffix}`;

  const id = `cat-${randomUUID().slice(0, 8)}`;
  const description =
    input.description?.trim() || `Freshly prepared ${trimmedName.toLowerCase()} made to order.`;
  const icon = safeIcon(input.icon) ?? "utensils";
  const discountPercent = clampDiscount(input.discountPercent ?? 0);

  const rows = (await sql`
    INSERT INTO categories (id, slug, name, description, icon, discount_percent, sort_order)
    VALUES (
      ${id}, ${slug}, ${trimmedName}, ${description}, ${icon}, ${discountPercent},
      (SELECT COALESCE(MAX(sort_order), 0) + 1 FROM categories)
    )
    RETURNING *`) as CategoryRow[];
  return toCategory(rows[0]);
}

export async function updateCategory(
  categoryId: string,
  patch: Partial<Pick<Category, "name" | "description" | "icon" | "discountPercent">>
): Promise<Category> {
  const existingRow = await getCategoryRow(categoryId);
  if (!existingRow) throw new Error("Category not found.");
  const existing = toCategory(existingRow);

  const updated: Category = {
    ...existing,
    name: patch.name?.trim() ? patch.name.trim() : existing.name,
    description:
      typeof patch.description === "string" ? patch.description.trim() : existing.description,
    icon: safeIcon(patch.icon) ?? existing.icon,
    discountPercent:
      patch.discountPercent !== undefined
        ? clampDiscount(Number(patch.discountPercent))
        : existing.discountPercent,
  };

  const sql = await db();
  await sql`
    UPDATE categories
       SET name = ${updated.name}, description = ${updated.description},
           icon = ${updated.icon}, discount_percent = ${updated.discountPercent}
     WHERE id = ${categoryId}`;
  return updated;
}

export async function deleteCategory(
  categoryId: string
): Promise<{ deletedProductsCount: number }> {
  const sql = await db();
  const [countRows, deleted] = await sql.transaction([
    sql`SELECT COUNT(*)::int AS n FROM products WHERE category_id = ${categoryId}`,
    sql`DELETE FROM categories WHERE id = ${categoryId} RETURNING id`, // cascades to products
  ]);
  if ((deleted as unknown[]).length === 0) throw new Error("Category not found.");
  return { deletedProductsCount: (countRows as { n: number }[])[0].n };
}

export async function addProduct(input: {
  name: string;
  description?: string;
  price: number;
  image?: string;
  categoryId: string;
  discountPercent?: number;
  isPopular?: boolean;
}): Promise<Product> {
  const trimmedName = input.name?.trim();
  if (!trimmedName) throw new Error("Product name is required.");
  const price = Number(input.price);
  if (!Number.isFinite(price) || price <= 0) throw new Error("Price must be greater than zero.");
  if (!(await getCategoryRow(input.categoryId))) throw new Error("Please select a valid category.");

  const product: Product = {
    id: `prod-${randomUUID().slice(0, 8)}`,
    name: trimmedName,
    description: input.description?.trim() || "Crafted fresh with signature ingredients.",
    price: roundCurrency(price),
    image: safeImage(input.image) ?? "/images/classic-burger.jpg",
    categoryId: input.categoryId,
    discountPercent: clampDiscount(input.discountPercent ?? 0),
    isPopular: Boolean(input.isPopular),
  };

  const sql = await db();
  await sql`
    INSERT INTO products (id, name, description, price, image, category_id, discount_percent, is_popular)
    VALUES (${product.id}, ${product.name}, ${product.description}, ${product.price}, ${product.image},
            ${product.categoryId}, ${product.discountPercent}, ${product.isPopular})`;
  return product;
}

export async function updateProduct(
  productId: string,
  patch: Partial<
    Pick<
      Product,
      "name" | "description" | "price" | "image" | "categoryId" | "discountPercent" | "isPopular"
    >
  >
): Promise<Product> {
  const existingRow = await getProductRow(productId);
  if (!existingRow) throw new Error("Product not found.");
  const existing = toProduct(existingRow);

  if (patch.categoryId !== undefined && !(await getCategoryRow(patch.categoryId))) {
    throw new Error("Target category does not exist.");
  }
  if (patch.price !== undefined) {
    const p = Number(patch.price);
    if (!Number.isFinite(p) || p <= 0) throw new Error("Price must be greater than zero.");
  }

  const updated: Product = {
    ...existing,
    name: patch.name?.trim() ? patch.name.trim() : existing.name,
    description:
      typeof patch.description === "string" ? patch.description.trim() : existing.description,
    price: patch.price !== undefined ? roundCurrency(Number(patch.price)) : existing.price,
    image: safeImage(patch.image) ?? existing.image,
    categoryId: patch.categoryId ?? existing.categoryId,
    discountPercent:
      patch.discountPercent !== undefined
        ? clampDiscount(Number(patch.discountPercent))
        : existing.discountPercent,
    isPopular: patch.isPopular !== undefined ? Boolean(patch.isPopular) : existing.isPopular,
  };

  const sql = await db();
  await sql`
    UPDATE products
       SET name = ${updated.name}, description = ${updated.description}, price = ${updated.price},
           image = ${updated.image}, category_id = ${updated.categoryId},
           discount_percent = ${updated.discountPercent}, is_popular = ${updated.isPopular}
     WHERE id = ${productId}`;
  return updated;
}

export async function deleteProduct(productId: string): Promise<void> {
  const sql = await db();
  const rows = await sql`DELETE FROM products WHERE id = ${productId} RETURNING id`;
  if (rows.length === 0) throw new Error("Product not found.");
}

export async function resetStoreToSeed(): Promise<StoreData> {
  const sql = await db();
  await sql.transaction([
    sql`DELETE FROM products`,
    sql`DELETE FROM categories`,
    ...menuInsertQueries(sql, SEED_DATA),
  ]);
  return structuredClone(SEED_DATA);
}
