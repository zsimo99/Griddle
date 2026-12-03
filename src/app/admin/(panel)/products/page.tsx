import type { Metadata } from "next";
import { ProductsManager } from "@/components/admin/products-manager";
import { requireAdminPage } from "@/lib/auth";
import { getStoreData } from "@/lib/store";

export const metadata: Metadata = { title: "Products — Griddle Admin" };

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ new?: string; edit?: string }>;
}) {
  await requireAdminPage();
  const [{ categories, products }, params] = await Promise.all([getStoreData(), searchParams]);
  return (
    <ProductsManager
      categories={categories}
      products={products}
      openNew={params.new === "1"}
      openEditId={typeof params.edit === "string" ? params.edit : undefined}
    />
  );
}
