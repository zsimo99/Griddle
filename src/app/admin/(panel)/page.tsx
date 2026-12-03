import type { Metadata } from "next";
import { AdminDashboard } from "@/components/admin-dashboard";
import { requireAdminPage } from "@/lib/auth";
import { getStoreData } from "@/lib/store";

export const metadata: Metadata = {
  title: "Dashboard — Griddle Admin",
};

export default async function AdminPage() {
  await requireAdminPage();
  const { categories, products } = await getStoreData();
  return <AdminDashboard categories={categories} products={products} />;
}
