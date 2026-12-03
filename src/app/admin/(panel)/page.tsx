import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, FolderPlus, Layers, Pencil, Plus, Star, Tag, UtensilsCrossed } from "lucide-react";
import { requireAdminPage } from "@/lib/auth";
import { formatPrice, getProductPricing } from "@/lib/pricing";
import { getStoreData } from "@/lib/store";

export const metadata: Metadata = { title: "Overview — Griddle Admin" };

function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <p className="font-mono text-[10px] tracking-[0.2em] text-ink/45 uppercase">{children}</p>
  );
}

export default async function AdminOverviewPage() {
  const admin = await requireAdminPage();
  const { categories, products } = await getStoreData();
  const categoryMap = new Map(categories.map((c) => [c.id, c]));
  const priced = products.map((p) => ({ product: p, pricing: getProductPricing(p, categoryMap.get(p.categoryId)) }));

  const deals = priced.filter((x) => x.pricing.hasDiscount);
  const featured = priced.filter((x) => x.product.isPopular);
  const avgPrice = priced.length
    ? priced.reduce((sum, x) => sum + x.pricing.finalPrice, 0) / priced.length
    : 0;
  const recent = [...priced].reverse().slice(0, 5);

  const stats = [
    { label: "Products", value: products.length, icon: UtensilsCrossed, href: "/admin/products" },
    { label: "Categories", value: categories.length, icon: Layers, href: "/admin/categories" },
    { label: "Live deals", value: deals.length, icon: Tag, href: "/admin/products" },
    { label: "Average price", value: formatPrice(avgPrice), icon: Star, href: "/admin/products" },
  ];

  return (
    <div className="space-y-8">
      {/* Hero banner */}
      <section className="fade-up relative overflow-hidden rounded-[28px] bg-ink p-8 text-white sm:p-10">
        <div aria-hidden="true" className="absolute -top-24 -right-10 h-72 w-72 rounded-full bg-brand/30 blur-3xl" />
        <img
          src="/images/hero-burger.jpg"
          alt=""
          className="absolute top-0 right-0 hidden h-full w-[42%] object-cover opacity-70 [mask-image:linear-gradient(to_right,transparent,black_45%)] md:block"
        />
        <div className="relative max-w-xl">
          <p className="flex items-center gap-3 font-mono text-[11px] tracking-[0.22em] text-brand uppercase">
            <span aria-hidden="true" className="h-px w-6 bg-current" />
            Kitchen control
          </p>
          <h1 className="mt-4 text-4xl font-extrabold sm:text-5xl">
            Welcome back, <span className="text-brand">{admin.username}</span>.
          </h1>
          <p className="mt-3 text-zinc-400">
            Your menu has {products.length} dishes across {categories.length} categories
            {deals.length > 0 ? `, with ${deals.length} deals running right now` : ""}.
          </p>
          <div className="mt-7 flex flex-wrap gap-2">
            <Link
              href="/admin/products?new=1"
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-brand px-5 text-sm font-bold text-ink transition hover:-translate-y-0.5 hover:bg-brand-bright"
            >
              <Plus className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
              Add product
            </Link>
            <Link
              href="/admin/categories"
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/20 px-5 text-sm font-semibold text-white transition hover:border-white/50"
            >
              <FolderPlus className="h-4 w-4" aria-hidden="true" />
              Manage categories
            </Link>
          </div>
        </div>
      </section>

      {/* Stats */}
      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(({ label, value, icon: Icon, href }, i) => (
          <li key={label} className="fade-up" style={{ animationDelay: `${80 + i * 50}ms` }}>
            <Link
              href={href}
              className="group flex items-start justify-between rounded-3xl bg-white p-6 shadow-sm ring-1 ring-ink/5 transition hover:-translate-y-1 hover:shadow-xl hover:shadow-ink/10"
            >
              <div>
                <Eyebrow>{label}</Eyebrow>
                <p className="mt-3 font-display text-4xl font-extrabold tabular-nums">{value}</p>
              </div>
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-paper text-ink/60 transition group-hover:bg-brand group-hover:text-ink">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
            </Link>
          </li>
        ))}
      </ul>

      <div className="grid gap-6 xl:grid-cols-5">
        {/* Recently added */}
        <section className="fade-up rounded-3xl bg-white p-6 shadow-sm ring-1 ring-ink/5 [animation-delay:300ms] sm:p-8 xl:col-span-3">
          <div className="flex items-center justify-between">
            <div>
              <Eyebrow>Latest on the menu</Eyebrow>
              <h2 className="mt-1 text-2xl font-extrabold">Recently added</h2>
            </div>
            <Link href="/admin/products" className="inline-flex items-center gap-1 text-sm font-semibold text-ink/55 hover:text-ink">
              All products <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
          {recent.length === 0 ? (
            <p className="mt-6 text-sm text-ink/55">No products yet. Add your first dish!</p>
          ) : (
            <ul className="mt-6 divide-y divide-ink/8">
              {recent.map(({ product, pricing }) => (
                <li key={product.id}>
                  <Link
                    href={`/admin/products?edit=${encodeURIComponent(product.id)}`}
                    className="group -mx-3 flex items-center gap-4 rounded-2xl px-3 py-3 transition hover:bg-paper"
                  >
                    <img src={product.image} alt="" className="h-14 w-14 shrink-0 rounded-xl object-cover" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold">{product.name}</p>
                      <p className="font-mono text-[10px] tracking-[0.15em] text-ink/45 uppercase">
                        {categoryMap.get(product.categoryId)?.name ?? "Uncategorized"}
                        {product.isPopular ? " · ★ featured" : ""}
                      </p>
                    </div>
                    <p className="font-display text-lg font-extrabold tabular-nums">
                      {formatPrice(pricing.finalPrice)}
                    </p>
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-paper text-ink/50 transition group-hover:bg-ink group-hover:text-white">
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      <span className="sr-only">Edit {product.name}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Live deals */}
        <section className="fade-up rounded-3xl bg-ink p-6 text-white [animation-delay:350ms] sm:p-8 xl:col-span-2">
          <p className="font-mono text-[10px] tracking-[0.2em] text-zinc-500 uppercase">Running now</p>
          <h2 className="mt-1 text-2xl font-extrabold">
            Live deals <span className="text-brand">{deals.length}</span>
          </h2>
          {deals.length === 0 ? (
            <p className="mt-6 text-sm text-zinc-400">
              No deals running. Add one from Products or Categories.
            </p>
          ) : (
            <ul className="mt-6 space-y-2">
              {deals.slice(0, 6).map(({ product, pricing }) => (
                <li key={product.id} className="flex items-center gap-3 rounded-2xl bg-white/5 p-2 pr-4">
                  <img src={product.image} alt="" className="h-12 w-12 rounded-xl object-cover" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{product.name}</p>
                    <p className="text-xs text-zinc-500">
                      {pricing.discountSource === "category" ? "Category deal" : "Product deal"}
                    </p>
                  </div>
                  <span className="rounded-full bg-brand px-2.5 py-1 font-mono text-[11px] text-ink">
                    −{pricing.effectiveDiscountPercent}%
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* Featured */}
      <section className="fade-up rounded-3xl bg-white p-6 shadow-sm ring-1 ring-ink/5 [animation-delay:400ms] sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <Eyebrow>On the homepage</Eyebrow>
            <h2 className="mt-1 text-2xl font-extrabold">Featured dishes</h2>
          </div>
          <Link
            href="/"
            target="_blank"
            className="inline-flex items-center gap-1 text-sm font-semibold text-ink/55 hover:text-ink"
          >
            See homepage <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
        {featured.length === 0 ? (
          <p className="mt-6 text-sm text-ink/55">
            Nothing featured yet — tap the ★ on a product to show it on the homepage.
          </p>
        ) : (
          <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map(({ product, pricing }, i) => (
              <li key={product.id} className="group overflow-hidden rounded-2xl bg-paper">
                <div className="relative aspect-[4/3] overflow-hidden">
                  <img src={product.image} alt="" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                  {i === 0 ? (
                    <span className="absolute top-3 left-3 rounded-full bg-ink px-2.5 py-1 font-mono text-[10px] tracking-wider text-brand uppercase">
                      #1 seller
                    </span>
                  ) : null}
                </div>
                <div className="flex items-center justify-between gap-2 p-4">
                  <p className="truncate font-semibold">{product.name}</p>
                  <p className="font-display font-extrabold tabular-nums">{formatPrice(pricing.finalPrice)}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
