import type { Metadata } from "next";
import { AdminShell } from "@/components/admin/admin-shell";
import { requireAdminPage } from "@/lib/auth";
import { getStoreData } from "@/lib/store";

export const metadata: Metadata = {
  title: "Admin — Griddle",
  robots: { index: false, follow: false },
};

export default async function AdminPanelLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdminPage();
  const { categories, products } = await getStoreData();
  return (
    <AdminShell
      username={admin.username}
      counts={{ "/admin/products": products.length, "/admin/categories": categories.length }}
    >
      {children}
    </AdminShell>
  );
}
