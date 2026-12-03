import type { Category, PriceBreakdown, Product } from "./types";

export function clampDiscount(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(90, Math.max(0, Math.round(value)));
}

export function roundCurrency(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function formatPrice(value: number): string {
  return `$${value.toFixed(2)}`;
}

/**
 * Computes the effective price and reduction details for a product,
 * factoring in both its individual reduction and its parent category reduction.
 * When both exist, the larger reduction wins so customers always receive the best active offer.
 */
export function getProductPricing(
  product: Product,
  category?: Category | null
): PriceBreakdown {
  const basePrice = roundCurrency(Math.max(0, product.price));
  const productDiscountPercent = clampDiscount(product.discountPercent);
  const categoryDiscountPercent = clampDiscount(category?.discountPercent ?? 0);

  let effectiveDiscountPercent = 0;
  let discountSource: PriceBreakdown["discountSource"] = "none";

  if (productDiscountPercent > 0 || categoryDiscountPercent > 0) {
    if (productDiscountPercent >= categoryDiscountPercent) {
      effectiveDiscountPercent = productDiscountPercent;
      discountSource = "product";
    } else {
      effectiveDiscountPercent = categoryDiscountPercent;
      discountSource = "category";
    }
  }

  const finalPrice =
    effectiveDiscountPercent > 0
      ? roundCurrency(basePrice * (1 - effectiveDiscountPercent / 100))
      : basePrice;

  const savingsAmount = roundCurrency(Math.max(0, basePrice - finalPrice));

  return {
    basePrice,
    finalPrice,
    effectiveDiscountPercent,
    productDiscountPercent,
    categoryDiscountPercent,
    discountSource,
    hasDiscount: effectiveDiscountPercent > 0,
    savingsAmount,
  };
}

