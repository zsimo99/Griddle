import Link from "next/link";
import {
  ArrowRight,
  Clock,
  Flame,
  MapPin,
  Phone,
  Sparkles,
  Star,
  Tag,
  Truck,
} from "lucide-react";
import { getStoreData } from "@/lib/store";
import {
  BannerSquiggleSvg,
  CategoryIcon,
  HeroBrushSplashSvg,
  SparkBurstSvg,
  UnderlineSwooshSvg,
} from "@/components/icons";
import { Container } from "@/components/container";
import { ProductCard } from "@/components/product-card";
import { StoryButton } from "@/components/story-button";

export const dynamic = "force-dynamic";

function SectionEyebrow({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3">
      <span className="text-xs font-extrabold tracking-[0.22em] text-orange-500 uppercase sm:text-sm">
        {children}
      </span>
      <span aria-hidden="true" className="h-px w-24 bg-gradient-to-r from-zinc-700 to-transparent" />
    </div>
  );
}

export default async function HomePage() {
  const { categories, products } = await getStoreData();
  const categoryMap = new Map(categories.map((c) => [c.id, c]));

  const popularProducts = products.filter((p) => p.isPopular);
  const featuredProducts = (popularProducts.length > 0 ? popularProducts : products).slice(0, 8);

  return (
    <div className="pb-20">
      {/* HERO */}
      <section className="relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-32 right-[-10%] h-[640px] w-[640px] rounded-full bg-orange-500/15 blur-[160px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 left-[-10%] h-[380px] w-[380px] rounded-full bg-orange-600/[0.07] blur-[120px]"
        />

        <Container className="relative grid items-center gap-12 pt-10 pb-14 sm:pt-14 lg:min-h-[640px] lg:grid-cols-2 lg:gap-6 lg:pt-12 lg:pb-20">
          {/* Copy */}
          <div className="relative z-10 max-w-2xl">
            <p className="text-sm font-extrabold tracking-[0.24em] text-orange-500 uppercase">
              Good food. Great mood.
            </p>

            <h1 className="mt-5 font-extrabold tracking-tight">
              <span className="relative inline-flex items-start text-5xl leading-[1.02] text-white sm:text-6xl xl:text-7xl">
                Welcome to
                <SparkBurstSvg className="-mt-4 ml-3 h-10 w-10 text-orange-500 sm:h-12 sm:w-12" />
              </span>
              <span className="relative mt-1 block w-fit text-7xl leading-[0.95] text-orange-500 sm:text-8xl xl:text-[8.5rem]">
                Griddle
                <UnderlineSwooshSvg className="mt-2 h-5 w-[70%] text-orange-500" />
              </span>
            </h1>

            <p className="mt-7 max-w-lg text-lg leading-relaxed text-zinc-300 sm:text-xl">
              Burgers, fries and more — made with passion, served with love.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-6">
              <Link
                href="/menu"
                className="group inline-flex min-h-14 items-center gap-3 rounded-full bg-orange-500 px-8 text-base font-extrabold text-zinc-950 shadow-xl shadow-orange-500/30 transition hover:-translate-y-0.5 hover:bg-orange-400"
              >
                Order Now
                <ArrowRight className="h-5 w-5 stroke-[2.75] transition group-hover:translate-x-0.5" aria-hidden="true" />
              </Link>
              <StoryButton />
            </div>

            {/* Trust stats */}
            <dl className="mt-12 grid max-w-lg grid-cols-3 gap-4 border-t border-zinc-800/80 pt-8">
              <div>
                <dt className="text-xs font-semibold tracking-wider text-zinc-500 uppercase">Rating</dt>
                <dd className="mt-1 flex items-center gap-1.5 text-2xl font-extrabold text-white">
                  4.9 <Star className="h-5 w-5 fill-orange-500 text-orange-500" aria-hidden="true" />
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold tracking-wider text-zinc-500 uppercase">Delivery</dt>
                <dd className="mt-1 text-2xl font-extrabold text-white">~25 min</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold tracking-wider text-zinc-500 uppercase">On the menu</dt>
                <dd className="mt-1 text-2xl font-extrabold text-white">{products.length}+</dd>
              </div>
            </dl>
          </div>

          {/* Visual */}
          <div className="relative mx-auto w-full max-w-[640px] lg:max-w-none">
            <HeroBrushSplashSvg className="pointer-events-none absolute top-1/2 left-1/2 z-0 w-[125%] -translate-x-1/2 -translate-y-1/2 opacity-90" />
            <div className="relative z-10 aspect-square w-full [mask-image:radial-gradient(closest-side,black_72%,transparent_100%)]">
              <img
                src="/images/hero-burger.jpg"
                alt="Signature Griddle double cheeseburger with melted cheddar, crisp lettuce and tomato"
                width={900}
                height={900}
                fetchPriority="high"
                className="h-full w-full object-cover"
              />
            </div>

            {/* Floating cards */}
            <div className="absolute bottom-[10%] left-0 z-20 hidden items-center gap-3 rounded-2xl border border-white/10 bg-[#141417]/85 px-4 py-3 shadow-2xl backdrop-blur-md sm:flex">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-500/15 text-orange-500">
                <Flame className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-sm font-bold text-white">Hot off the griddle</p>
                <p className="text-xs text-zinc-400">Smashed to order</p>
              </div>
            </div>
            <div className="absolute top-[12%] right-0 z-20 hidden items-center gap-3 rounded-2xl border border-white/10 bg-[#141417]/85 px-4 py-3 shadow-2xl backdrop-blur-md sm:flex">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
                <Truck className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-sm font-bold text-white">Free delivery</p>
                <p className="text-xs text-zinc-400">On orders over $25</p>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* CATEGORIES */}
      <Container as="section" aria-label="Menu categories">
        <div className="rounded-3xl border border-zinc-800/80 bg-gradient-to-b from-[#16161a] to-[#111114] p-3 shadow-2xl shadow-black/40 sm:p-4">
          <ul className="grid grid-cols-3 gap-2 sm:grid-cols-6">
            {categories.map((category) => (
              <li key={category.id}>
                <Link
                  href={`/menu?category=${encodeURIComponent(category.slug)}`}
                  className="group relative flex flex-col items-center justify-center rounded-2xl px-2 py-5 text-center transition hover:bg-orange-500/[0.07] sm:py-6"
                >
                  {category.discountPercent > 0 ? (
                    <span className="absolute top-2 right-2 rounded-full bg-orange-500 px-2 py-0.5 text-[10px] font-extrabold text-zinc-950">
                      -{category.discountPercent}%
                    </span>
                  ) : null}
                  <CategoryIcon
                    icon={category.icon}
                    className="h-12 w-12 text-orange-500 transition duration-200 group-hover:-translate-y-1 group-hover:scale-110 sm:h-14 sm:w-14"
                  />
                  <span className="mt-3 text-sm font-bold text-zinc-200 transition group-hover:text-white sm:text-base">
                    {category.name}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </Container>

      {/* POPULAR ITEMS */}
      <Container as="section" className="mt-20 lg:mt-24">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <SectionEyebrow>Our menu</SectionEyebrow>
            <h2 className="mt-3 text-4xl font-extrabold tracking-tight sm:text-5xl">
              <span className="text-white">Popular </span>
              <span className="text-orange-500">Items</span>
            </h2>
          </div>
          <Link
            href="/menu"
            className="group inline-flex min-h-12 items-center gap-2 rounded-full border border-orange-500/70 px-6 text-sm font-bold text-white transition hover:border-orange-400 hover:bg-orange-500/10"
          >
            View Full Menu
            <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {featuredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              category={categoryMap.get(product.categoryId)}
            />
          ))}
        </div>
      </Container>

      {/* ABOUT */}
      <Container as="section" id="about" className="mt-24 scroll-mt-28">
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div className="relative overflow-hidden rounded-3xl border border-zinc-800/80">
            <img
              src="/images/cheese-burger.jpg"
              alt="Cheeseburger being assembled in the Griddle kitchen"
              width={720}
              height={540}
              loading="lazy"
              className="aspect-[4/3] w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
            <div className="absolute bottom-5 left-5 rounded-2xl bg-orange-500 px-5 py-3 text-zinc-950 shadow-xl">
              <p className="text-3xl font-extrabold leading-none">10+</p>
              <p className="text-xs font-bold tracking-wide uppercase">Years on the griddle</p>
            </div>
          </div>

          <div>
            <SectionEyebrow>About us</SectionEyebrow>
            <h2 className="mt-3 text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
              Crafted with <span className="text-orange-500">fire</span> &amp; flavor
            </h2>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-zinc-400">
              Every patty is smashed fresh on a screaming-hot cast-iron griddle,
              every sauce made in-house, every order cooked the moment you place it.
            </p>

            <ul className="mt-8 grid gap-4 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
              {[
                { icon: Flame, title: "450°F sear", text: "Never-frozen Angus beef with crispy caramelized edges." },
                { icon: Sparkles, title: "House-made", text: "Signature relish, hot honey and hand-cut fries daily." },
                { icon: Tag, title: "Daily deals", text: "Live reductions straight from our kitchen board." },
              ].map(({ icon: Icon, title, text }) => (
                <li key={title} className="rounded-2xl border border-zinc-800/80 bg-[#131316] p-5">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-500/15 text-orange-500">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 text-base font-bold text-white">{title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-zinc-400">{text}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Container>

      {/* PROMO BANNER */}
      <Container as="section" className="mt-24">
        <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-r from-[#e0600d] via-[#f2741f] to-[#ff8a3d] px-6 py-10 shadow-2xl shadow-orange-950/40 sm:px-12 lg:py-12">
          <div aria-hidden="true" className="absolute -top-20 -right-20 h-64 w-64 rounded-full bg-white/10 blur-2xl" />
          <div className="relative flex flex-col items-center justify-between gap-8 lg:flex-row">
            <div className="flex flex-col items-center gap-6 text-center sm:flex-row sm:text-left">
              <div className="hidden h-28 w-28 shrink-0 -rotate-6 overflow-hidden rounded-3xl border-2 border-white/30 shadow-2xl sm:block">
                <img
                  src="/images/cola-splash.jpg"
                  alt=""
                  width={160}
                  height={160}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </div>
              <BannerSquiggleSvg className="hidden h-12 w-10 shrink-0 text-zinc-950/80 xl:block" />
              <div>
                <h2 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                  Craving something delicious?
                </h2>
                <p className="mt-2 text-base font-medium text-orange-50/90 sm:text-lg">
                  Order now and enjoy the best fast food in town!
                </p>
              </div>
            </div>
            <Link
              href="/menu"
              className="group inline-flex min-h-14 shrink-0 items-center gap-3 rounded-full bg-[#111113] px-8 text-base font-bold text-white shadow-xl transition hover:bg-black"
            >
              Order Now
              <ArrowRight className="h-5 w-5 transition group-hover:translate-x-0.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </Container>

      {/* CONTACT */}
      <Container as="section" id="contact" className="mt-16 scroll-mt-28">
        <div className="grid gap-4 md:grid-cols-3">
          {[
            { icon: MapPin, label: "Location", value: "248 West Flame Ave, Downtown" },
            { icon: Clock, label: "Kitchen hours", value: "Daily • 11:00 AM – 11:30 PM" },
            { icon: Phone, label: "Order desk", value: "(555) 234-8890" },
          ].map(({ icon: Icon, label, value }) => (
            <div
              key={label}
              className="flex items-center gap-4 rounded-2xl border border-zinc-800/80 bg-[#131316] px-6 py-5 transition hover:border-orange-500/40"
            >
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-orange-500/15 text-orange-500">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-xs font-semibold tracking-wider text-zinc-500 uppercase">{label}</p>
                <p className="mt-0.5 text-base font-semibold text-zinc-100">{value}</p>
              </div>
            </div>
          ))}
        </div>
      </Container>
    </div>
  );
}
