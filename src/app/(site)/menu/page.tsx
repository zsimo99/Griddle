import type { Metadata } from "next";
import { getStoreData } from "@/lib/store";
import { MenuCatalog } from "@/components/menu-catalog";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Menu by Category | Griddle",
  description:
    "Explore Griddle's full menu organized by category — burgers, fries, artisan pizza, crispy chicken, drinks, and desserts.",
};

export default async function MenuPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const [{ categories, products }, resolvedParams] = await Promise.all([
    getStoreData(),
    searchParams,
  ]);

  const initialCategorySlug =
    typeof resolvedParams.category === "string"
      ? resolvedParams.category
      : "all";

  return (
    <div className="mx-auto w-full max-w-[1440px] px-4 py-12 sm:px-8 lg:px-12 lg:py-16">
      <div className="mb-10 max-w-3xl">
        <div className="flex items-center gap-3">
          <span className="text-xs font-bold tracking-[0.22em] uppercase text-[#f2741f]">
            Freshly Made To Order
          </span>
          <span aria-hidden="true" className="h-px w-20 bg-[#2d2d36]" />
        </div>
        <h1 className="mt-2.5 text-5xl font-extrabold tracking-tight text-white sm:text-6xl">
          Explore Our <span className="text-[#f2741f]">Menu</span>
        </h1>
        <p className="mt-4 text-lg text-[#a4a4b0]">
          Browse every dish organized by category. Active category-wide and
          product-specific reductions are applied automatically!
        </p>
      </div>

      <MenuCatalog
        categories={categories}
        products={products}
        initialCategorySlug={initialCategorySlug}
      />
    </div>
  );
}
