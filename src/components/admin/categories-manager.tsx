"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowUpRight, Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import {
  createCategoryAction,
  removeCategoryAction,
  setCategoryDiscountAction,
  updateCategoryDetailsAction,
} from "@/app/actions/menu-actions";
import type { Category, CategoryIconKey, Product } from "@/lib/types";
import { CategoryIcon } from "@/components/icons";
import { DiscountPicker, Field, PageHeader, QUICK_DISCOUNTS, inputClass } from "./admin-ui";
import { ConfirmDialog } from "./confirm-dialog";
import { Drawer } from "./drawer";
import { useToast } from "./toast";

const ICONS: { key: CategoryIconKey; label: string }[] = [
  { key: "burger", label: "Burger" },
  { key: "fries", label: "Fries" },
  { key: "pizza", label: "Pizza" },
  { key: "chicken", label: "Chicken" },
  { key: "drink", label: "Drink" },
  { key: "dessert", label: "Dessert" },
  { key: "utensils", label: "Other" },
];

function CategoryEditor({
  category,
  onClose,
  onSaved,
}: {
  category: Category | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const toast = useToast();
  const [pending, startTransition] = useTransition();
  const [name, setName] = useState(category?.name ?? "");
  const [description, setDescription] = useState(category?.description ?? "");
  const [icon, setIcon] = useState<CategoryIconKey>(category?.icon ?? "burger");
  const [discount, setDiscount] = useState(category?.discountPercent ?? 0);
  const [error, setError] = useState<string | null>(null);

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError("Give the category a name.");
      return;
    }
    startTransition(async () => {
      const payload = { name, description, icon, discountPercent: discount };
      const res = category
        ? await updateCategoryDetailsAction(category.id, payload)
        : await createCategoryAction(payload);
      toast(res);
      if (res.ok) onSaved();
    });
  };

  return (
    <Drawer
      open
      onClose={onClose}
      title={category ? "Edit category" : "New category"}
      subtitle={category ? `Editing “${category.name}”` : "Group dishes together on the menu."}
      footer={
        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="min-h-11 rounded-full px-5 text-sm font-semibold text-ink/70 transition hover:bg-ink/5"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="category-form"
            disabled={pending}
            className="inline-flex min-h-11 items-center gap-2 rounded-full bg-brand px-6 text-sm font-bold text-ink shadow-lg shadow-brand/25 transition hover:bg-brand-bright disabled:opacity-60"
          >
            {pending ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
            {category ? "Save changes" : "Create category"}
          </button>
        </div>
      }
    >
      <form id="category-form" onSubmit={save} className="space-y-6" noValidate>
        {/* Live preview */}
        <div className="flex items-center gap-4 rounded-3xl bg-ink p-5 text-white">
          <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-brand/15 text-brand">
            <CategoryIcon icon={icon} className="h-9 w-9" />
          </span>
          <div className="min-w-0">
            <p className="font-mono text-[10px] tracking-[0.2em] text-zinc-500 uppercase">Preview</p>
            <p className="truncate font-display text-2xl font-extrabold">{name || "Category name"}</p>
            {discount > 0 ? (
              <p className="mt-0.5 font-mono text-xs text-brand">−{discount}% on everything</p>
            ) : null}
          </div>
        </div>

        <Field label="Name" htmlFor="c-name">
          <input
            id="c-name"
            value={name}
            maxLength={40}
            onChange={(e) => {
              setName(e.target.value);
              setError(null);
            }}
            placeholder="e.g. Wraps"
            aria-invalid={Boolean(error)}
            className={`${inputClass} min-h-12`}
          />
          {error ? <p className="mt-1.5 text-sm text-red-600">{error}</p> : null}
        </Field>

        <Field label="Description" htmlFor="c-desc" hint={`${description.length}/140`}>
          <textarea
            id="c-desc"
            value={description}
            maxLength={140}
            rows={3}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="A short line shown on the menu."
            className={`${inputClass} resize-none py-3`}
          />
        </Field>

        <fieldset>
          <legend className="mb-2 text-sm font-semibold">Icon</legend>
          <div className="grid grid-cols-4 gap-2 sm:grid-cols-7">
            {ICONS.map((opt) => (
              <button
                key={opt.key}
                type="button"
                onClick={() => setIcon(opt.key)}
                aria-pressed={icon === opt.key}
                className={`flex flex-col items-center gap-1.5 rounded-2xl border p-3 text-[11px] font-medium transition ${
                  icon === opt.key
                    ? "border-brand bg-brand/10 text-brand-deep"
                    : "border-ink/10 bg-white text-ink/60 hover:border-ink/25"
                }`}
              >
                <CategoryIcon icon={opt.key} className="h-7 w-7" />
                {opt.label}
              </button>
            ))}
          </div>
        </fieldset>

        <DiscountPicker label="Category-wide discount" value={discount} onChange={setDiscount} />
      </form>
    </Drawer>
  );
}

export function CategoriesManager({
  categories,
  products,
}: {
  categories: Category[];
  products: Product[];
}) {
  const router = useRouter();
  const toast = useToast();
  const [pending, startTransition] = useTransition();
  const [editor, setEditor] = useState<{ category: Category | null; key: number } | null>(null);
  const [toDelete, setToDelete] = useState<Category | null>(null);

  const run = (fn: () => Promise<{ ok: boolean; message: string }>, after?: () => void) =>
    startTransition(async () => {
      const res = await fn();
      toast(res);
      if (res.ok) {
        after?.();
        router.refresh();
      }
    });

  const countFor = (id: string) => products.filter((p) => p.categoryId === id).length;
  const coverFor = (id: string) => {
    const items = products.filter((p) => p.categoryId === id);
    return (items.find((p) => p.isPopular) ?? items[0])?.image;
  };

  return (
    <>
      <PageHeader
        eyebrow="Menu structure"
        title={
          <>
            Categories <span className="text-ink/25">{categories.length}</span>
          </>
        }
        description="Organise the menu and run category-wide deals in one tap."
        actions={
          <button
            type="button"
            onClick={() => setEditor({ category: null, key: Date.now() })}
            className="inline-flex min-h-12 items-center gap-2 rounded-full bg-brand px-6 text-sm font-bold text-ink shadow-lg shadow-brand/25 transition hover:-translate-y-0.5 hover:bg-brand-bright"
          >
            <Plus className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
            New category
          </button>
        }
      />

      <ul className="mt-8 grid gap-5 md:grid-cols-2 2xl:grid-cols-3">
        {categories.map((category, i) => {
          const count = countFor(category.id);
          const cover = coverFor(category.id);
          return (
            <li
              key={category.id}
              className="fade-up overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-ink/5 transition hover:shadow-xl hover:shadow-ink/10"
              style={{ animationDelay: `${i * 50}ms` }}
            >
              <div className="relative h-28 overflow-hidden bg-ink">
                {cover ? <img src={cover} alt="" loading="lazy" className="h-full w-full object-cover opacity-60" /> : null}
                <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/70 to-transparent" />
                <div className="absolute inset-0 flex items-center gap-4 px-5">
                  <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand text-ink shadow-lg">
                    <CategoryIcon icon={category.icon} className="h-8 w-8" />
                  </span>
                  <div className="min-w-0 text-white">
                    <h3 className="truncate text-2xl font-extrabold">{category.name}</h3>
                    <p className="font-mono text-[11px] tracking-[0.15em] text-zinc-400 uppercase">
                      {count} {count === 1 ? "product" : "products"}
                    </p>
                  </div>
                </div>
                {category.discountPercent > 0 ? (
                  <span className="absolute top-3 right-3 rounded-full bg-brand px-2.5 py-1 font-mono text-[11px] text-ink">
                    −{category.discountPercent}%
                  </span>
                ) : null}
              </div>

              <div className="p-5">
                <p className="line-clamp-2 min-h-10 text-sm text-ink/55">
                  {category.description || "No description yet."}
                </p>

                <p className="mt-5 font-mono text-[10px] tracking-[0.2em] text-ink/45 uppercase">
                  Category deal
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {QUICK_DISCOUNTS.map((d) => (
                    <button
                      key={d}
                      type="button"
                      disabled={pending}
                      aria-pressed={category.discountPercent === d}
                      onClick={() => run(() => setCategoryDiscountAction(category.id, d))}
                      className={`min-h-9 flex-1 rounded-xl font-mono text-xs transition disabled:opacity-60 ${
                        category.discountPercent === d
                          ? d === 0
                            ? "bg-ink text-white"
                            : "bg-brand text-ink"
                          : "bg-paper text-ink/65 hover:bg-paper-2"
                      }`}
                    >
                      {d === 0 ? "Off" : `${d}%`}
                    </button>
                  ))}
                </div>

                <div className="mt-5 flex items-center justify-between gap-2 border-t border-ink/8 pt-4">
                  <Link
                    href={`/menu?category=${encodeURIComponent(category.slug)}`}
                    target="_blank"
                    className="inline-flex items-center gap-1 text-sm font-medium text-ink/55 transition hover:text-ink"
                  >
                    View on site
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => setToDelete(category)}
                      aria-label={`Delete ${category.name}`}
                      className="flex h-10 w-10 items-center justify-center rounded-full bg-paper text-ink/60 transition hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditor({ category, key: Date.now() })}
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

        <li className="fade-up" style={{ animationDelay: `${categories.length * 50}ms` }}>
          <button
            type="button"
            onClick={() => setEditor({ category: null, key: Date.now() })}
            className="flex h-full min-h-72 w-full flex-col items-center justify-center gap-3 rounded-3xl border-2 border-dashed border-ink/15 text-ink/50 transition hover:border-brand hover:bg-brand/5 hover:text-brand-deep"
          >
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white shadow-sm">
              <Plus className="h-6 w-6" aria-hidden="true" />
            </span>
            <span className="font-semibold">Add a category</span>
          </button>
        </li>
      </ul>

      {editor ? (
        <CategoryEditor
          key={editor.key}
          category={editor.category}
          onClose={() => setEditor(null)}
          onSaved={() => {
            setEditor(null);
            router.refresh();
          }}
        />
      ) : null}

      <ConfirmDialog
        open={toDelete !== null}
        title={`Delete “${toDelete?.name ?? ""}”?`}
        message={
          toDelete && countFor(toDelete.id) > 0 ? (
            <>
              This also deletes its <strong className="text-ink">{countFor(toDelete.id)} product(s)</strong>.
              This can’t be undone.
            </>
          ) : (
            "This can’t be undone."
          )
        }
        pending={pending}
        onCancel={() => setToDelete(null)}
        onConfirm={() =>
          toDelete && run(() => removeCategoryAction(toDelete.id), () => setToDelete(null))
        }
      />
    </>
  );
}
