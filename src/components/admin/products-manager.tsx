"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ImageOff, Pencil, Percent, Plus, Search, Star, Trash2, X } from "lucide-react";
import {
  removeProductAction,
  setProductDiscountAction,
  toggleProductPopularAction,
} from "@/app/actions/menu-actions";
import { formatPrice, getProductPricing } from "@/lib/pricing";
import type { Category, Product } from "@/lib/types";
import { PageHeader, QUICK_DISCOUNTS, inputClass } from "./admin-ui";
import { ConfirmDialog } from "./confirm-dialog";
import { ProductEditor } from "./product-editor";
import { useToast } from "./toast";

type SortKey = "newest" | "name" | "price-asc" | "price-desc";

export function ProductsManager({
  categories,
  products,
  openNew = false,
  openEditId,
}: {
  categories: Category[];
  products: Product[];
  openNew?: boolean;
  openEditId?: string;
}) {
  const router = useRouter();
  const toast = useToast();
  const [pending, startTransition] = useTransition();

  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [onlyFeatured, setOnlyFeatured] = useState(false);
  const [sort, setSort] = useState<SortKey>("newest");

  const [editor, setEditor] = useState<{ product: Product | null; key: number } | null>(() => {
    const toEdit = openEditId ? products.find((p) => p.id === openEditId) : undefined;
    if (toEdit) return { product: toEdit, key: 0 };
    return openNew && categories.length > 0 ? { product: null, key: 0 } : null;
  });
  const [dealFor, setDealFor] = useState<string | null>(null);
  const [toDelete, setToDelete] = useState<Product | null>(null);

  const categoryMap = useMemo(() => new Map(categories.map((c) => [c.id, c])), [categories]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = products.filter((p) => {
      if (categoryFilter !== "all" && p.categoryId !== categoryFilter) return false;
      if (onlyFeatured && !p.isPopular) return false;
      if (q && !`${p.name} ${p.description} ${categoryMap.get(p.categoryId)?.name ?? ""}`.toLowerCase().includes(q))
        return false;
      return true;
    });
    const price = (p: Product) => getProductPricing(p, categoryMap.get(p.categoryId)).finalPrice;
    switch (sort) {
      case "name":
        return [...list].sort((a, b) => a.name.localeCompare(b.name));
      case "price-asc":
        return [...list].sort((a, b) => price(a) - price(b));
      case "price-desc":
        return [...list].sort((a, b) => price(b) - price(a));
      default:
        return [...list].reverse();
    }
  }, [products, categoryFilter, onlyFeatured, query, sort, categoryMap]);

  const run = (fn: () => Promise<{ ok: boolean; message: string }>, after?: () => void) =>
    startTransition(async () => {
      const res = await fn();
      toast(res);
      if (res.ok) {
        after?.();
        router.refresh();
      }
    });

  const closeEditor = () => {
    setEditor(null);
    if (openNew || openEditId) router.replace("/admin/products", { scroll: false });
  };

  const featuredCount = products.filter((p) => p.isPopular).length;

  return (
    <>
      <PageHeader
        eyebrow="Menu items"
        title={
          <>
            Products <span className="text-ink/25">{products.length}</span>
          </>
        }
        description="Add dishes, upload photos, set prices and run deals. Changes go live instantly."
        actions={
          <button
            type="button"
            onClick={() => setEditor({ product: null, key: Date.now() })}
            disabled={categories.length === 0}
            className="inline-flex min-h-12 items-center gap-2 rounded-full bg-brand px-6 text-sm font-bold text-ink shadow-lg shadow-brand/25 transition hover:-translate-y-0.5 hover:bg-brand-bright disabled:opacity-50"
          >
            <Plus className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
            New product
          </button>
        }
      />

      {/* Toolbar */}
      <div className="fade-up mt-8 flex flex-col gap-3 rounded-3xl bg-white p-3 shadow-sm ring-1 ring-ink/5 [animation-delay:60ms] lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-ink/35" aria-hidden="true" />
          <label htmlFor="product-search" className="sr-only">Search products</label>
          <input
            id="product-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search products…"
            className={`${inputClass} min-h-11 border-transparent bg-paper pl-11`}
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <label htmlFor="cat-filter" className="sr-only">Filter by category</label>
          <select
            id="cat-filter"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className={`${inputClass.replace("w-full ", "")} min-h-11 border-transparent bg-paper pr-9`}
          >
            <option value="all">All categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
          <label htmlFor="sort" className="sr-only">Sort</label>
          <select
            id="sort"
            value={sort}
            onChange={(e) => setSort(e.target.value as SortKey)}
            className={`${inputClass.replace("w-full ", "")} min-h-11 border-transparent bg-paper pr-9`}
          >
            <option value="newest">Newest first</option>
            <option value="name">Name A–Z</option>
            <option value="price-asc">Price: low to high</option>
            <option value="price-desc">Price: high to low</option>
          </select>
          <button
            type="button"
            aria-pressed={onlyFeatured}
            onClick={() => setOnlyFeatured((v) => !v)}
            className={`inline-flex min-h-11 items-center gap-2 rounded-xl px-4 text-sm font-semibold transition ${
              onlyFeatured ? "bg-ink text-white" : "bg-paper text-ink/70 hover:text-ink"
            }`}
          >
            <Star className={`h-4 w-4 ${onlyFeatured ? "fill-brand text-brand" : ""}`} aria-hidden="true" />
            Featured ({featuredCount})
          </button>
        </div>
      </div>

      {/* Grid */}
      {visible.length === 0 ? (
        <div className="fade-up mt-8 rounded-3xl border-2 border-dashed border-ink/12 px-6 py-20 text-center">
          <p className="font-display text-2xl font-bold">No products found</p>
          <p className="mt-2 text-ink/55">Try another search, or add a new dish.</p>
        </div>
      ) : (
        <ul className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {visible.map((product, i) => {
            const category = categoryMap.get(product.categoryId);
            const pricing = getProductPricing(product, category);
            const dealOpen = dealFor === product.id;
            return (
              <li
                key={product.id}
                className="fade-up group flex flex-col overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-ink/5 transition hover:-translate-y-1 hover:shadow-xl hover:shadow-ink/10"
                style={{ animationDelay: `${Math.min(i, 12) * 40}ms` }}
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-paper-2">
                  {product.image ? (
                    <img
                      src={product.image}
                      alt=""
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-ink/30">
                      <ImageOff className="h-8 w-8" aria-hidden="true" />
                    </div>
                  )}

                  {pricing.hasDiscount ? (
                    <span className="absolute top-3 left-3 rounded-full bg-brand px-2.5 py-1 font-mono text-[11px] font-medium text-ink shadow">
                      −{pricing.effectiveDiscountPercent}%
                      {pricing.discountSource === "category" ? " · category" : ""}
                    </span>
                  ) : null}

                  <button
                    type="button"
                    onClick={() =>
                      run(() => toggleProductPopularAction(product.id, !product.isPopular))
                    }
                    disabled={pending}
                    aria-pressed={product.isPopular}
                    aria-label={product.isPopular ? `Unfeature ${product.name}` : `Feature ${product.name} on homepage`}
                    title={product.isPopular ? "Featured on homepage" : "Feature on homepage"}
                    className={`absolute top-3 right-3 flex h-10 w-10 items-center justify-center rounded-full shadow backdrop-blur transition hover:scale-110 ${
                      product.isPopular ? "bg-ink text-brand" : "bg-white/85 text-ink/50 hover:text-ink"
                    }`}
                  >
                    <Star className={`h-4 w-4 ${product.isPopular ? "fill-current" : ""}`} aria-hidden="true" />
                  </button>

                  {/* Quick deal chips */}
                  {dealOpen ? (
                    <div className="fade-up absolute inset-x-3 bottom-3 rounded-2xl bg-ink/90 p-2 backdrop-blur">
                      <div className="flex items-center justify-between px-1 pb-1.5">
                        <span className="font-mono text-[10px] tracking-[0.15em] text-zinc-400 uppercase">Quick deal</span>
                        <button type="button" onClick={() => setDealFor(null)} aria-label="Close quick deal" className="text-zinc-400 hover:text-white">
                          <X className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {QUICK_DISCOUNTS.map((d) => (
                          <button
                            key={d}
                            type="button"
                            disabled={pending}
                            onClick={() =>
                              run(() => setProductDiscountAction(product.id, d), () => setDealFor(null))
                            }
                            className={`min-h-8 flex-1 rounded-lg font-mono text-xs transition ${
                              product.discountPercent === d
                                ? "bg-brand text-ink"
                                : "bg-white/10 text-white hover:bg-white/20"
                            }`}
                          >
                            {d === 0 ? "Off" : `${d}%`}
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : null}
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <p className="font-mono text-[10px] tracking-[0.2em] text-ink/45 uppercase">
                    {category?.name ?? "Uncategorized"}
                  </p>
                  <h3 className="mt-1.5 text-lg font-bold leading-snug">{product.name}</h3>
                  <p className="mt-1 line-clamp-2 text-sm text-ink/55">{product.description}</p>

                  <div className="mt-auto flex items-end justify-between gap-2 pt-5">
                    <p className="font-display text-2xl font-extrabold tabular-nums">
                      {formatPrice(pricing.finalPrice)}
                      {pricing.hasDiscount ? (
                        <span className="ml-1.5 text-sm font-medium text-ink/35 line-through">
                          {formatPrice(pricing.basePrice)}
                        </span>
                      ) : null}
                    </p>
                    <div className="flex gap-1">
                      <button
                        type="button"
                        onClick={() => setDealFor(dealOpen ? null : product.id)}
                        aria-label={`Set discount for ${product.name}`}
                        title="Quick deal"
                        className="flex h-10 w-10 items-center justify-center rounded-full bg-paper text-ink/60 transition hover:bg-brand/15 hover:text-brand-deep"
                      >
                        <Percent className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setToDelete(product)}
                        aria-label={`Delete ${product.name}`}
                        title="Delete"
                        className="flex h-10 w-10 items-center justify-center rounded-full bg-paper text-ink/60 transition hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditor({ product, key: Date.now() })}
                        className="inline-flex h-10 items-center gap-1.5 rounded-full bg-ink px-4 text-sm font-semibold text-white transition hover:bg-black"
                      >
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        Edit
                      </button>
                    </div>
                  </div>
                </div>
              </li>
            );
          })}

          <li className="fade-up" style={{ animationDelay: `${Math.min(visible.length, 12) * 40}ms` }}>
            <button
              type="button"
              onClick={() => setEditor({ product: null, key: Date.now() })}
              className="flex h-full min-h-72 w-full flex-col items-center justify-center gap-3 rounded-3xl border-2 border-dashed border-ink/15 text-ink/50 transition hover:border-brand hover:bg-brand/5 hover:text-brand-deep"
            >
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white shadow-sm">
                <Plus className="h-6 w-6" aria-hidden="true" />
              </span>
              <span className="font-semibold">Add a product</span>
            </button>
          </li>
        </ul>
      )}

      {editor ? (
        <ProductEditor
          key={editor.key}
          open
          product={editor.product}
          categories={categories}
          defaultCategoryId={categoryFilter !== "all" ? categoryFilter : undefined}
          onClose={closeEditor}
          onSaved={() => {
            closeEditor();
            router.refresh();
          }}
        />
      ) : null}

      <ConfirmDialog
        open={toDelete !== null}
        title={`Delete “${toDelete?.name ?? ""}”?`}
        message="This removes the dish from the menu right away. This can’t be undone."
        pending={pending}
        onCancel={() => setToDelete(null)}
        onConfirm={() =>
          toDelete && run(() => removeProductAction(toDelete.id), () => setToDelete(null))
        }
      />
    </>
  );
}
