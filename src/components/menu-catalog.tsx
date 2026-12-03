"use client";

import { useMemo, useState } from "react";
import { Search, Sparkles, Tag, X } from "lucide-react";
import { getProductPricing } from "@/lib/pricing";
import type { Category, Product } from "@/lib/types";
import { CategoryIcon } from "./icons";
import { ProductCard } from "./product-card";

interface MenuCatalogProps {
  categories: Category[];
  products: Product[];
  initialCategorySlug?: string;
}

export function MenuCatalog({
  categories,
  products,
  initialCategorySlug = "all",
}: MenuCatalogProps) {
  const validInitial = categories.some((c) => c.slug === initialCategorySlug)
    ? initialCategorySlug
    : "all";

  const [selectedSlug, setSelectedSlug] = useState<string>(validInitial);
  const [query, setQuery] = useState("");
  const [onlyDeals, setOnlyDeals] = useState(false);

  const normalizedQuery = query.trim().toLowerCase();

  const groupedSections = useMemo(() => {
    const visibleCategories =
      selectedSlug === "all"
        ? categories
        : categories.filter((c) => c.slug === selectedSlug);

    return visibleCategories
      .map((category) => {
        const items = products.filter((product) => {
          if (product.categoryId !== category.id) return false;
          if (normalizedQuery) {
            const matchesText =
              product.name.toLowerCase().includes(normalizedQuery) ||
              product.description.toLowerCase().includes(normalizedQuery) ||
              category.name.toLowerCase().includes(normalizedQuery);
            if (!matchesText) return false;
          }
          if (onlyDeals) {
            const pricing = getProductPricing(product, category);
            if (!pricing.hasDiscount) return false;
          }
          return true;
        });

        return { category, items };
      })
      .filter((section) => section.items.length > 0);
  }, [categories, products, selectedSlug, normalizedQuery, onlyDeals]);

  const totalDealsCount = useMemo(() => {
    const catMap = new Map(categories.map((c) => [c.id, c]));
    return products.filter(
      (p) => getProductPricing(p, catMap.get(p.categoryId)).hasDiscount
    ).length;
  }, [categories, products]);

  return (
    <div className="space-y-10">
      {/* Search & Filter Controls */}
      <div className="rounded-2xl border border-[#24242c] bg-[#131317] p-4 sm:p-6">
        <search>
          <form
            onSubmit={(e) => e.preventDefault()}
            className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between"
          >
            <div className="relative flex-1">
              <label htmlFor="menu-search" className="sr-only">
                Search menu items
              </label>
              <Search
                className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-[#8c8c98]"
                aria-hidden="true"
              />
              <input
                id="menu-search"
                name="q"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search burgers, pizza, loaded fries..."
                autoCorrect="off"
                spellCheck={false}
                className="min-h-12 w-full rounded-xl border border-[#2a2a33] bg-[#0e0e11] pr-10 pl-11 text-base text-white placeholder-[#787884] transition focus:border-[#f2741f]"
              />
              {query ? (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Clear search query"
                  className="absolute top-1/2 right-3 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-[#9e9ea8] hover:bg-white/10 hover:text-white"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              ) : null}
            </div>

            {totalDealsCount > 0 ? (
              <button
                type="button"
                aria-pressed={onlyDeals}
                onClick={() => setOnlyDeals((prev) => !prev)}
                className={`inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-xl border px-4 text-sm font-semibold transition ${
                  onlyDeals
                    ? "border-[#f2741f] bg-[#f2741f] text-[#111113]"
                    : "border-[#2d2d37] bg-[#18181e] text-[#e4e4ec] hover:border-[#f2741f]/50"
                }`}
              >
                <Tag className="h-4 w-4" aria-hidden="true" />
                <span>On Reduction ({totalDealsCount})</span>
              </button>
            ) : null}
          </form>
        </search>

        {/* Category Filter Strip */}
        <div
          role="group"
          aria-label="Filter menu by category"
          className="mt-5 flex items-center gap-2.5 overflow-x-auto pb-1"
        >
          <button
            type="button"
            aria-pressed={selectedSlug === "all"}
            onClick={() => setSelectedSlug("all")}
            className={`inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition ${
              selectedSlug === "all"
                ? "border-[#f2741f] bg-[#f2741f] text-[#111113]"
                : "border-[#2a2a33] bg-[#18181d] text-[#d4d4dc] hover:border-[#3c3c48] hover:text-white"
            }`}
          >
            <span>All Categories</span>
            <span
              className={`rounded-full px-2 py-0.5 text-xs font-bold ${
                selectedSlug === "all"
                  ? "bg-black/15 text-[#111113]"
                  : "bg-white/10 text-[#b4b4c0]"
              }`}
            >
              {products.length}
            </span>
          </button>

          {categories.map((category) => {
            const count = products.filter(
              (p) => p.categoryId === category.id
            ).length;
            const active = selectedSlug === category.slug;

            return (
              <button
                key={category.id}
                type="button"
                aria-pressed={active}
                onClick={() => setSelectedSlug(category.slug)}
                className={`inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition ${
                  active
                    ? "border-[#f2741f] bg-[#f2741f] text-[#111113]"
                    : "border-[#2a2a33] bg-[#18181d] text-[#d4d4dc] hover:border-[#3c3c48] hover:text-white"
                }`}
              >
                <CategoryIcon
                  icon={category.icon}
                  className={`h-5 w-5 ${
                    active ? "text-[#111113]" : "text-[#f2741f]"
                  }`}
                />
                <span>{category.name}</span>
                {category.discountPercent > 0 ? (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-extrabold ${
                      active
                        ? "bg-[#111113] text-[#ff8533]"
                        : "bg-[#f2741f]/20 text-[#ff8533]"
                    }`}
                  >
                    -{category.discountPercent}%
                  </span>
                ) : (
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-bold ${
                      active
                        ? "bg-black/15 text-[#111113]"
                        : "bg-white/10 text-[#b4b4c0]"
                    }`}
                  >
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Category-Grouped Sections */}
      {groupedSections.length === 0 ? (
        <div className="rounded-2xl border border-[#24242c] bg-[#141417] px-6 py-14 text-center">
          <p className="text-lg font-bold text-white">No matching dishes found</p>
          <p className="mt-1 text-sm text-[#9e9ea8]">
            Try clearing your search or switching back to all categories.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedSlug("all");
              setQuery("");
              setOnlyDeals(false);
            }}
            className="mt-5 inline-flex min-h-11 items-center justify-center rounded-full bg-[#f2741f] px-6 text-sm font-bold text-[#111113]"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="space-y-14">
          {groupedSections.map(({ category, items }) => (
            <section
              key={category.id}
              id={`category-${category.slug}`}
              aria-labelledby={`heading-${category.slug}`}
              className="scroll-mt-28"
            >
              <div className="flex flex-col justify-between gap-3 border-b border-[#23232b] pb-5 sm:flex-row sm:items-center">
                <div className="flex items-start gap-3.5">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[#f2741f]/30 bg-[#f2741f]/10 text-[#f2741f]">
                    <CategoryIcon icon={category.icon} className="h-7 w-7" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h2
                        id={`heading-${category.slug}`}
                        className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl"
                      >
                        {category.name}
                      </h2>
                      <span className="rounded-full border border-[#2a2a33] bg-[#17171c] px-2.5 py-0.5 text-xs font-semibold text-[#a4a4b0]">
                        {items.length} {items.length === 1 ? "item" : "items"}
                      </span>
                    </div>
                    {category.description ? (
                      <p className="mt-1 text-sm text-[#9e9ea8]">
                        {category.description}
                      </p>
                    ) : null}
                  </div>
                </div>

                {category.discountPercent > 0 ? (
                  <div className="inline-flex self-start items-center gap-2 rounded-full border border-[#f2741f]/40 bg-[#f2741f]/15 px-4 py-2 text-xs font-bold text-[#ff8b3d] sm:self-auto">
                    <Sparkles className="h-4 w-4" aria-hidden="true" />
                    <span>
                      Category Reduction: -{category.discountPercent}% off all{" "}
                      {category.name}
                    </span>
                  </div>
                ) : null}
              </div>

              <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {items.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    category={category}
                  />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}

