import "server-only";
import { randomUUID } from "node:crypto";
import { getDb, insertStoreData, transaction } from "./db";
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
  price: number;
  image: string;
  category_id: string;
  discount_percent: number;
  is_popular: number;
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
    price: row.price,
    image: row.image,
    categoryId: row.category_id,
    discountPercent: row.discount_percent,
    isPopular: row.is_popular === 1,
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

function getCategoryRow(id: string): CategoryRow | undefined {
  return getDb().prepare("SELECT * FROM categories WHERE id = ?").get(id) as
    | CategoryRow
    | undefined;
}

function getProductRow(id: string): ProductRow | undefined {
  return getDb().prepare("SELECT * FROM products WHERE id = ?").get(id) as
    | ProductRow
    | undefined;
}

export async function getStoreData(): Promise<StoreData> {
  const db = getDb();
  const categories = (
    db.prepare("SELECT * FROM categories ORDER BY sort_order, name").all() as unknown as CategoryRow[]
  ).map(toCategory);
  const products = (
    db.prepare("SELECT * FROM products ORDER BY created_at, rowid").all() as unknown as ProductRow[]
  ).map(toProduct);
  return { categories, products };
}

export async function addCategory(input: {
  name: string;
  description?: string;
  icon?: CategoryIconKey;
  discountPercent?: number;
}): Promise<Category> {
  const db = getDb();
  const trimmedName = input.name?.trim();
  if (!trimmedName) throw new Error("Category name is required.");

  return transaction(db, () => {
    const baseSlug = slugify(trimmedName);
    let slug = baseSlug;
    let suffix = 2;
    const slugExists = db.prepare("SELECT 1 FROM categories WHERE slug = ?");
    while (slugExists.get(slug)) {
      slug = `${baseSlug}-${suffix++}`;
    }

    const { maxOrder } = db
      .prepare("SELECT COALESCE(MAX(sort_order), 0) AS maxOrder FROM categories")
      .get() as { maxOrder: number };

    const category: Category = {
      id: `cat-${randomUUID().slice(0, 8)}`,
      slug,
      name: trimmedName,
      description:
        input.description?.trim() ||
        `Freshly prepared ${trimmedName.toLowerCase()} made to order.`,
      icon: safeIcon(input.icon) ?? "utensils",
      discountPercent: clampDiscount(input.discountPercent ?? 0),
      order: maxOrder + 1,
    };

    db.prepare(
      `INSERT INTO categories (id, slug, name, description, icon, discount_percent, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    ).run(
      category.id, category.slug, category.name, category.description,
      category.icon, category.discountPercent, category.order
    );
    return category;
  });
}

export async function updateCategory(
  categoryId: string,
  patch: Partial<Pick<Category, "name" | "description" | "icon" | "discountPercent">>
): Promise<Category> {
  const existingRow = getCategoryRow(categoryId);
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

  getDb()
    .prepare(
      "UPDATE categories SET name = ?, description = ?, icon = ?, discount_percent = ? WHERE id = ?"
    )
    .run(updated.name, updated.description, updated.icon, updated.discountPercent, categoryId);
  return updated;
}

export async function deleteCategory(
  categoryId: string
): Promise<{ deletedProductsCount: number }> {
  const db = getDb();
  return transaction(db, () => {
    if (!getCategoryRow(categoryId)) throw new Error("Category not found.");
    const { n } = db
      .prepare("SELECT COUNT(*) AS n FROM products WHERE category_id = ?")
      .get(categoryId) as { n: number };
    db.prepare("DELETE FROM categories WHERE id = ?").run(categoryId); // cascades to products
    return { deletedProductsCount: n };
  });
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
  if (!getCategoryRow(input.categoryId)) throw new Error("Please select a valid category.");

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

  getDb()
    .prepare(
      `INSERT INTO products (id, name, description, price, image, category_id, discount_percent, is_popular)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      product.id, product.name, product.description, product.price, product.image,
      product.categoryId, product.discountPercent, product.isPopular ? 1 : 0
    );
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
  const existingRow = getProductRow(productId);
  if (!existingRow) throw new Error("Product not found.");
  const existing = toProduct(existingRow);

  if (patch.categoryId !== undefined && !getCategoryRow(patch.categoryId)) {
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

  getDb()
    .prepare(
      `UPDATE products
         SET name = ?, description = ?, price = ?, image = ?, category_id = ?, discount_percent = ?, is_popular = ?
       WHERE id = ?`
    )
    .run(
      updated.name, updated.description, updated.price, updated.image, updated.categoryId,
      updated.discountPercent, updated.isPopular ? 1 : 0, productId
    );
  return updated;
}

export async function deleteProduct(productId: string): Promise<void> {
  const result = getDb().prepare("DELETE FROM products WHERE id = ?").run(productId);
  if (result.changes === 0) throw new Error("Product not found.");
}

export async function resetStoreToSeed(): Promise<StoreData> {
  const db = getDb();
  transaction(db, () => {
    db.exec("DELETE FROM products; DELETE FROM categories;");
    insertStoreData(db, SEED_DATA);
  });
  return structuredClone(SEED_DATA);
}
