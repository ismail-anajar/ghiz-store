import React from "react";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ProductCard from "@/components/ProductCard";
import HeroSlider from "@/components/HeroSlider";
import NewsletterSignup from "@/components/NewsletterSignup";
import { getSettings } from "@/lib/settings";
import { formatPrice } from "@/lib/currency";
import { firstProductImage, toProductCard } from "@/lib/product-card";
import { getCategoryIcon } from "@/lib/category-icon";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  HeartHandshake,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Star,
  Truck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { cn } from "@/lib/utils";

// Homepage curation changes in the admin should appear without a rebuild.
export const dynamic = "force-dynamic";

const lifestyleImages = {
  store:
    "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1400&q=80",
  home:
    "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1400&q=80",
  desk:
    "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=1600&q=80",
};

const testimonials = [
  {
    quote:
      "The packaging was thoughtful, the delivery was quick, and the quality was exactly what the photos promised.",
    name: "Sara M.",
    city: "Casablanca",
  },
  {
    quote:
      "I bought one thing to test the store. I came back for three more. The curation is genuinely good.",
    name: "Youssef A.",
    city: "Rabat",
  },
  {
    quote:
      "Finally, a shop that feels considered instead of crowded. The product notes alone are worth the visit.",
    name: "Lina K.",
    city: "Marrakech",
  },
];

const promises = [
  "Picked by people, not pulled in by an algorithm.",
  "Clear pricing with no last-minute surprises.",
  "Packed with care and shipped without the wait.",
];

export default async function HomePage() {
  const settings = await getSettings();
  const currency = settings.currencyCode || "USD";

  const [categories, featuredProducts, latestProducts] = await Promise.all([
    prisma.category.findMany({
      orderBy: { name: "asc" },
      include: {
        _count: {
          select: { products: { where: { isActive: true } } },
        },
      },
    }),
    prisma.product.findMany({
      where: { isActive: true, isFeatured: true },
      orderBy: [{ featuredRank: "asc" }, { createdAt: "desc" }],
      take: 8,
      include: { category: { select: { name: true } } },
    }),
    prisma.product.findMany({
      where: { isActive: true },
      orderBy: { createdAt: "desc" },
      take: 8,
      include: { category: { select: { name: true } } },
    }),
  ]);

  // The Edit is strictly manual: no automatic fallback if nothing is featured.
  const editCards = featuredProducts.map(toProductCard);
  const editIds = new Set(featuredProducts.map((product) => product.id));
  const freshProducts = latestProducts.filter((product) => !editIds.has(product.id));
  const newInCards = (freshProducts.length >= 4 ? freshProducts : latestProducts)
    .slice(0, 4)
    .map(toProductCard);

  const lookProducts = [...featuredProducts, ...latestProducts]
    .filter(
      (product, index, collection) =>
        collection.findIndex((item) => item.id === product.id) === index
    )
    .slice(0, 3);

  return (
    <div className="flex min-h-screen flex-col">
      <Header />

      <HeroSlider bannersJson={settings.heroBanners} />

      {/* Trust strip */}
      <section className="border-y-2 border-foreground bg-panel">
        <div className="container-page grid grid-cols-1 gap-6 py-8 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              icon: Truck,
              title: "Free shipping",
              description: `On orders over ${formatPrice(50, currency)}`,
            },
            {
              icon: ShieldCheck,
              title: "Secure checkout",
              description: "Encrypted payments",
            },
            {
              icon: RefreshCw,
              title: "Easy returns",
              description: "30-day return window",
            },
            {
              icon: HeartHandshake,
              title: "Real support",
              description: "Answers from real people",
            },
          ].map((item) => (
            <div key={item.title} className="flex items-center gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-md border border-foreground bg-primary text-primary-foreground">
                <item.icon className="size-4.5" />
              </span>
              <div>
                <p className="text-sm font-bold">{item.title}</p>
                <p className="text-xs text-muted-foreground">{item.description}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Categories */}
      {categories.length > 0 && (
        <section className="container-page section-y">
          <Carousel
            aria-label="Shop by category"
            opts={{ align: "start", loop: false }}
          >
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="eyebrow">Shop by category</p>
                <h2 className="mt-2 text-h2 font-extrabold tracking-tight">
                  Find your corner of the store
                </h2>
              </div>
              <div className="flex w-full items-center justify-between gap-4 sm:w-auto sm:justify-end">
                <Link
                  href="/shop"
                  className="inline-flex items-center gap-1.5 text-sm font-bold text-link hover:underline"
                >
                  Browse everything <ArrowRight className="size-4" />
                </Link>
                <div className="flex items-center gap-1.5">
                  <CarouselPrevious
                    aria-label="Previous categories"
                    className="relative inset-auto left-auto right-auto top-auto bottom-auto my-0 size-9 bg-background"
                  />
                  <CarouselNext
                    aria-label="Next categories"
                    className="relative inset-auto left-auto right-auto top-auto bottom-auto my-0 size-9 bg-background"
                  />
                </div>
              </div>
            </div>

            <div className="carousel-edge-fade relative mt-7 -mx-4 sm:-mx-6 lg:-mx-8">
              <CarouselContent className="-ml-4 px-4 sm:px-6 lg:px-8">
                {categories.map((category, index) => {
                  const Icon = getCategoryIcon(category.slug);
                  return (
                    <CarouselItem
                      key={category.id}
                      className="basis-[74%] pl-4 sm:basis-[40%] lg:basis-[28%] xl:basis-[23.5%]"
                    >
                      <Link
                        href={`/shop?category=${encodeURIComponent(category.slug)}#catalog`}
                        className="group flex h-full flex-col justify-between rounded-xl border border-foreground bg-card p-5 transition-all hover:bg-primary/10 hover:shadow-brutal-sm sm:p-6"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <span className="flex size-10 items-center justify-center rounded-md border border-foreground bg-primary text-primary-foreground transition-colors group-hover:bg-foreground group-hover:text-primary">
                            <Icon className="size-4.5" />
                          </span>
                          <span className="font-heading text-[10px] font-bold tabular-nums tracking-[0.16em] text-muted-foreground">
                            {String(index + 1).padStart(2, "0")}
                          </span>
                        </div>
                        <div className="mt-8">
                          <span className="flex items-center justify-between gap-2 text-sm font-bold">
                            {category.name}
                            <ArrowUpRight className="size-4 shrink-0 -translate-x-1 opacity-0 transition-all group-hover:translate-x-0 group-hover:opacity-100" />
                          </span>
                          <span className="mt-1 block text-xs text-muted-foreground">
                            {category._count.products}{" "}
                            {category._count.products === 1 ? "piece" : "pieces"}
                          </span>
                        </div>
                      </Link>
                    </CarouselItem>
                  );
                })}
              </CarouselContent>
            </div>
          </Carousel>
        </section>
      )}

      {/* The Edit */}
      {editCards.length > 0 && (
        <section className="border-y border-foreground/15 bg-surface">
          <div className="container-page section-y">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="eyebrow">The Edit / 01</p>
                <h2 className="mt-2 text-h2 font-extrabold tracking-tight">
                  This week&apos;s shortlist
                </h2>
                <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">
                  A small, deliberate selection from the catalog — chosen for how it looks, how it
                  lasts, and how it fits into the everyday.
                </p>
              </div>
              <Link
                href="/shop"
                className="inline-flex items-center gap-1.5 text-sm font-bold text-link hover:underline"
              >
                Shop all products <ArrowRight className="size-4" />
              </Link>
            </div>

            <div className="mt-8 grid gap-5 lg:grid-cols-[0.78fr_1.22fr]">
              <aside className="relative flex flex-col justify-between overflow-hidden rounded-xl border-2 border-foreground bg-ink p-6 text-ink-foreground shadow-brutal sm:p-8">
                <div className="absolute inset-0 ismail-grid opacity-10" aria-hidden />
                <div className="relative">
                  <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-primary">
                    Curated, not computed
                  </p>
                  <h3 className="mt-5 font-heading text-[clamp(2rem,3vw,2.75rem)] font-extrabold leading-[1.02] tracking-tight">
                    Chosen by hand.
                    <br />
                    Kept intentionally small.
                  </h3>
                  <p className="mt-4 max-w-sm text-sm leading-relaxed text-ink-foreground/65">
                    Every piece here earned its place. We look for useful design, honest materials,
                    and the kind of quality that makes you stop shopping around.
                  </p>
                </div>

                <div className="relative mt-10">
                  <div className="flex items-end gap-4 border-t border-ink-foreground/15 pt-5">
                    <span className="font-heading text-5xl font-extrabold leading-none text-primary tabular-nums">
                      {String(editCards.length).padStart(2, "0")}
                    </span>
                    <p className="pb-1 text-xs leading-relaxed text-ink-foreground/60">
                      hand-picked pieces
                      <br />
                      in this week&apos;s edit
                    </p>
                  </div>
                  <Button
                    render={<Link href="/shop" />}
                    nativeButton={false}
                    className="mt-6 w-full sm:w-auto"
                  >
                    Browse the full catalog <ArrowUpRight />
                  </Button>
                </div>
              </aside>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                {editCards.slice(0, 4).map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </div>

            {editCards.length > 4 && (
              <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {editCards.slice(4, 8).map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Lifestyle promo */}
      <section className="border-b-2 border-foreground bg-primary">
        <div className="container-page grid items-stretch lg:grid-cols-2">
          <div className="flex flex-col justify-center py-12 lg:py-16 lg:pr-12">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-foreground">
              The home edit
            </p>
            <h2 className="mt-4 max-w-lg text-h1 font-extrabold tracking-tight">
              A better everyday, one good object at a time.
            </h2>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-foreground/75 sm:text-base">
              Fewer things, chosen better. Warm textures, useful tools, and quiet details that make
              a room feel finished — not filled.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Button
                render={<Link href="/shop?category=home-kitchen#catalog" />}
                nativeButton={false}
                className="border-foreground bg-foreground text-background hover:bg-foreground/90"
              >
                Shop home &amp; living <ArrowRight />
              </Button>
              <Link
                href="/shop?sort=newest#catalog"
                className="text-sm font-bold underline decoration-foreground decoration-2 underline-offset-4 transition-colors hover:decoration-transparent"
              >
                See what&apos;s new
              </Link>
            </div>
          </div>

          <div className="relative min-h-[320px] border-t-2 border-foreground sm:min-h-[420px] lg:min-h-[500px] lg:border-l-2 lg:border-t-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={lifestyleImages.home}
              alt="A warm, considered living room with natural textures"
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover"
            />
            <span className="absolute left-4 top-4 inline-flex rotate-[-2deg] items-center gap-2 border-2 border-foreground bg-background px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.16em] shadow-brutal-sm">
              <Sparkles className="size-3.5" /> New season, same standards
            </span>
          </div>
        </div>
      </section>

      {/* New in */}
      <section className="container-page section-y">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Just landed</p>
            <h2 className="mt-2 text-h2 font-extrabold tracking-tight">New in</h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">
              The latest additions to the shelves, before they settle in.
            </p>
          </div>
          <Link
            href="/shop?sort=newest#catalog"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-link hover:underline"
          >
            Shop new arrivals <ArrowRight className="size-4" />
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {newInCards.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* Shop the look */}
      <section className="container-page pb-16 sm:pb-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Shop the look / 02</p>
            <h2 className="mt-2 text-h2 font-extrabold tracking-tight">A calmer corner</h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
            The desk, the light, the small things within reach. A considered setup, piece by piece.
          </p>
        </div>

        <div className="mt-8 overflow-hidden rounded-xl border-2 border-foreground bg-card lg:grid lg:grid-cols-[1.1fr_0.9fr]">
          <div className="relative min-h-[340px] sm:min-h-[440px] lg:min-h-[540px]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={lifestyleImages.desk}
              alt="A calm desk setup with a laptop, notebook, and warm light"
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div
              className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-black/65 to-transparent"
              aria-hidden
            />
            <p className="absolute bottom-5 left-5 right-5 max-w-sm text-sm font-medium leading-relaxed text-white">
              &ldquo;The best rooms are the ones that make you want to stay a little longer.&rdquo;
            </p>
          </div>

          <div className="flex flex-col justify-between bg-ink p-6 text-ink-foreground sm:p-8">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-primary">
                In this scene
              </p>
              <h3 className="mt-4 text-h2 font-extrabold tracking-tight">
                The everyday desk
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-ink-foreground/65">
                Three pieces that do their job quietly. No clutter, no compromise.
              </p>
            </div>

            <ul className="mt-8 divide-y divide-ink-foreground/15 border-y border-ink-foreground/15">
              {lookProducts.map((product, index) => {
                const image = firstProductImage(product.images);
                return (
                  <li key={product.id}>
                    <Link
                      href={`/products/${product.slug}`}
                      className="group flex items-center gap-3 py-3.5"
                    >
                      <span className="w-6 shrink-0 font-heading text-[10px] font-bold tracking-[0.14em] text-ink-foreground/40">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span className="relative size-12 shrink-0 overflow-hidden rounded-md border border-ink-foreground/20 bg-ink-foreground/5">
                        {image ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={image}
                            alt=""
                            loading="lazy"
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <span className="flex h-full items-center justify-center text-[10px] font-bold text-ink-foreground/40">
                            {product.name.slice(0, 2).toUpperCase()}
                          </span>
                        )}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-bold transition-colors group-hover:text-primary">
                          {product.name}
                        </span>
                        <span className="mt-0.5 block text-xs text-ink-foreground/55 tabular-nums">
                          {formatPrice(Number(product.price), currency)}
                        </span>
                      </span>
                      <ArrowUpRight className="size-4 shrink-0 text-ink-foreground/35 transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary" />
                    </Link>
                  </li>
                );
              })}
            </ul>

            <Button
              render={<Link href="/shop" />}
              nativeButton={false}
              className="mt-6 w-full"
            >
              Shop the collection <ArrowRight />
            </Button>
          </div>
        </div>
      </section>

      {/* Brand story */}
      <section className="border-y-2 border-foreground bg-panel">
        <div className="container-page grid gap-10 py-16 sm:py-20 lg:grid-cols-2 lg:items-center lg:gap-16">
          <div className="relative">
            <div
              className="absolute -left-3 -top-3 h-full w-full rounded-xl border-2 border-foreground bg-primary"
              aria-hidden
            />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={lifestyleImages.store}
              alt={`The ${settings.logoText} shop floor, with carefully arranged shelves and clothing`}
              loading="lazy"
              className="relative aspect-[4/3] w-full rounded-xl border-2 border-foreground object-cover"
            />
            <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between gap-3 border-2 border-foreground bg-background px-4 py-3 shadow-brutal-sm sm:right-auto">
              <span className="font-heading text-[10px] font-bold uppercase tracking-[0.16em]">
                Considered, always
              </span>
              <Sparkles className="size-4 fill-primary text-foreground" aria-hidden />
            </div>
          </div>

          <div>
            <p className="eyebrow">Our point of view</p>
            <h2 className="mt-3 text-h2 font-extrabold tracking-tight">
              Buy fewer, better things.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
              {settings.logoText} started with a simple frustration: too much choice, too little care. So
              we built the opposite — a tight catalog, clear product notes, and a team that
              actually uses what it sells.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
              We&apos;d rather stock ten things worth keeping than a thousand things worth
              scrolling past.
            </p>

            <ul className="mt-6 space-y-3">
              {promises.map((promise) => (
                <li key={promise} className="flex items-start gap-3 text-sm">
                  <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border border-foreground bg-primary">
                    <Check className="size-3" />
                  </span>
                  {promise}
                </li>
              ))}
            </ul>

            <Button
              render={<Link href="/about-us" />}
              nativeButton={false}
              variant="outline"
              className="mt-7"
            >
              Read our story <ArrowRight />
            </Button>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="container-page section-y">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Word of mouth</p>
            <h2 className="mt-2 text-h2 font-extrabold tracking-tight">
              Notes from the people who shop here
            </h2>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] text-muted-foreground">
            <Sparkles className="size-3.5" /> A few kind words
          </span>
        </div>

        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {testimonials.map((testimonial, index) => (
            <figure
              key={testimonial.name}
              className={cn(
                "flex flex-col rounded-xl border border-foreground bg-card p-6",
                index === 1 && "bg-primary"
              )}
            >
              <div
                className="flex items-center gap-0.5"
                aria-label="Rated 5 out of 5 stars"
              >
                {Array.from({ length: 5 }).map((_, starIndex) => (
                  <Star key={starIndex} className="size-3.5 fill-current" aria-hidden />
                ))}
              </div>
              <blockquote className="mt-4 text-sm leading-relaxed text-foreground/85">
                &ldquo;{testimonial.quote}&rdquo;
              </blockquote>
              <figcaption className="mt-auto pt-6 text-[11px] font-bold uppercase tracking-[0.14em]">
                {testimonial.name}
                <span className="ml-1.5 font-medium text-muted-foreground">
                  / {testimonial.city}
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* Newsletter */}
      <section className="container-page pb-16 sm:pb-20">
        <div className="relative overflow-hidden rounded-xl border-2 border-foreground bg-ink p-7 text-ink-foreground sm:p-10 lg:p-14">
          <div className="absolute inset-0 ismail-grid opacity-10" aria-hidden />
          <div
            className="absolute -right-16 -top-16 size-56 rounded-full border-2 border-primary/30"
            aria-hidden
          />
          <div className="relative grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-12">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-primary">
                The list
              </p>
              <h2 className="mt-4 text-h2 font-extrabold tracking-tight">
                Good things, occasionally.
              </h2>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-ink-foreground/65">
                New arrivals, restocks, and the rare sale. One useful email when there&apos;s
                something worth saying — never a flood.
              </p>
            </div>
            <NewsletterSignup />
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
