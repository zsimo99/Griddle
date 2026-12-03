"use client";

import { useState } from "react";
import { Check, Plus, Tag } from "lucide-react";
import { formatPrice, getProductPricing } from "@/lib/pricing";
import type { Category, Product } from "@/lib/types";
import { useCart } from "./cart-provider";

interface ProductCardProps {
  product: Product;
  category?: Category | null;
}

export function ProductCard({ product, category }: ProductCardProps) {
  const { addItem } = useCart();
  const [justAdded, setJustAdded] = useState(false);

  const pricing = getProductPricing(product, category);

  const handleAdd = () => {
    addItem({
      productId: product.id,
      name: product.name,
      image: product.image,
      basePrice: pricing.basePrice,
      unitPrice: pricing.finalPrice,
      discountPercent: pricing.effectiveDiscountPercent,
    });
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 900);
  };

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-3xl border border-zinc-800/80 bg-gradient-to-b from-[#17171b] to-[#121215] p-4 shadow-xl shadow-black/30 transition duration-300 hover:-translate-y-1 hover:border-orange-500/50 hover:shadow-orange-950/30 sm:p-5">
      {/* Discount Badge */}
      {pricing.hasDiscount ? (
        <div className="absolute top-6 left-6 z-10 flex items-center gap-1 rounded-full bg-orange-500 px-2.5 py-1 text-xs font-extrabold text-zinc-950 shadow-md">
          <Tag className="h-3 w-3" aria-hidden="true" />
          <span>-{pricing.effectiveDiscountPercent}%</span>
          {pricing.discountSource === "category" ? (
            <span className="sr-only">category reduction</span>
          ) : null}
        </div>
      ) : null}

      {/* Product Image */}
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-[#101013]">
        <img
          src={product.image}
          alt={product.name}
          width={420}
          height={315}
          loading="lazy"
          className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.06]"
        />
      </div>

      {/* Product Copy */}
      <div className="mt-5 flex flex-1 flex-col px-1">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-xl font-bold tracking-tight text-white">
            {product.name}
          </h3>
          {pricing.hasDiscount && pricing.discountSource === "category" ? (
            <span className="shrink-0 rounded-md border border-orange-500/30 bg-orange-500/10 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-orange-400">
              Cat. Deal
            </span>
          ) : null}
        </div>

        <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-zinc-400">
          {product.description}
        </p>

        {/* Price + Add Button */}
        <div className="mt-auto flex items-center justify-between gap-2 pt-5">
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-extrabold text-orange-500">
              {formatPrice(pricing.finalPrice)}
            </span>
            {pricing.hasDiscount ? (
              <span className="text-xs font-medium text-zinc-500 line-through">
                {formatPrice(pricing.basePrice)}
              </span>
            ) : null}
          </div>

          <button
            type="button"
            onClick={handleAdd}
            aria-label={`Add ${product.name} to order`}
            className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full font-bold shadow-lg shadow-orange-500/20 transition hover:scale-105 ${
              justAdded
                ? "bg-emerald-500 text-zinc-950"
                : "bg-orange-500 text-zinc-950 hover:bg-orange-400"
            }`}
          >
            {justAdded ? (
              <Check className="h-4 w-4 stroke-[2.75]" aria-hidden="true" />
            ) : (
              <Plus className="h-5 w-5 stroke-[2.75]" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
