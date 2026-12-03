import type { Metadata } from "next";
import { CategoriesManager } from "@/components/admin/categories-manager";
import { requireAdminPage } from "@/lib/auth";
import { getStoreData } from "@/lib/store";

export const metadata: Metadata = { title: "Categories — Griddle Admin" };

export default async function AdminCategoriesPage() {
  await requireAdminPage();
  const { categories, products } = await getStoreData();
  return <CategoriesManager categories={categories} products={products} />;
}
