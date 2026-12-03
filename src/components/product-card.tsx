import { formatPrice, getProductPricing } from "@/lib/pricing";
import type { Category, Product } from "@/lib/types";

interface ProductCardProps {
  product: Product;
  category?: Category | null;
}

export function ProductCard({ product, category }: ProductCardProps) {
  const pricing = getProductPricing(product, category);

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-ink-2 transition duration-500 ease-out hover:-translate-y-1.5 hover:border-brand/50 hover:shadow-2xl hover:shadow-brand/10">
      <div className="relative aspect-[5/4] overflow-hidden bg-ink-3">
        <img
          src={product.image}
          alt={product.name}
          width={500}
          height={400}
          loading="lazy"
          className="h-full w-full object-cover transition duration-700 ease-out group-hover:scale-110"
        />
        {pricing.hasDiscount ? (
          <span className="absolute top-4 left-4 rounded-full bg-brand px-3 py-1 font-mono text-[11px] font-medium text-ink">
            −{pricing.effectiveDiscountPercent}%
            {pricing.discountSource === "category" ? (
              <span className="sr-only"> category reduction</span>
            ) : null}
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col p-6">
        {category ? (
          <p className="font-mono text-[10px] tracking-[0.2em] text-zinc-500 uppercase">
            {category.name}
          </p>
        ) : null}
        <h3 className="mt-2 text-xl font-bold text-white">{product.name}</h3>
        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-zinc-400">
          {product.description}
        </p>

        <div className="mt-auto flex items-baseline gap-2 border-t border-line pt-5">
          <span className="font-display text-2xl font-extrabold text-brand">
            {formatPrice(pricing.finalPrice)}
          </span>
          {pricing.hasDiscount ? (
            <span className="text-sm text-zinc-500 line-through">
              {formatPrice(pricing.basePrice)}
            </span>
          ) : null}
        </div>
      </div>
    </article>
  );
}
