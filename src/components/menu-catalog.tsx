"use client";

import { useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import { getProductPricing } from "@/lib/pricing";
import type { Category, Product } from "@/lib/types";
import { Container } from "./container";
import { ProductCard } from "./product-card";

interface MenuCatalogProps {
  categories: Category[];
  products: Product[];
  initialCategorySlug?: string;
}

function pillClass(active: boolean) {
  return `inline-flex min-h-10 shrink-0 items-center gap-2 rounded-full border px-4 text-sm font-medium transition ${
    active
      ? "border-white bg-white text-ink"
      : "border-line text-zinc-300 hover:border-zinc-500 hover:text-white"
  }`;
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

  const sections = useMemo(() => {
    const visible =
      selectedSlug === "all" ? categories : categories.filter((c) => c.slug === selectedSlug);

    return visible
      .map((category) => {
        const items = products.filter((product) => {
          if (product.categoryId !== category.id) return false;
          if (
            normalizedQuery &&
            !`${product.name} ${product.description} ${category.name}`
              .toLowerCase()
              .includes(normalizedQuery)
          ) {
            return false;
          }
          if (onlyDeals && !getProductPricing(product, category).hasDiscount) return false;
          return true;
        });
        return { category, items };
      })
      .filter((s) => s.items.length > 0);
  }, [categories, products, selectedSlug, normalizedQuery, onlyDeals]);

  const dealsCount = useMemo(() => {
    const map = new Map(categories.map((c) => [c.id, c]));
    return products.filter((p) => getProductPricing(p, map.get(p.categoryId)).hasDiscount).length;
  }, [categories, products]);

  const resetFilters = () => {
    setSelectedSlug("all");
    setQuery("");
    setOnlyDeals(false);
  };

  return (
    <>
      {/* Sticky filter bar */}
      <div className="sticky top-20 z-30 border-b border-line bg-ink/90 backdrop-blur-md">
        <Container className="flex flex-col gap-3 py-4 lg:flex-row lg:items-center lg:gap-6">
          <div
            role="group"
            aria-label="Filter by category"
            className="-mx-1 flex flex-1 items-center gap-2 overflow-x-auto px-1 pb-1 lg:pb-0 [scrollbar-width:none]"
          >
            <button
              type="button"
              aria-pressed={selectedSlug === "all"}
              onClick={() => setSelectedSlug("all")}
              className={pillClass(selectedSlug === "all")}
            >
              All
            </button>
            {categories.map((category) => (
              <button
                key={category.id}
                type="button"
                aria-pressed={selectedSlug === category.slug}
                onClick={() => setSelectedSlug(category.slug)}
                className={pillClass(selectedSlug === category.slug)}
              >
                {category.name}
                {category.discountPercent > 0 ? (
                  <span className="font-mono text-[11px] text-brand">−{category.discountPercent}%</span>
                ) : null}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <search className="relative flex-1 lg:w-72 lg:flex-none">
              <label htmlFor="menu-search" className="sr-only">
                Search the menu
              </label>
              <Search
                className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-zinc-500"
                aria-hidden="true"
              />
              <input
                id="menu-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search dishes…"
                autoCorrect="off"
                spellCheck={false}
                className="min-h-10 w-full rounded-full border border-line bg-ink-2 pr-10 pl-10 text-sm text-white placeholder-zinc-500 outline-none transition focus:border-brand"
              />
              {query ? (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Clear search"
                  className="absolute top-1/2 right-2 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-zinc-400 hover:bg-white/10 hover:text-white"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              ) : null}
            </search>

            {dealsCount > 0 ? (
              <button
                type="button"
                aria-pressed={onlyDeals}
                onClick={() => setOnlyDeals((v) => !v)}
                className={`inline-flex min-h-10 shrink-0 items-center rounded-full border px-4 text-sm font-medium transition ${
                  onlyDeals
                    ? "border-brand bg-brand text-ink"
                    : "border-brand/40 text-brand hover:bg-brand/10"
                }`}
              >
                Deals ({dealsCount})
              </button>
            ) : null}
          </div>
        </Container>
      </div>

      <Container className="py-16 sm:py-20">
        {sections.length === 0 ? (
          <div className="rounded-3xl border border-line px-6 py-20 text-center">
            <p className="font-display text-2xl font-bold text-white">Nothing matches that.</p>
            <p className="mt-2 text-zinc-400">Try a different search or show all categories.</p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-6 inline-flex min-h-11 items-center rounded-full bg-brand px-6 text-sm font-semibold text-ink"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="space-y-24">
            {sections.map(({ category, items }) => (
              <section
                key={category.id}
                id={`category-${category.slug}`}
                aria-labelledby={`heading-${category.slug}`}
                className="scroll-mt-40"
              >
                <div className="reveal flex flex-wrap items-end justify-between gap-4 border-b border-line pb-6">
                  <div>
                    <p className="font-mono text-[11px] tracking-[0.2em] text-zinc-500 uppercase">
                      {String(categories.indexOf(category) + 1).padStart(2, "0")} ·{" "}
                      {items.length} {items.length === 1 ? "item" : "items"}
                    </p>
                    <h2
                      id={`heading-${category.slug}`}
                      className="mt-2 text-4xl font-extrabold text-white sm:text-5xl"
                    >
                      {category.name}
                    </h2>
                    {category.description ? (
                      <p className="mt-3 max-w-xl text-zinc-400">{category.description}</p>
                    ) : null}
                  </div>
                  {category.discountPercent > 0 ? (
                    <span className="rounded-full bg-brand/10 px-4 py-2 font-mono text-xs text-brand">
                      −{category.discountPercent}% on all {category.name.toLowerCase()}
                    </span>
                  ) : null}
                </div>

                <div className="reveal-stagger mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {items.map((product) => (
                    <ProductCard key={product.id} product={product} category={category} />
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}
      </Container>
    </>
  );
}
