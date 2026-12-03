"use client";

import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Check,
  ExternalLink,
  FolderPlus,
  Layers,
  Pencil,
  Percent,
  Plus,
  RotateCcw,
  Search,
  ShoppingBag,
  Sparkles,
  Star,
  Tag,
  Trash2,
  X,
} from "lucide-react";
import {
  createCategoryAction,
  createProductAction,
  removeCategoryAction,
  removeProductAction,
  resetDemoDataAction,
  setCategoryDiscountAction,
  setProductDiscountAction,
  toggleProductPopularAction,
  updateCategoryDetailsAction,
  updateProductDetailsAction,
} from "@/app/actions/menu-actions";
import {
  clampDiscount,
  formatPrice,
  getProductPricing,
} from "@/lib/pricing";
import {
  PRESET_FOOD_IMAGES,
  type Category,
  type CategoryIconKey,
  type Product,
} from "@/lib/types";
import { CategoryIcon } from "./icons";
import { ModalDialog } from "./modal-dialog";

interface AdminDashboardProps {
  categories: Category[];
  products: Product[];
}

const ICON_OPTIONS: { key: CategoryIconKey; label: string }[] = [
  { key: "burger", label: "Burger" },
  { key: "fries", label: "Fries" },
  { key: "pizza", label: "Pizza" },
  { key: "chicken", label: "Chicken" },
  { key: "drink", label: "Drink" },
  { key: "dessert", label: "Dessert" },
  { key: "utensils", label: "General" },
];

const QUICK_DISCOUNTS = [0, 10, 15, 20, 25, 30];

export function AdminDashboard({ categories, products }: AdminDashboardProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [activeTab, setActiveTab] = useState<"products" | "categories">(
    "products"
  );
  const [banner, setBanner] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  // Filters for products
  const [productSearch, setProductSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");

  // Inline custom discount draft inputs
  const [productDiscountDrafts, setProductDiscountDrafts] = useState<
    Record<string, string>
  >({});
  const [categoryDiscountDrafts, setCategoryDiscountDrafts] = useState<
    Record<string, string>
  >({});

  // Product Add/Edit Modal State
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [prodName, setProdName] = useState("");
  const [prodDesc, setProdDesc] = useState("");
  const [prodPrice, setProdPrice] = useState("8.99");
  const [prodCategoryId, setProdCategoryId] = useState(
    categories[0]?.id ?? ""
  );
  const [prodImage, setProdImage] = useState(PRESET_FOOD_IMAGES[0].path);
  const [prodDiscount, setProdDiscount] = useState("0");
  const [prodPopular, setProdPopular] = useState(false);

  // Category Add/Edit Modal State
  const [categoryModalOpen, setCategoryModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [catName, setCatName] = useState("");
  const [catDesc, setCatDesc] = useState("");
  const [catIcon, setCatIcon] = useState<CategoryIconKey>("burger");
  const [catDiscount, setCatDiscount] = useState("0");

  // Delete / Reset Confirmation Modal State
  const [confirmTarget, setConfirmTarget] = useState<
    | { kind: "product"; product: Product }
    | { kind: "category"; category: Category; itemCount: number }
    | { kind: "reset" }
    | null
  >(null);

  const categoryMap = useMemo(
    () => new Map(categories.map((c) => [c.id, c])),
    [categories]
  );

  const stats = useMemo(() => {
    const discountedCategories = categories.filter(
      (c) => c.discountPercent > 0
    ).length;
    const effectivelyDiscountedProducts = products.filter((p) => {
      const cat = categoryMap.get(p.categoryId);
      return getProductPricing(p, cat).hasDiscount;
    }).length;
    const popularCount = products.filter((p) => p.isPopular).length;

    return {
      totalCategories: categories.length,
      discountedCategories,
      totalProducts: products.length,
      effectivelyDiscountedProducts,
      popularCount,
    };
  }, [categories, products, categoryMap]);

  const filteredProducts = useMemo(() => {
    const q = productSearch.trim().toLowerCase();
    return products.filter((p) => {
      if (categoryFilter !== "all" && p.categoryId !== categoryFilter) {
        return false;
      }
      if (q) {
        const catNameMatch = categoryMap
          .get(p.categoryId)
          ?.name.toLowerCase()
          .includes(q);
        if (
          !p.name.toLowerCase().includes(q) &&
          !p.description.toLowerCase().includes(q) &&
          !catNameMatch
        ) {
          return false;
        }
      }
      return true;
    });
  }, [products, productSearch, categoryFilter, categoryMap]);

  const showResult = (res: { ok: boolean; message: string }) => {
    setBanner(res);
    router.refresh();
  };

  // Open Product Modal
  const openCreateProduct = () => {
    setEditingProduct(null);
    setProdName("");
    setProdDesc("");
    setProdPrice("8.99");
    setProdCategoryId(
      categoryFilter !== "all" ? categoryFilter : (categories[0]?.id ?? "")
    );
    setProdImage(PRESET_FOOD_IMAGES[0].path);
    setProdDiscount("0");
    setProdPopular(false);
    setProductModalOpen(true);
  };

  const openEditProduct = (product: Product) => {
    setEditingProduct(product);
    setProdName(product.name);
    setProdDesc(product.description);
    setProdPrice(product.price.toFixed(2));
    setProdCategoryId(product.categoryId);
    setProdImage(product.image);
    setProdDiscount(String(product.discountPercent));
    setProdPopular(product.isPopular);
    setProductModalOpen(true);
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedPrice = Number.parseFloat(prodPrice);
    const parsedDiscount = clampDiscount(Number.parseInt(prodDiscount || "0", 10));

    startTransition(async () => {
      const payload = {
        name: prodName,
        description: prodDesc,
        price: parsedPrice,
        image: prodImage,
        categoryId: prodCategoryId,
        discountPercent: parsedDiscount,
        isPopular: prodPopular,
      };
      const res = editingProduct
        ? await updateProductDetailsAction(editingProduct.id, payload)
        : await createProductAction(payload);
      showResult(res);
      if (res.ok) {
        setProductModalOpen(false);
      }
    });
  };

  // Open Category Modal
  const openCreateCategory = () => {
    setEditingCategory(null);
    setCatName("");
    setCatDesc("");
    setCatIcon("burger");
    setCatDiscount("0");
    setCategoryModalOpen(true);
  };

  const openEditCategory = (category: Category) => {
    setEditingCategory(category);
    setCatName(category.name);
    setCatDesc(category.description);
    setCatIcon(category.icon);
    setCatDiscount(String(category.discountPercent));
    setCategoryModalOpen(true);
  };

  const handleSaveCategory = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedDiscount = clampDiscount(Number.parseInt(catDiscount || "0", 10));

    startTransition(async () => {
      const payload = {
        name: catName,
        description: catDesc,
        icon: catIcon,
        discountPercent: parsedDiscount,
      };
      const res = editingCategory
        ? await updateCategoryDetailsAction(editingCategory.id, payload)
        : await createCategoryAction(payload);
      showResult(res);
      if (res.ok) {
        setCategoryModalOpen(false);
      }
    });
  };

  const applyProductDiscount = (productId: string, discountPercent: number) => {
    const clean = clampDiscount(discountPercent);
    setProductDiscountDrafts((prev) => ({
      ...prev,
      [productId]: String(clean),
    }));
    startTransition(async () => {
      const res = await setProductDiscountAction(productId, clean);
      showResult(res);
    });
  };

  const applyCategoryDiscount = (
    categoryId: string,
    discountPercent: number
  ) => {
    const clean = clampDiscount(discountPercent);
    setCategoryDiscountDrafts((prev) => ({
      ...prev,
      [categoryId]: String(clean),
    }));
    startTransition(async () => {
      const res = await setCategoryDiscountAction(categoryId, clean);
      showResult(res);
    });
  };

  const handleTogglePopular = (product: Product) => {
    startTransition(async () => {
      const res = await toggleProductPopularAction(
        product.id,
        !product.isPopular
      );
      showResult(res);
    });
  };

  const handleConfirmDeleteOrReset = () => {
    if (!confirmTarget) return;
    startTransition(async () => {
      let res;
      if (confirmTarget.kind === "product") {
        res = await removeProductAction(confirmTarget.product.id);
      } else if (confirmTarget.kind === "category") {
        res = await removeCategoryAction(confirmTarget.category.id);
      } else {
        res = await resetDemoDataAction();
        setProductDiscountDrafts({});
        setCategoryDiscountDrafts({});
      }
      setConfirmTarget(null);
      showResult(res);
    });
  };

  // Live preview inside Product modal
  const previewCategory = categoryMap.get(prodCategoryId);
  const previewPricing = getProductPricing(
    {
      id: "preview",
      name: prodName || "Preview",
      description: prodDesc,
      price: Number.parseFloat(prodPrice) || 0,
      image: prodImage,
      categoryId: prodCategoryId,
      discountPercent: clampDiscount(Number.parseInt(prodDiscount || "0", 10)),
      isPopular: prodPopular,
    },
    previewCategory
  );

  return (
    <div className="space-y-8">
      {/* Top Action Header */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-zinc-800/90 bg-[#141417] p-6 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-500/15 px-3 py-1 text-xs font-bold tracking-wider uppercase text-orange-400">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Kitchen Control Center
            </span>
          </div>
          <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
            Griddle <span className="text-orange-500">Admin Dashboard</span>
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Add or remove products and categories, and apply instant percentage
            reductions across your menu.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/menu"
            className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-zinc-700 bg-[#1a1a20] px-4 py-2 text-sm font-semibold text-zinc-200 transition hover:border-orange-500/60 hover:text-white"
          >
            <span>View Live Menu</span>
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
          </Link>
          <button
            type="button"
            onClick={openCreateCategory}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-orange-500/40 bg-orange-500/10 px-4 py-2 text-sm font-bold text-orange-400 transition hover:bg-orange-500/20"
          >
            <FolderPlus className="h-4 w-4" aria-hidden="true" />
            <span>New Category</span>
          </button>
          <button
            type="button"
            onClick={openCreateProduct}
            disabled={categories.length === 0}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-orange-500 px-4 py-2 text-sm font-extrabold text-zinc-950 shadow-lg shadow-orange-500/20 transition hover:bg-orange-400 disabled:opacity-50"
          >
            <Plus className="h-4 w-4 stroke-[2.75]" aria-hidden="true" />
            <span>New Product</span>
          </button>
        </div>
      </div>

      {/* Live Status Banner */}
      {banner ? (
        <div
          role="status"
          aria-live="polite"
          className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm font-medium ${
            banner.ok
              ? "border-emerald-500/35 bg-emerald-500/10 text-emerald-300"
              : "border-red-500/40 bg-red-500/10 text-red-300"
          }`}
        >
          <span className="flex items-center gap-2">
            <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
            {banner.message}
          </span>
          <button
            type="button"
            onClick={() => setBanner(null)}
            aria-label="Dismiss notification"
            className="rounded-lg p-1 hover:bg-white/10"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      ) : null}

      {/* KPI Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-zinc-800/90 bg-[#141417] p-5">
          <div className="flex items-center justify-between text-zinc-400">
            <span className="text-xs font-bold uppercase tracking-wider">
              Total Products
            </span>
            <ShoppingBag className="h-4 w-4 text-orange-500" aria-hidden="true" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-white">
            {stats.totalProducts}
          </p>
          <p className="mt-1 text-xs text-zinc-400">
            {stats.popularCount} featured on Home page
          </p>
        </div>

        <div className="rounded-2xl border border-zinc-800/90 bg-[#141417] p-5">
          <div className="flex items-center justify-between text-zinc-400">
            <span className="text-xs font-bold uppercase tracking-wider">
              Categories
            </span>
            <Layers className="h-4 w-4 text-orange-500" aria-hidden="true" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-white">
            {stats.totalCategories}
          </p>
          <p className="mt-1 text-xs text-zinc-400">
            {stats.discountedCategories} with category-wide reduction
          </p>
        </div>

        <div className="rounded-2xl border border-zinc-800/90 bg-[#141417] p-5">
          <div className="flex items-center justify-between text-zinc-400">
            <span className="text-xs font-bold uppercase tracking-wider">
              Dishes on Reduction
            </span>
            <Percent className="h-4 w-4 text-orange-500" aria-hidden="true" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-orange-500">
            {stats.effectivelyDiscountedProducts}
          </p>
          <p className="mt-1 text-xs text-zinc-400">
            Includes product &amp; category deals
          </p>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-zinc-800/90 bg-[#141417] p-5">
          <div className="flex items-center justify-between text-zinc-400">
            <span className="text-xs font-bold uppercase tracking-wider">
              Demo Store State
            </span>
            <RotateCcw className="h-4 w-4 text-zinc-400" aria-hidden="true" />
          </div>
          <p className="mt-2 text-xs text-zinc-400">
            Restore initial sample categories, burgers, and prices anytime.
          </p>
          <button
            type="button"
            onClick={() => setConfirmTarget({ kind: "reset" })}
            className="mt-3 inline-flex min-h-9 items-center justify-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-xs font-semibold text-zinc-300 transition hover:border-orange-500/60 hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset Demo Data</span>
          </button>
        </div>
      </div>

      {/* Section Switcher Tabs */}
      <div className="border-b border-zinc-800">
        <div
          role="tablist"
          aria-label="Admin management sections"
          className="flex gap-6"
        >
          <button
            type="button"
            role="tab"
            id="tab-products"
            aria-selected={activeTab === "products"}
            onClick={() => setActiveTab("products")}
            className={`relative pb-3.5 text-sm font-bold transition ${
              activeTab === "products"
                ? "text-orange-500 after:absolute after:inset-x-0 after:bottom-0 after:border-b-[3px] after:border-orange-500"
                : "text-zinc-400 hover:text-white"
            }`}
          >
            Products &amp; Reductions ({products.length})
          </button>
          <button
            type="button"
            role="tab"
            id="tab-categories"
            aria-selected={activeTab === "categories"}
            onClick={() => setActiveTab("categories")}
            className={`relative pb-3.5 text-sm font-bold transition ${
              activeTab === "categories"
                ? "text-orange-500 after:absolute after:inset-x-0 after:bottom-0 after:border-b-[3px] after:border-orange-500"
                : "text-zinc-400 hover:text-white"
            }`}
          >
            Categories &amp; Category Reductions ({categories.length})
          </button>
        </div>
      </div>

      {/* TAB PANEL 1: PRODUCTS */}
      <div
        role="tabpanel"
        aria-labelledby="tab-products"
        hidden={activeTab !== "products"}
      >
        <div className="space-y-5">
          {/* Filter Bar */}
          <div className="flex flex-col gap-3 rounded-2xl border border-zinc-800/90 bg-[#141417] p-4 sm:flex-row sm:items-center">
            <search className="relative flex-1">
              <label htmlFor="admin-product-search" className="sr-only">
                Filter products
              </label>
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-400"
                aria-hidden="true"
              />
              <input
                id="admin-product-search"
                type="search"
                value={productSearch}
                onChange={(e) => setProductSearch(e.target.value)}
                placeholder="Search products by name or description..."
                autoCorrect="off"
                spellCheck={false}
                className="min-h-11 w-full rounded-xl border border-zinc-800 bg-[#0d0d10] pr-4 pl-10 text-base text-white placeholder:text-zinc-500 focus:border-orange-500"
              />
            </search>

            <div className="flex items-center gap-2">
              <label
                htmlFor="admin-category-filter"
                className="text-xs font-semibold text-zinc-400 shrink-0"
              >
                Category:
              </label>
              <select
                id="admin-category-filter"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="min-h-11 rounded-xl border border-zinc-800 bg-[#0d0d10] px-3.5 text-sm font-medium text-white focus:border-orange-500"
              >
                <option value="all">All Categories ({products.length})</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                    {c.discountPercent > 0 ? ` (-${c.discountPercent}%)` : ""}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Responsive Products Table */}
          {filteredProducts.length === 0 ? (
            <div className="rounded-2xl border border-zinc-800 bg-[#141417] p-12 text-center">
              <p className="font-bold text-white">No products found</p>
              <p className="mt-1 text-sm text-zinc-400">
                Create a new product or adjust your search filter.
              </p>
            </div>
          ) : (
            <div
              tabIndex={0}
              role="region"
              aria-labelledby="products-table-caption"
              className="table-wrapper rounded-2xl border border-zinc-800/90 bg-[#141417]"
            >
              <table className="responsive-admin-table text-left text-sm">
                <caption id="products-table-caption" className="sr-only">
                  Restaurant products and active reductions
                </caption>
                <thead className="bg-[#1b1b21] text-xs uppercase tracking-wider text-zinc-400">
                  <tr>
                    <th className="px-5 py-3.5 font-semibold">Product</th>
                    <th className="px-4 py-3.5 font-semibold">Category</th>
                    <th className="px-4 py-3.5 font-semibold">Base Price</th>
                    <th className="px-4 py-3.5 font-semibold">
                      Product Reduction
                    </th>
                    <th className="px-4 py-3.5 font-semibold">Final Price</th>
                    <th className="px-5 py-3.5 text-right font-semibold">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/70">
                  {filteredProducts.map((product) => {
                    const category = categoryMap.get(product.categoryId);
                    const pricing = getProductPricing(product, category);
                    const draftValue =
                      productDiscountDrafts[product.id] ??
                      String(product.discountPercent);

                    return (
                      <tr
                        key={product.id}
                        className="transition hover:bg-white/[0.02]"
                      >
                        {/* Row Header: Product */}
                        <th scope="row" className="px-5 py-4 font-normal">
                          <div className="flex items-center gap-3.5">
                            <img
                              src={product.image}
                              alt={product.name}
                              width={56}
                              height={56}
                              loading="lazy"
                              className="h-14 w-14 shrink-0 rounded-xl border border-zinc-800 object-cover"
                            />
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="font-bold text-white">
                                  {product.name}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => handleTogglePopular(product)}
                                  disabled={isPending}
                                  aria-pressed={product.isPopular}
                                  aria-label={`Toggle popular status for ${product.name}`}
                                  className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold transition ${
                                    product.isPopular
                                      ? "bg-amber-500/20 text-amber-300"
                                      : "bg-zinc-800 text-zinc-400 hover:text-zinc-200"
                                  }`}
                                >
                                  <Star
                                    className={`h-3 w-3 ${
                                      product.isPopular ? "fill-current" : ""
                                    }`}
                                    aria-hidden="true"
                                  />
                                  {product.isPopular ? "Popular" : "Standard"}
                                </button>
                              </div>
                              <p className="mt-0.5 line-clamp-1 max-w-xs text-xs text-zinc-400">
                                {product.description}
                              </p>
                            </div>
                          </div>
                        </th>

                        {/* Category */}
                        <td data-label="Category" className="px-4 py-4">
                          {category ? (
                            <div className="inline-flex flex-col items-start gap-1">
                              <span className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-[#101014] px-2.5 py-1 text-xs font-semibold text-zinc-200">
                                <CategoryIcon
                                  icon={category.icon}
                                  className="h-4 w-4 text-orange-500"
                                />
                                {category.name}
                              </span>
                              {category.discountPercent > 0 ? (
                                <span className="text-[11px] font-semibold text-orange-400">
                                  Cat. deal: -{category.discountPercent}%
                                </span>
                              ) : null}
                            </div>
                          ) : (
                            <span className="text-xs text-zinc-500">
                              Uncategorized
                            </span>
                          )}
                        </td>

                        {/* Base Price */}
                        <td
                          data-label="Base Price"
                          className="px-4 py-4 font-semibold text-zinc-200"
                        >
                          {formatPrice(product.price)}
                        </td>

                        {/* Product Reduction Control */}
                        <td data-label="Reduction" className="px-4 py-4">
                          <div className="space-y-2">
                            <div className="flex items-center gap-1.5">
                              <div className="relative w-20">
                                <input
                                  type="number"
                                  min={0}
                                  max={90}
                                  aria-label={`Discount percentage for ${product.name}`}
                                  value={draftValue}
                                  onChange={(e) =>
                                    setProductDiscountDrafts((prev) => ({
                                      ...prev,
                                      [product.id]: e.target.value,
                                    }))
                                  }
                                  className="h-9 w-full rounded-lg border border-zinc-700 bg-[#0d0d10] pr-6 pl-2.5 text-sm font-bold text-white focus:border-orange-500"
                                />
                                <span
                                  aria-hidden="true"
                                  className="pointer-events-none absolute top-1/2 right-2 -translate-y-1/2 text-xs text-zinc-400"
                                >
                                  %
                                </span>
                              </div>
                              <button
                                type="button"
                                disabled={isPending}
                                onClick={() =>
                                  applyProductDiscount(
                                    product.id,
                                    Number.parseInt(draftValue || "0", 10)
                                  )
                                }
                                className="h-9 rounded-lg bg-orange-500 px-3 text-xs font-extrabold text-zinc-950 transition hover:bg-orange-400 disabled:opacity-50"
                              >
                                Set
                              </button>
                              {product.discountPercent > 0 ? (
                                <button
                                  type="button"
                                  disabled={isPending}
                                  onClick={() =>
                                    applyProductDiscount(product.id, 0)
                                  }
                                  className="h-9 rounded-lg border border-zinc-700 px-2.5 text-xs font-semibold text-zinc-300 hover:border-zinc-500 hover:text-white"
                                >
                                  Clear
                                </button>
                              ) : null}
                            </div>

                            {/* Quick Preset Pills */}
                            <div className="flex flex-wrap gap-1">
                              {[10, 20, 30].map((pct) => (
                                <button
                                  key={pct}
                                  type="button"
                                  disabled={isPending}
                                  onClick={() =>
                                    applyProductDiscount(product.id, pct)
                                  }
                                  className={`rounded-md px-2 py-0.5 text-[11px] font-bold transition ${
                                    product.discountPercent === pct
                                      ? "bg-orange-500 text-zinc-950"
                                      : "bg-zinc-800/80 text-zinc-400 hover:bg-zinc-700 hover:text-white"
                                  }`}
                                >
                                  -{pct}%
                                </button>
                              ))}
                            </div>
                          </div>
                        </td>

                        {/* Effective Final Price */}
                        <td data-label="Final Price" className="px-4 py-4">
                          <div className="flex flex-col">
                            <span className="text-base font-extrabold text-orange-500">
                              {formatPrice(pricing.finalPrice)}
                            </span>
                            {pricing.hasDiscount ? (
                              <span className="text-[11px] font-semibold text-emerald-400">
                                -{pricing.effectiveDiscountPercent}% (
                                {pricing.discountSource === "category"
                                  ? "via category"
                                  : "product"}
                                )
                              </span>
                            ) : (
                              <span className="text-[11px] text-zinc-500">
                                No reduction
                              </span>
                            )}
                          </div>
                        </td>

                        {/* Actions */}
                        <td
                          data-label="Actions"
                          className="px-5 py-4 text-right"
                        >
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => openEditProduct(product)}
                              aria-label={`Edit ${product.name}`}
                              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900 px-3 text-xs font-semibold text-zinc-200 transition hover:border-orange-500 hover:text-white"
                            >
                              <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Edit</span>
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setConfirmTarget({ kind: "product", product })
                              }
                              aria-label={`Remove ${product.name}`}
                              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-red-500/30 bg-red-500/10 px-3 text-xs font-semibold text-red-400 transition hover:bg-red-500/20"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Remove</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* TAB PANEL 2: CATEGORIES */}
      <div
        role="tabpanel"
        aria-labelledby="tab-categories"
        hidden={activeTab !== "categories"}
      >
        {categories.length === 0 ? (
          <div className="rounded-2xl border border-zinc-800 bg-[#141417] p-12 text-center">
            <p className="font-bold text-white">No categories yet</p>
            <p className="mt-1 text-sm text-zinc-400">
              Create your first menu category to start adding products.
            </p>
            <button
              type="button"
              onClick={openCreateCategory}
              className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-full bg-orange-500 px-6 text-sm font-extrabold text-zinc-950"
            >
              <FolderPlus className="h-4 w-4" aria-hidden="true" />
              <span>Add Category</span>
            </button>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {categories.map((category) => {
              const itemCount = products.filter(
                (p) => p.categoryId === category.id
              ).length;
              const draft =
                categoryDiscountDrafts[category.id] ??
                String(category.discountPercent);

              return (
                <article
                  key={category.id}
                  className="flex flex-col justify-between rounded-2xl border border-zinc-800/90 bg-[#141417] p-6 transition hover:border-zinc-700"
                >
                  <div>
                    {/* Header */}
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-center gap-3.5">
                        <div className="flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl border border-zinc-800 bg-[#0f0f13] text-orange-500">
                          <CategoryIcon
                            icon={category.icon}
                            className="h-8 w-8"
                          />
                        </div>
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h2 className="text-lg font-extrabold text-white">
                              {category.name}
                            </h2>
                            <span className="rounded-full bg-zinc-800 px-2.5 py-0.5 text-xs font-semibold text-zinc-300">
                              {itemCount} {itemCount === 1 ? "dish" : "dishes"}
                            </span>
                            {category.discountPercent > 0 ? (
                              <span className="inline-flex items-center gap-1 rounded-full bg-orange-500 px-2.5 py-0.5 text-xs font-extrabold text-zinc-950">
                                <Tag className="h-3 w-3" aria-hidden="true" />-
                                {category.discountPercent}% OFF
                              </span>
                            ) : null}
                          </div>
                          <p className="mt-1 text-sm text-zinc-400">
                            {category.description}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Category Reduction Box */}
                    <div className="mt-5 rounded-xl border border-zinc-800/90 bg-[#0e0e12] p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <label
                          htmlFor={`cat-discount-${category.id}`}
                          className="text-xs font-bold uppercase tracking-wider text-zinc-300"
                        >
                          Category-Wide Reduction (%)
                        </label>
                        <span className="text-xs text-zinc-400">
                          Applies automatically to all {itemCount} item(s)
                        </span>
                      </div>

                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        <div className="relative w-24">
                          <input
                            id={`cat-discount-${category.id}`}
                            type="number"
                            min={0}
                            max={90}
                            value={draft}
                            onChange={(e) =>
                              setCategoryDiscountDrafts((prev) => ({
                                ...prev,
                                [category.id]: e.target.value,
                              }))
                            }
                            className="h-10 w-full rounded-lg border border-zinc-700 bg-[#15151a] pr-7 pl-3 text-sm font-bold text-white focus:border-orange-500"
                          />
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 text-xs text-zinc-400"
                          >
                            %
                          </span>
                        </div>

                        <button
                          type="button"
                          disabled={isPending}
                          onClick={() =>
                            applyCategoryDiscount(
                              category.id,
                              Number.parseInt(draft || "0", 10)
                            )
                          }
                          className="h-10 rounded-lg bg-orange-500 px-4 text-xs font-extrabold text-zinc-950 transition hover:bg-orange-400 disabled:opacity-50"
                        >
                          Apply Reduction
                        </button>

                        {category.discountPercent > 0 ? (
                          <button
                            type="button"
                            disabled={isPending}
                            onClick={() =>
                              applyCategoryDiscount(category.id, 0)
                            }
                            className="h-10 rounded-lg border border-zinc-700 px-3 text-xs font-semibold text-zinc-300 hover:border-zinc-500 hover:text-white"
                          >
                            Remove Reduction
                          </button>
                        ) : null}
                      </div>

                      {/* Quick Preset Reduction Chips */}
                      <div className="mt-3 flex flex-wrap items-center gap-1.5">
                        {QUICK_DISCOUNTS.map((pct) => (
                          <button
                            key={pct}
                            type="button"
                            disabled={isPending}
                            onClick={() =>
                              applyCategoryDiscount(category.id, pct)
                            }
                            className={`rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                              category.discountPercent === pct
                                ? "bg-orange-500 text-zinc-950"
                                : "bg-zinc-800/80 text-zinc-400 hover:bg-zinc-700 hover:text-white"
                            }`}
                          >
                            {pct === 0 ? "0% (None)" : `-${pct}%`}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Card Footer Actions */}
                  <div className="mt-5 flex items-center justify-between border-t border-zinc-800/80 pt-4">
                    <Link
                      href={`/menu?category=${encodeURIComponent(category.slug)}`}
                      className="text-xs font-semibold text-orange-400 hover:underline"
                    >
                      Preview in Menu →
                    </Link>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openEditCategory(category)}
                        className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900 px-3 text-xs font-semibold text-zinc-200 transition hover:border-orange-500 hover:text-white"
                      >
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setConfirmTarget({
                            kind: "category",
                            category,
                            itemCount,
                          })
                        }
                        className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-red-500/30 bg-red-500/10 px-3 text-xs font-semibold text-red-400 transition hover:bg-red-500/20"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Remove</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* ADD / EDIT PRODUCT MODAL */}
      <ModalDialog
        open={productModalOpen}
        onClose={() => setProductModalOpen(false)}
        title={editingProduct ? "Edit Product" : "Add New Product"}
        subtitle="Configure dish details, category, photo, and optional reduction."
        maxWidthClass="max-w-xl"
      >
        <form onSubmit={handleSaveProduct} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="prod-name"
                className="text-sm font-semibold text-zinc-200"
              >
                Product Name <span aria-hidden="true" className="text-orange-500">*</span>
              </label>
              <input
                id="prod-name"
                name="name"
                type="text"
                required
                value={prodName}
                onChange={(e) => setProdName(e.target.value)}
                placeholder="e.g. Smoky Bacon Smash"
                className="min-h-12 rounded-xl border border-zinc-700 bg-[#0d0d10] px-3.5 text-base text-white focus:border-orange-500"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="prod-category"
                className="text-sm font-semibold text-zinc-200"
              >
                Category <span aria-hidden="true" className="text-orange-500">*</span>
              </label>
              <select
                id="prod-category"
                name="categoryId"
                required
                value={prodCategoryId}
                onChange={(e) => setProdCategoryId(e.target.value)}
                className="min-h-12 rounded-xl border border-zinc-700 bg-[#0d0d10] px-3.5 text-base text-white focus:border-orange-500"
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                    {cat.discountPercent > 0
                      ? ` (-${cat.discountPercent}% category deal)`
                      : ""}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="prod-price"
                className="text-sm font-semibold text-zinc-200"
              >
                Base Price (USD) <span aria-hidden="true" className="text-orange-500">*</span>
              </label>
              <input
                id="prod-price"
                name="price"
                type="number"
                step="0.01"
                min="0.50"
                required
                value={prodPrice}
                onChange={(e) => setProdPrice(e.target.value)}
                className="min-h-12 rounded-xl border border-zinc-700 bg-[#0d0d10] px-3.5 text-base text-white focus:border-orange-500"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="prod-discount"
                className="text-sm font-semibold text-zinc-200"
              >
                Product Reduction (0–90%)
              </label>
              <input
                id="prod-discount"
                name="discountPercent"
                type="number"
                min="0"
                max="90"
                value={prodDiscount}
                onChange={(e) => setProdDiscount(e.target.value)}
                className="min-h-12 rounded-xl border border-zinc-700 bg-[#0d0d10] px-3.5 text-base text-white focus:border-orange-500"
              />
            </div>
          </div>

          {/* Live Price Preview */}
          <div className="flex items-center justify-between rounded-xl border border-zinc-800 bg-[#0e0e12] px-4 py-3 text-sm">
            <span className="text-zinc-400">Live Customer Price Preview:</span>
            <div className="flex items-center gap-2">
              <span className="text-lg font-extrabold text-orange-500">
                {formatPrice(previewPricing.finalPrice)}
              </span>
              {previewPricing.hasDiscount ? (
                <>
                  <span className="text-xs text-zinc-500 line-through">
                    {formatPrice(previewPricing.basePrice)}
                  </span>
                  <span className="rounded-full bg-orange-500/20 px-2 py-0.5 text-xs font-bold text-orange-400">
                    -{previewPricing.effectiveDiscountPercent}% (
                    {previewPricing.discountSource})
                  </span>
                </>
              ) : null}
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="prod-desc"
              className="text-sm font-semibold text-zinc-200"
            >
              Description
            </label>
            <textarea
              id="prod-desc"
              name="description"
              rows={2}
              value={prodDesc}
              onChange={(e) => setProdDesc(e.target.value)}
              placeholder="Juicy beef patty, aged cheddar, crisp lettuce, secret sauce."
              className="rounded-xl border border-zinc-700 bg-[#0d0d10] p-3.5 text-base text-white focus:border-orange-500"
            />
          </div>

          {/* Image Picker */}
          <div className="space-y-2">
            <label
              htmlFor="prod-image"
              className="block text-sm font-semibold text-zinc-200"
            >
              Product Photo (Choose studio preset or enter URL)
            </label>
            <div className="grid grid-cols-5 gap-2 sm:grid-cols-9">
              {PRESET_FOOD_IMAGES.map((preset) => {
                const selected = prodImage === preset.path;
                return (
                  <button
                    key={preset.path}
                    type="button"
                    onClick={() => setProdImage(preset.path)}
                    aria-label={`Select ${preset.label} photo`}
                    aria-pressed={selected}
                    className={`overflow-hidden rounded-lg border-2 transition ${
                      selected
                        ? "border-orange-500 ring-2 ring-orange-500/40"
                        : "border-zinc-800 opacity-75 hover:opacity-100"
                    }`}
                  >
                    <img
                      src={preset.path}
                      alt={preset.label}
                      width={64}
                      height={64}
                      loading="lazy"
                      className="aspect-square w-full object-cover"
                    />
                  </button>
                );
              })}
            </div>
            <input
              id="prod-image"
              name="image"
              type="text"
              value={prodImage}
              onChange={(e) => setProdImage(e.target.value)}
              autoCorrect="off"
              spellCheck={false}
              placeholder="/images/classic-burger.jpg or https://..."
              className="min-h-11 w-full rounded-xl border border-zinc-700 bg-[#0d0d10] px-3.5 text-sm text-white focus:border-orange-500"
            />
          </div>

          {/* Popular Checkbox */}
          <div className="flex items-center gap-2.5 pt-1">
            <input
              id="prod-popular"
              name="isPopular"
              type="checkbox"
              checked={prodPopular}
              onChange={(e) => setProdPopular(e.target.checked)}
              className="h-5 w-5 rounded border-zinc-700 accent-orange-500"
            />
            <label
              htmlFor="prod-popular"
              className="text-sm font-medium text-zinc-200"
            >
              Feature in &ldquo;Popular Items&rdquo; on the Home page
            </label>
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-zinc-800 pt-4">
            <button
              type="button"
              onClick={() => setProductModalOpen(false)}
              className="min-h-11 rounded-full border border-zinc-700 px-5 text-sm font-semibold text-zinc-300 hover:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="min-h-11 rounded-full bg-orange-500 px-6 text-sm font-extrabold text-zinc-950 transition hover:bg-orange-400 disabled:opacity-50"
            >
              {editingProduct ? "Save Product Changes" : "Add Product"}
            </button>
          </div>
        </form>
      </ModalDialog>

      {/* ADD / EDIT CATEGORY MODAL */}
      <ModalDialog
        open={categoryModalOpen}
        onClose={() => setCategoryModalOpen(false)}
        title={editingCategory ? "Edit Category" : "Add New Category"}
        subtitle="Create a menu section and optionally set a category-wide reduction."
        maxWidthClass="max-w-lg"
      >
        <form onSubmit={handleSaveCategory} className="space-y-4">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="cat-name"
              className="text-sm font-semibold text-zinc-200"
            >
              Category Name <span aria-hidden="true" className="text-orange-500">*</span>
            </label>
            <input
              id="cat-name"
              name="name"
              type="text"
              required
              value={catName}
              onChange={(e) => setCatName(e.target.value)}
              placeholder="e.g. Milkshakes"
              className="min-h-12 rounded-xl border border-zinc-700 bg-[#0d0d10] px-3.5 text-base text-white focus:border-orange-500"
            />
          </div>

          <fieldset className="space-y-2">
            <legend className="text-sm font-semibold text-zinc-200">
              Category Icon
            </legend>
            <div className="grid grid-cols-4 gap-2 sm:grid-cols-7">
              {ICON_OPTIONS.map((opt) => {
                const selected = catIcon === opt.key;
                return (
                  <button
                    key={opt.key}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setCatIcon(opt.key)}
                    className={`flex flex-col items-center gap-1 rounded-xl border p-2.5 text-xs font-semibold transition ${
                      selected
                        ? "border-orange-500 bg-orange-500/15 text-orange-400"
                        : "border-zinc-800 bg-[#0d0d10] text-zinc-400 hover:border-zinc-700 hover:text-white"
                    }`}
                  >
                    <CategoryIcon icon={opt.key} className="h-6 w-6" />
                    <span className="text-[11px]">{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </fieldset>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="cat-discount-modal"
              className="text-sm font-semibold text-zinc-200"
            >
              Category Reduction (0–90%)
            </label>
            <input
              id="cat-discount-modal"
              name="discountPercent"
              type="number"
              min="0"
              max="90"
              value={catDiscount}
              onChange={(e) => setCatDiscount(e.target.value)}
              className="min-h-12 rounded-xl border border-zinc-700 bg-[#0d0d10] px-3.5 text-base text-white focus:border-orange-500"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="cat-desc"
              className="text-sm font-semibold text-zinc-200"
            >
              Description
            </label>
            <textarea
              id="cat-desc"
              name="description"
              rows={2}
              value={catDesc}
              onChange={(e) => setCatDesc(e.target.value)}
              placeholder="Hand-spun thick shakes topped with whipped cream."
              className="rounded-xl border border-zinc-700 bg-[#0d0d10] p-3.5 text-base text-white focus:border-orange-500"
            />
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-zinc-800 pt-4">
            <button
              type="button"
              onClick={() => setCategoryModalOpen(false)}
              className="min-h-11 rounded-full border border-zinc-700 px-5 text-sm font-semibold text-zinc-300 hover:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="min-h-11 rounded-full bg-orange-500 px-6 text-sm font-extrabold text-zinc-950 transition hover:bg-orange-400 disabled:opacity-50"
            >
              {editingCategory ? "Save Category" : "Create Category"}
            </button>
          </div>
        </form>
      </ModalDialog>

      {/* DESTRUCTIVE CONFIRMATION MODAL */}
      <ModalDialog
        open={confirmTarget !== null}
        onClose={() => setConfirmTarget(null)}
        title={
          confirmTarget?.kind === "product"
            ? `Remove "${confirmTarget.product.name}"?`
            : confirmTarget?.kind === "category"
              ? `Remove "${confirmTarget.category.name}" Category?`
              : "Reset Demo Menu?"
        }
        maxWidthClass="max-w-md"
      >
        <div className="space-y-5">
          <p className="text-sm leading-relaxed text-zinc-300">
            {confirmTarget?.kind === "product"
              ? "This dish will be removed from both the Home page and the Menu immediately."
              : confirmTarget?.kind === "category"
                ? confirmTarget.itemCount > 0
                  ? `Removing "${confirmTarget.category.name}" will also remove ${confirmTarget.itemCount} dish(es) assigned to this category.`
                  : `This empty category will be permanently removed from your menu.`
                : "This will restore the default Griddle categories, products, and initial reductions."}
          </p>

          <div className="flex items-center justify-end gap-3">
            <button
              type="button"
              autoFocus
              onClick={() => setConfirmTarget(null)}
              className="min-h-11 rounded-full border border-zinc-700 px-5 text-sm font-semibold text-zinc-200 hover:bg-zinc-800"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={isPending}
              onClick={handleConfirmDeleteOrReset}
              className="min-h-11 rounded-full bg-red-500 px-6 text-sm font-extrabold text-white transition hover:bg-red-400 disabled:opacity-50"
            >
              {confirmTarget?.kind === "reset"
                ? "Yes, Reset Data"
                : "Yes, Remove"}
            </button>
          </div>
        </div>
      </ModalDialog>
    </div>
  );
}
