"use client";

import { useState, useTransition } from "react";
import { Loader2 } from "lucide-react";
import {
  createProductAction,
  updateProductDetailsAction,
} from "@/app/actions/menu-actions";
import { formatPrice, getProductPricing } from "@/lib/pricing";
import type { Category, Product } from "@/lib/types";
import { DiscountPicker, Field, Switch, inputClass } from "./admin-ui";
import { Drawer } from "./drawer";
import { ImageUploader } from "./image-uploader";
import { useToast } from "./toast";

type Draft = {
  name: string;
  description: string;
  price: string;
  image: string;
  categoryId: string;
  discountPercent: number;
  isPopular: boolean;
};

function toDraft(product: Product | null, categories: Category[], defaultCategoryId?: string): Draft {
  return product
    ? {
        name: product.name,
        description: product.description,
        price: product.price.toFixed(2),
        image: product.image,
        categoryId: product.categoryId,
        discountPercent: product.discountPercent,
        isPopular: product.isPopular,
      }
    : {
        name: "",
        description: "",
        price: "",
        image: "",
        categoryId: defaultCategoryId ?? categories[0]?.id ?? "",
        discountPercent: 0,
        isPopular: false,
      };
}

export function ProductEditor({
  open,
  product,
  categories,
  defaultCategoryId,
  onClose,
  onSaved,
}: {
  open: boolean;
  product: Product | null;
  categories: Category[];
  defaultCategoryId?: string;
  onClose: () => void;
  onSaved: () => void;
}) {
  const toast = useToast();
  const [pending, startTransition] = useTransition();
  const [draft, setDraft] = useState<Draft>(() => toDraft(product, categories, defaultCategoryId));
  const [errors, setErrors] = useState<Partial<Record<keyof Draft, string>>>({});

  const set = <K extends keyof Draft>(key: K, value: Draft[K]) => {
    setDraft((d) => ({ ...d, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const category = categories.find((c) => c.id === draft.categoryId);
  const priceNumber = Number.parseFloat(draft.price);
  const pricing =
    Number.isFinite(priceNumber) && priceNumber > 0
      ? getProductPricing(
          {
            id: "draft",
            name: draft.name,
            description: draft.description,
            price: priceNumber,
            image: draft.image,
            categoryId: draft.categoryId,
            discountPercent: draft.discountPercent,
            isPopular: draft.isPopular,
          },
          category
        )
      : null;

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: typeof errors = {};
    if (!draft.name.trim()) nextErrors.name = "Give the dish a name.";
    if (!pricing) nextErrors.price = "Enter a price above 0.";
    if (!draft.categoryId) nextErrors.categoryId = "Pick a category.";
    if (!draft.image) nextErrors.image = "Add a photo — it sells the dish!";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    startTransition(async () => {
      const payload = { ...draft, price: priceNumber };
      const res = product
        ? await updateProductDetailsAction(product.id, payload)
        : await createProductAction(payload);
      toast(res);
      if (res.ok) onSaved();
    });
  };

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={product ? "Edit product" : "New product"}
      subtitle={product ? `Editing “${product.name}”` : "Add a new dish to the menu."}
      footer={
        <div className="flex items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="font-mono text-[10px] tracking-[0.2em] text-ink/45 uppercase">Customer pays</p>
            <p className="font-display text-2xl font-extrabold">
              {pricing ? formatPrice(pricing.finalPrice) : "—"}
              {pricing?.hasDiscount ? (
                <span className="ml-2 text-sm font-medium text-ink/40 line-through">
                  {formatPrice(pricing.basePrice)}
                </span>
              ) : null}
            </p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="min-h-11 rounded-full px-5 text-sm font-semibold text-ink/70 transition hover:bg-ink/5"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="product-form"
              disabled={pending}
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-brand px-6 text-sm font-bold text-ink shadow-lg shadow-brand/25 transition hover:bg-brand-bright disabled:opacity-60"
            >
              {pending ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
              {product ? "Save changes" : "Add to menu"}
            </button>
          </div>
        </div>
      }
    >
      <form id="product-form" onSubmit={save} className="space-y-6" noValidate>
        <div>
          <ImageUploader
            value={draft.image}
            onChange={(url) => set("image", url)}
            onError={(message) => toast({ ok: false, message })}
          />
          {errors.image ? <p className="mt-2 text-sm text-red-600">{errors.image}</p> : null}
        </div>

        <Field label="Name" htmlFor="p-name" hint={`${draft.name.length}/60`}>
          <input
            id="p-name"
            value={draft.name}
            maxLength={60}
            onChange={(e) => set("name", e.target.value)}
            placeholder="e.g. Double Smash Burger"
            aria-invalid={Boolean(errors.name)}
            className={`${inputClass} min-h-12`}
          />
          {errors.name ? <p className="mt-1.5 text-sm text-red-600">{errors.name}</p> : null}
        </Field>

        <Field label="Description" htmlFor="p-desc" hint={`${draft.description.length}/160`}>
          <textarea
            id="p-desc"
            value={draft.description}
            maxLength={160}
            rows={3}
            onChange={(e) => set("description", e.target.value)}
            placeholder="What makes it delicious?"
            className={`${inputClass} resize-none py-3`}
          />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Price" htmlFor="p-price">
            <div className="relative">
              <span className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-ink/40">$</span>
              <input
                id="p-price"
                type="number"
                inputMode="decimal"
                min="0.01"
                step="0.01"
                value={draft.price}
                onChange={(e) => set("price", e.target.value)}
                placeholder="8.99"
                aria-invalid={Boolean(errors.price)}
                className={`${inputClass} min-h-12 pl-8 tabular-nums`}
              />
            </div>
            {errors.price ? <p className="mt-1.5 text-sm text-red-600">{errors.price}</p> : null}
          </Field>

          <Field label="Category" htmlFor="p-cat">
            <select
              id="p-cat"
              value={draft.categoryId}
              onChange={(e) => set("categoryId", e.target.value)}
              className={`${inputClass} min-h-12`}
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                  {c.discountPercent > 0 ? ` (−${c.discountPercent}% category deal)` : ""}
                </option>
              ))}
            </select>
          </Field>
        </div>

        <DiscountPicker
          label="Product discount"
          value={draft.discountPercent}
          onChange={(v) => set("discountPercent", v)}
        />
        {category && category.discountPercent > 0 ? (
          <p className="-mt-3 text-xs text-ink/50">
            {category.name} already has a −{category.discountPercent}% deal. Customers get whichever
            discount is bigger.
          </p>
        ) : null}

        <Switch
          checked={draft.isPopular}
          onChange={(v) => set("isPopular", v)}
          label="Feature on the homepage"
          description="Shows in “Fan favourites”. The first one is the #1 seller."
        />
      </form>
    </Drawer>
  );
}
