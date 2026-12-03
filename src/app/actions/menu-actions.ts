"use server";

import { revalidatePath } from "next/cache";
import {
  addCategory,
  addProduct,
  deleteCategory,
  deleteProduct,
  resetStoreToSeed,
  updateCategory,
  updateProduct,
} from "@/lib/store";
import { requireAdmin } from "@/lib/auth";
import type { CategoryIconKey } from "@/lib/types";

export interface ActionResult {
  ok: boolean;
  message: string;
}

function revalidateAll() {
  revalidatePath("/", "layout");
}

export async function createCategoryAction(input: {
  name: string;
  description: string;
  icon: CategoryIconKey;
  discountPercent: number;
}): Promise<ActionResult> {
  try {
    await requireAdmin();
    const created = await addCategory(input);
    revalidateAll();
    return {
      ok: true,
      message: `Category "${created.name}" created.`,
    };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : "Failed to create category.",
    };
  }
}

export async function setCategoryDiscountAction(
  categoryId: string,
  discountPercent: number
): Promise<ActionResult> {
  try {
    await requireAdmin();
    const updated = await updateCategory(categoryId, { discountPercent });
    revalidateAll();
    return {
      ok: true,
      message:
        updated.discountPercent > 0
          ? `Applied -${updated.discountPercent}% reduction to "${updated.name}".`
          : `Cleared reduction on "${updated.name}".`,
    };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : "Failed to update reduction.",
    };
  }
}

export async function updateCategoryDetailsAction(
  categoryId: string,
  input: {
    name: string;
    description: string;
    icon: CategoryIconKey;
    discountPercent: number;
  }
): Promise<ActionResult> {
  try {
    await requireAdmin();
    const updated = await updateCategory(categoryId, input);
    revalidateAll();
    return {
      ok: true,
      message: `Updated category "${updated.name}".`,
    };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : "Failed to update category.",
    };
  }
}

export async function removeCategoryAction(
  categoryId: string
): Promise<ActionResult> {
  try {
    await requireAdmin();
    const { deletedProductsCount } = await deleteCategory(categoryId);
    revalidateAll();
    return {
      ok: true,
      message:
        deletedProductsCount > 0
          ? `Category removed along with ${deletedProductsCount} item(s).`
          : "Category removed.",
    };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : "Failed to remove category.",
    };
  }
}

export async function createProductAction(input: {
  name: string;
  description: string;
  price: number;
  image: string;
  categoryId: string;
  discountPercent: number;
  isPopular: boolean;
}): Promise<ActionResult> {
  try {
    await requireAdmin();
    const created = await addProduct(input);
    revalidateAll();
    return {
      ok: true,
      message: `"${created.name}" added to the menu.`,
    };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : "Failed to create product.",
    };
  }
}

export async function updateProductDetailsAction(
  productId: string,
  input: {
    name: string;
    description: string;
    price: number;
    image: string;
    categoryId: string;
    discountPercent: number;
    isPopular: boolean;
  }
): Promise<ActionResult> {
  try {
    await requireAdmin();
    const updated = await updateProduct(productId, input);
    revalidateAll();
    return {
      ok: true,
      message: `Updated "${updated.name}".`,
    };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : "Failed to update product.",
    };
  }
}

export async function setProductDiscountAction(
  productId: string,
  discountPercent: number
): Promise<ActionResult> {
  try {
    await requireAdmin();
    const updated = await updateProduct(productId, { discountPercent });
    revalidateAll();
    return {
      ok: true,
      message:
        updated.discountPercent > 0
          ? `Applied -${updated.discountPercent}% reduction to "${updated.name}".`
          : `Cleared reduction on "${updated.name}".`,
    };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : "Failed to update reduction.",
    };
  }
}

export async function toggleProductPopularAction(
  productId: string,
  isPopular: boolean
): Promise<ActionResult> {
  try {
    await requireAdmin();
    const updated = await updateProduct(productId, { isPopular });
    revalidateAll();
    return {
      ok: true,
      message: updated.isPopular
        ? `"${updated.name}" featured in Popular Items.`
        : `"${updated.name}" removed from Popular Items.`,
    };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : "Failed to update product.",
    };
  }
}

export async function removeProductAction(
  productId: string
): Promise<ActionResult> {
  try {
    await requireAdmin();
    await deleteProduct(productId);
    revalidateAll();
    return {
      ok: true,
      message: "Product removed from the menu.",
    };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : "Failed to remove product.",
    };
  }
}

export async function resetDemoDataAction(): Promise<ActionResult> {
  try {
    await requireAdmin();
    await resetStoreToSeed();
    revalidateAll();
    return {
      ok: true,
      message: "Demo menu and categories restored to defaults.",
    };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : "Failed to reset demo data.",
    };
  }
}

