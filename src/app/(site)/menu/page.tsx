import type { Metadata } from "next";
import { Container } from "@/components/container";
import { MenuCatalog } from "@/components/menu-catalog";
import { Eyebrow } from "@/components/ui";
import { getStoreData } from "@/lib/store";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Menu | Griddle",
  description:
    "The full Griddle menu — smash burgers, loaded fries, stone-baked pizza, crispy chicken, drinks and desserts.",
};

export default async function MenuPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const [{ categories, products }, resolvedParams] = await Promise.all([
    getStoreData(),
    searchParams,
  ]);

  const initialCategorySlug =
    typeof resolvedParams.category === "string" ? resolvedParams.category : "all";

  return (
    <>
      <section className="border-b border-line">
        <Container className="hero-in pt-16 pb-14 sm:pt-24 sm:pb-20">
          <Eyebrow>The full menu</Eyebrow>
          <h1 className="mt-6 max-w-4xl text-5xl leading-[0.98] font-extrabold sm:text-7xl">
            Everything on the <span className="text-brand">griddle</span>.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-zinc-400">
            From a quick bite to a full feast — every dish, every price.
            Weekly deals are applied automatically.
          </p>
        </Container>
      </section>

      <MenuCatalog
        categories={categories}
        products={products}
        initialCategorySlug={initialCategorySlug}
      />
    </>
  );
}
