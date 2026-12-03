export type CategoryIconKey =
  | "burger"
  | "fries"
  | "pizza"
  | "chicken"
  | "drink"
  | "dessert"
  | "utensils";

export interface Category {
  id: string;
  slug: string;
  name: string;
  description: string;
  icon: CategoryIconKey;
  /** Percentage reduction applied to all products in this category (0-90) */
  discountPercent: number;
  order: number;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  /** Base price in USD before any reduction */
  price: number;
  image: string;
  categoryId: string;
  /** Percentage reduction applied specifically to this product (0-90) */
  discountPercent: number;
  isPopular: boolean;
}

export interface StoreData {
  categories: Category[];
  products: Product[];
}

export interface PriceBreakdown {
  basePrice: number;
  finalPrice: number;
  effectiveDiscountPercent: number;
  productDiscountPercent: number;
  categoryDiscountPercent: number;
  discountSource: "none" | "product" | "category";
  hasDiscount: boolean;
  savingsAmount: number;
}

export const PRESET_FOOD_IMAGES: { label: string; path: string }[] = [
  { label: "Classic Burger", path: "/images/classic-burger.jpg" },
  { label: "Cheese Burger", path: "/images/cheese-burger.jpg" },
  { label: "Chicken Burger", path: "/images/chicken-burger.jpg" },
  { label: "Double Smash Burger", path: "/images/hero-burger.jpg" },
  { label: "Loaded Fries", path: "/images/loaded-fries.jpg" },
  { label: "Pepperoni Pizza", path: "/images/pepperoni-pizza.jpg" },
  { label: "Crispy Wings", path: "/images/crispy-wings.jpg" },
  { label: "Iced Craft Cola", path: "/images/cola-splash.jpg" },
  { label: "Chocolate Lava Cake", path: "/images/lava-cake.jpg" },
];
