import Link from "next/link";
import { ArrowUpRight, Clock, MapPin, Phone } from "lucide-react";
import { Container } from "@/components/container";
import { ProductCard } from "@/components/product-card";
import { StoryButton } from "@/components/story-button";
import { CountUp } from "@/components/count-up";
import { ButtonLink, Eyebrow, SectionStrip } from "@/components/ui";
import { formatPrice, getProductPricing } from "@/lib/pricing";
import { getStoreData } from "@/lib/store";

export const dynamic = "force-dynamic";

const TICKER = [
  "Smashed to order",
  "Hand-cut fries",
  "Stone-baked pizza",
  "House-made sauces",
  "Never frozen beef",
  "Open 7 days",
];

const REASONS = [
  {
    title: "Seared, never steamed",
    text: "Fresh Angus beef smashed onto a 450°F cast-iron griddle for that deep, crispy crust.",
  },
  {
    title: "Made in-house, daily",
    text: "Sauces, relish, hot honey and hand-cut fries — prepped from scratch every morning.",
  },
  {
    title: "Cooked to order",
    text: "Nothing sits under a heat lamp. Your food hits the griddle when you order it.",
  },
  {
    title: "Fair prices, every day",
    text: "Great food shouldn't be a luxury — plus live deals straight from our kitchen board.",
  },
];

export default async function HomePage() {
  const { categories, products } = await getStoreData();
  const categoryMap = new Map(categories.map((c) => [c.id, c]));

  const popular = products.filter((p) => p.isPopular);
  const featured = (popular.length > 0 ? popular : products).slice(0, 4);
  const bestSeller = featured[0];
  const bestSellerPricing = bestSeller
    ? getProductPricing(bestSeller, categoryMap.get(bestSeller.categoryId))
    : null;

  const categoryCards = categories
    .map((category) => {
      const items = products.filter((p) => p.categoryId === category.id);
      const cover = items.find((p) => p.isPopular) ?? items[0];
      const prices = items.map(
        (p) => getProductPricing(p, category).finalPrice
      );
      return {
        category,
        count: items.length,
        image: cover?.image,
        from: prices.length ? Math.min(...prices) : null,
      };
    })
    .filter((c) => c.count > 0);

  return (
    <>
      {/* ───────────────── HERO ───────────────── */}
      <section className="relative isolate flex min-h-[calc(100svh-5rem)] items-end overflow-hidden">
        <img
          src="/images/hero-burger.jpg"
          alt=""
          width={1600}
          height={1600}
          fetchPriority="high"
          className="ken-burns absolute inset-0 -z-20 h-full w-full object-cover object-[70%_center] lg:left-auto lg:w-[62%] lg:object-center"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-gradient-to-r from-ink via-ink/80 to-ink/10 lg:from-40% lg:via-ink/60 lg:via-55% lg:to-transparent"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-gradient-to-t from-ink via-transparent to-ink/40"
        />

        <Container className="hero-in pt-24 pb-16 sm:pb-20 lg:pb-24">
          <Eyebrow>Smashed · Seared · Served hot</Eyebrow>
          <h1 className="mt-6 max-w-4xl text-5xl leading-[0.98] font-extrabold sm:text-7xl lg:text-[6.5rem]">
            <span className="hero-line">Good food.</span>
            <span className="hero-line text-brand">Great mood.</span>
          </h1>
          <p className="mt-7 max-w-xl text-lg leading-relaxed text-zinc-300 sm:text-xl">
            Smash burgers, loaded fries, stone-baked pizza and more — seared
            fresh on the griddle, every single day.
          </p>
          <div className="mt-10 flex flex-wrap items-center gap-4">
            <ButtonLink href="/menu">View the menu</ButtonLink>
            <StoryButton />
          </div>
        </Container>

        <div aria-hidden="true" className="absolute right-8 bottom-10 hidden flex-col items-center gap-3 lg:flex">
          <span className="font-mono text-[10px] tracking-[0.3em] text-zinc-500 uppercase [writing-mode:vertical-rl]">
            Scroll
          </span>
          <span className="relative h-14 w-px overflow-hidden bg-white/15">
            <span className="scroll-cue absolute inset-0 bg-brand" />
          </span>
        </div>
      </section>

      {/* ───────────────── TICKER ───────────────── */}
      <div className="marquee-wrap overflow-hidden border-y border-line bg-brand py-4 text-ink" aria-hidden="true">
        <div className="marquee">
          {[0, 1].map((copy) => (
            <div key={copy} className="flex shrink-0 items-center">
              {TICKER.map((word) => (
                <span key={word} className="flex items-center font-display text-2xl font-extrabold whitespace-nowrap sm:text-3xl">
                  <span className="px-6">{word}</span>
                  <span className="text-ink/40">✺</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* ───────────────── THE BRAND ───────────────── */}
      <section id="about" className="scroll-mt-20 py-24 sm:py-32">
        <Container>
          <div className="grid items-center gap-14 lg:grid-cols-2 lg:gap-20">
            <div className="reveal">
              <Eyebrow>The brand</Eyebrow>
              <h2 className="mt-6 text-4xl leading-[1.05] font-extrabold sm:text-6xl">
                A neighborhood griddle
                <br />
                <span className="text-brand">gone legendary</span>.
              </h2>
              <p className="mt-7 max-w-lg text-lg leading-relaxed text-zinc-400">
                Griddle started as a single cast-iron flat-top and a line out
                the door. Today it&apos;s still the same idea: real ingredients,
                a hot griddle, and flavour you can&apos;t fake.
              </p>
              <p className="mt-4 max-w-lg text-lg leading-relaxed text-zinc-400">
                A focused menu, done properly — and a kitchen that cares about
                every plate.
              </p>

              <dl className="mt-12 grid max-w-md grid-cols-3 gap-6">
                {[
                  { value: <CountUp value={2014} duration={1800} />, label: "Since" },
                  { value: <CountUp value={products.length} suffix="+" />, label: "Dishes" },
                  { value: <CountUp value={4.9} decimals={1} />, label: "Rating" },
                ].map((s) => (
                  <div key={s.label}>
                    <dd className="font-display text-3xl font-extrabold text-brand sm:text-4xl">
                      {s.value}
                    </dd>
                    <dt className="mt-1 font-mono text-[10px] tracking-[0.2em] text-zinc-500 uppercase">
                      {s.label}
                    </dt>
                  </div>
                ))}
              </dl>
            </div>

            <div className="relative">
              <div className="reveal-clip overflow-hidden rounded-3xl">
                <img
                  src="/images/cheese-burger.jpg"
                  alt="A Griddle cheeseburger with melted cheddar"
                  width={900}
                  height={1000}
                  loading="lazy"
                  className="aspect-[4/5] w-full object-cover sm:aspect-[5/5]"
                />
              </div>
              <div className="float-y absolute -bottom-6 -left-4 hidden rounded-2xl bg-brand px-6 py-5 text-ink shadow-2xl sm:block">
                <p className="font-display text-4xl leading-none font-extrabold">450°F</p>
                <p className="mt-1 font-mono text-[10px] tracking-[0.2em] uppercase">
                  Cast-iron sear
                </p>
              </div>
            </div>
          </div>

          <SectionStrip left="Griddle · Est. 2014" right="The brand" />
        </Container>
      </section>

      {/* ───────────────── WHY GRIDDLE (light) ───────────────── */}
      <section className="bg-paper py-24 text-ink sm:py-32">
        <Container>
          <div className="reveal max-w-3xl">
            <Eyebrow>Why Griddle</Eyebrow>
            <h2 className="mt-6 text-4xl leading-[1.05] font-extrabold sm:text-6xl">
              Burgers done <span className="text-brand-deep">properly</span>.
            </h2>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink/65">
              No shortcuts, no heat lamps — just quality beef, a screaming-hot
              griddle and sides worth fighting over.
            </p>
          </div>

          <ol className="reveal-stagger mt-14 grid overflow-hidden rounded-3xl border border-ink/12 bg-white/50 sm:grid-cols-2">
            {REASONS.map((r, i) => (
              <li
                key={r.title}
                className="border-ink/12 p-8 sm:p-10 [&:not(:last-child)]:border-b sm:[&:nth-child(odd)]:border-r sm:[&:nth-child(3)]:border-b-0"
              >
                <span className="font-mono text-xs font-medium text-brand-deep">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="mt-5 text-2xl font-bold">{r.title}</h3>
                <p className="mt-3 max-w-sm leading-relaxed text-ink/65">{r.text}</p>
              </li>
            ))}
          </ol>

          <SectionStrip left="Griddle · Real food, cooked fresh" right="Why Griddle" tone="light" />
        </Container>
      </section>

      {/* ───────────────── THE MENU (categories) ───────────────── */}
      <section className="py-24 sm:py-32">
        <Container>
          <div className="reveal flex flex-wrap items-end justify-between gap-8">
            <div className="max-w-3xl">
              <Eyebrow>The menu</Eyebrow>
              <h2 className="mt-6 text-4xl leading-[1.05] font-extrabold sm:text-6xl">
                Burgers, fries & more —
                <br />
                <span className="text-brand">done hot</span>.
              </h2>
              <p className="mt-6 text-lg text-zinc-400">
                Pick a category and dig in. Everything made to order.
              </p>
            </div>
            <ButtonLink href="/menu" variant="ghost">
              Full menu
            </ButtonLink>
          </div>

          <ul className="reveal-stagger mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {categoryCards.map(({ category, count, image, from }) => (
              <li key={category.id}>
                <Link
                  href={`/menu?category=${encodeURIComponent(category.slug)}`}
                  className="group relative block aspect-[4/5] overflow-hidden rounded-3xl bg-ink-2 sm:aspect-[4/4.6]"
                >
                  {image ? (
                    <img
                      src={image}
                      alt=""
                      width={600}
                      height={700}
                      loading="lazy"
                      className="absolute inset-0 h-full w-full object-cover transition duration-700 ease-out group-hover:scale-110"
                    />
                  ) : null}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />

                  {category.discountPercent > 0 ? (
                    <span className="absolute top-5 left-5 rounded-full bg-brand px-3 py-1 font-mono text-[11px] font-medium text-ink">
                      −{category.discountPercent}% this week
                    </span>
                  ) : null}
                  <span className="absolute top-5 right-5 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur transition duration-300 group-hover:rotate-45 group-hover:bg-brand group-hover:text-ink">
                    <ArrowUpRight className="h-5 w-5" aria-hidden="true" />
                  </span>

                  <div className="absolute inset-x-0 bottom-0 p-6 transition duration-500 group-hover:-translate-y-2 sm:p-7">
                    <p className="font-mono text-[10px] tracking-[0.2em] text-white/60 uppercase">
                      {count} {count === 1 ? "item" : "items"}
                      {from !== null ? ` · from ${formatPrice(from)}` : ""}
                    </p>
                    <h3 className="mt-2 text-3xl font-extrabold text-white">{category.name}</h3>
                    <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-zinc-300">
                      {category.description}
                    </p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>

          <SectionStrip left="Griddle · A focused menu, done properly" right="The menu" />
        </Container>
      </section>

      {/* ───────────────── #1 SELLER (accent band) ───────────────── */}
      {bestSeller && bestSellerPricing ? (
        <section className="relative overflow-hidden bg-brand text-ink">
          <Container className="grid items-center gap-10 py-20 lg:grid-cols-2 lg:py-24">
            <div className="reveal">
              <Eyebrow tone="dark">Our #1 seller</Eyebrow>
              <h2 className="mt-6 text-5xl leading-[0.98] font-extrabold sm:text-7xl">
                {bestSeller.name}
              </h2>
              <p className="mt-6 max-w-md text-lg leading-relaxed text-ink/75">
                {bestSeller.description} The one that built Griddle — and the
                one regulars order without looking.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-6">
                <p className="font-display text-3xl font-extrabold">
                  {formatPrice(bestSellerPricing.finalPrice)}
                  {bestSellerPricing.hasDiscount ? (
                    <span className="ml-3 text-lg font-semibold text-ink/50 line-through">
                      {formatPrice(bestSellerPricing.basePrice)}
                    </span>
                  ) : null}
                </p>
                <ButtonLink href="/menu" variant="dark">
                  See it on the menu
                </ButtonLink>
              </div>
            </div>
            <div className="reveal relative mx-auto w-full max-w-xl">
              <div className="aspect-square overflow-hidden rounded-full border-[10px] border-ink/10 shadow-2xl shadow-black/30">
                <img
                  src={bestSeller.image}
                  alt={bestSeller.name}
                  width={700}
                  height={700}
                  loading="lazy"
                  className="spin-slow h-full w-full scale-110 object-cover"
                />
              </div>
              <div className="float-y absolute top-6 right-2 flex h-28 w-28 flex-col items-center justify-center rounded-full bg-ink text-white shadow-2xl sm:h-32 sm:w-32">
                <span className="font-mono text-[10px] tracking-[0.2em] text-zinc-400 uppercase">Only</span>
                <span className="font-display text-2xl font-extrabold text-brand sm:text-3xl">
                  {formatPrice(bestSellerPricing.finalPrice)}
                </span>
              </div>
            </div>
          </Container>
        </section>
      ) : null}

      {/* ───────────────── POPULAR ───────────────── */}
      <section className="py-24 sm:py-32">
        <Container>
          <div className="reveal flex flex-wrap items-end justify-between gap-8">
            <div>
              <Eyebrow>Fan favourites</Eyebrow>
              <h2 className="mt-6 text-4xl leading-[1.05] font-extrabold sm:text-6xl">
                What everyone&apos;s <span className="text-brand">ordering</span>.
              </h2>
            </div>
            <ButtonLink href="/menu" variant="ghost">
              Browse everything
            </ButtonLink>
          </div>

          <div className="reveal-stagger mt-14 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {featured.map((product) => (
              <div key={product.id}>
                <ProductCard product={product} category={categoryMap.get(product.categoryId)} />
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* ───────────────── VISIT ───────────────── */}
      <section id="contact" className="scroll-mt-20 border-t border-line bg-ink-2 py-24 sm:py-32">
        <Container>
          <div className="grid gap-14 lg:grid-cols-2 lg:gap-20">
            <div className="reveal">
              <Eyebrow>Find us</Eyebrow>
              <h2 className="mt-6 text-4xl leading-[1.05] font-extrabold sm:text-6xl">
                Pull up. <span className="text-brand">We&apos;re open</span>.
              </h2>
              <p className="mt-6 max-w-lg text-lg leading-relaxed text-zinc-400">
                Grab it on the go or sit down with the crew — the griddle is on
                every day of the week.
              </p>

              <dl className="mt-12 grid grid-cols-3 gap-6 border-t border-line pt-8">
                {[
                  { value: "7/7", label: "Open every day" },
                  { value: "<10 min", label: "Order to plate" },
                  { value: <CountUp value={categories.length} />, label: "Categories" },
                ].map((s) => (
                  <div key={s.label}>
                    <dd className="font-display text-3xl font-extrabold text-white sm:text-4xl">
                      {s.value}
                    </dd>
                    <dt className="mt-1 font-mono text-[10px] tracking-[0.2em] text-zinc-500 uppercase">
                      {s.label}
                    </dt>
                  </div>
                ))}
              </dl>
            </div>

            <ul className="reveal-stagger grid content-start gap-3">
              {[
                { icon: MapPin, label: "Address", value: "248 West Flame Ave, Downtown" },
                { icon: Clock, label: "Kitchen hours", value: "Every day · 11:00 – 23:30" },
                { icon: Phone, label: "Phone", value: "(555) 234-8890" },
              ].map(({ icon: Icon, label, value }) => (
                <li
                  key={label}
                  className="flex items-center gap-5 rounded-2xl border border-line bg-ink p-6"
                >
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand/10 text-brand">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="font-mono text-[10px] tracking-[0.2em] text-zinc-500 uppercase">
                      {label}
                    </p>
                    <p className="mt-1 text-lg font-semibold text-white">{value}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </Container>
      </section>
    </>
  );
}
