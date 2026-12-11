import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import ProductCard from "@/components/ProductCard";
import { getSettings } from "@/lib/settings";
import { formatPrice } from "@/lib/currency";
import { toProductCard } from "@/lib/product-card";
import { Prisma } from "@prisma/client";
import {
  ArrowUpDown,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ShopResultsPanel } from "@/components/shop/ShopFilterPending";
import { cn } from "@/lib/utils";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings();
  return {
    title: `Shop — ${settings.logoText}`,
    description: `Browse the full ${settings.logoText} catalog — electronics, apparel, home goods, and everyday essentials at fair prices.`,
  };
}

interface PageProps {
  searchParams: Promise<{
    search?: string;
    category?: string;
    minPrice?: string;
    maxPrice?: string;
    sort?: string;
    page?: string;
  }>;
}

const sortOptions = [
  { value: "newest", label: "Newest", shortLabel: "Newest" },
  { value: "price_asc", label: "Price: low to high", shortLabel: "Price ↑" },
  { value: "price_desc", label: "Price: high to low", shortLabel: "Price ↓" },
];

const controlClass =
  "flex h-10 cursor-pointer list-none select-none items-center gap-2 rounded-lg border border-foreground/20 bg-card px-3 text-xs font-bold transition-colors hover:border-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background [&::-webkit-details-marker]:hidden";

export default async function ShopPage({ searchParams }: PageProps) {
  const settings = await getSettings();
  const currency = settings.currencyCode || "USD";
  const resolvedParams = await searchParams;

  const search = resolvedParams.search || "";
  const categorySlug = resolvedParams.category || "";
  const minPrice = parseFloat(resolvedParams.minPrice || "0");
  const maxPrice = parseFloat(resolvedParams.maxPrice || "999999");
  const sort = resolvedParams.sort || "newest";
  const page = Math.max(parseInt(resolvedParams.page || "1", 10) || 1, 1);
  const limit = 9;
  const skip = (page - 1) * limit;

  // A raw-value key makes the results panel reset as soon as the new URL
  // commits, even when two URLs render the same parsed page (for example
  // `/shop` and `/shop?page=1`).
  const resultsKey = JSON.stringify([
    resolvedParams.search ?? "",
    resolvedParams.category ?? "",
    resolvedParams.minPrice ?? "",
    resolvedParams.maxPrice ?? "",
    resolvedParams.sort ?? "",
    resolvedParams.page ?? "",
  ]);

  const where: Prisma.ProductWhereInput = {
    isActive: true,
    price: { gte: minPrice, lte: maxPrice },
  };

  if (search) {
    where.OR = [
      { name: { contains: search, mode: "insensitive" } },
      { description: { contains: search, mode: "insensitive" } },
      { brand: { contains: search, mode: "insensitive" } },
    ];
  }

  if (categorySlug) {
    where.category = { slug: categorySlug };
  }

  let orderBy: Prisma.ProductOrderByWithRelationInput = { createdAt: "desc" };
  if (sort === "price_asc") orderBy = { price: "asc" };
  if (sort === "price_desc") orderBy = { price: "desc" };

  const [categories, products, totalProducts] = await Promise.all([
    prisma.category.findMany({ orderBy: { name: "asc" } }),
    prisma.product.findMany({
      where,
      orderBy,
      skip,
      take: limit,
      include: { category: { select: { name: true } } },
    }),
    prisma.product.count({ where }),
  ]);

  const totalPages = Math.max(Math.ceil(totalProducts / limit), 1);
  const serializedProducts = products.map(toProductCard);
  const activeSort =
    sortOptions.find((option) => option.value === sort) ?? sortOptions[0];

  const buildFilterUrl = (paramsToUpdate: Record<string, string | number | null>) => {
    const nextParams = new URLSearchParams();
    if (search) nextParams.set("search", search);
    if (categorySlug) nextParams.set("category", categorySlug);
    if (minPrice > 0) nextParams.set("minPrice", minPrice.toString());
    if (maxPrice < 999999) nextParams.set("maxPrice", maxPrice.toString());
    if (sort !== "newest") nextParams.set("sort", sort);
    if (page > 1) nextParams.set("page", page.toString());

    Object.entries(paramsToUpdate).forEach(([key, value]) => {
      if (value === null) nextParams.delete(key);
      else nextParams.set(key, value.toString());
    });

    if (!Object.prototype.hasOwnProperty.call(paramsToUpdate, "page")) {
      nextParams.delete("page");
    }

    const query = nextParams.toString();
    return query ? `/shop?${query}#catalog` : "/shop#catalog";
  };

  const activeCategory = categories.find((category) => category.slug === categorySlug);
  const hasFilters = Boolean(search || categorySlug || minPrice > 0 || maxPrice < 999999);
  const activeFilterCount =
    Number(Boolean(search)) +
    Number(Boolean(categorySlug)) +
    Number(minPrice > 0 || maxPrice < 999999);

  const showingFrom = totalProducts === 0 ? 0 : skip + 1;
  const showingTo = Math.min(skip + serializedProducts.length, totalProducts);
  const resultsLabel = search
    ? `Results for “${search}”`
    : activeCategory?.name || "All products";

  const pageNumbers = Array.from({ length: totalPages }, (_, index) => index + 1).filter(
    (pageNumber) =>
      pageNumber === 1 ||
      pageNumber === totalPages ||
      Math.abs(pageNumber - page) <= 1
  );

  const categoryFilters = (
    <div className="flex flex-col gap-0.5">
      <Link
        href={buildFilterUrl({ category: null })}
        aria-current={!categorySlug ? "true" : undefined}
        className={cn(
          "flex items-center gap-3 rounded-lg px-2.5 py-2 text-sm transition-colors",
          !categorySlug
            ? "bg-primary/20 font-bold text-foreground"
            : "text-muted-foreground hover:bg-surface hover:text-foreground"
        )}
      >
        <span
          className={cn(
            "flex size-4 shrink-0 items-center justify-center rounded-full border",
            !categorySlug
              ? "border-foreground bg-foreground"
              : "border-foreground/30 bg-background"
          )}
        >
          {!categorySlug && <span className="size-1.5 rounded-full bg-primary" />}
        </span>
        All products
      </Link>
      {categories.map((category) => {
        const isActive = categorySlug === category.slug;
        return (
          <Link
            key={category.id}
            href={buildFilterUrl({ category: category.slug })}
            aria-current={isActive ? "true" : undefined}
            className={cn(
              "flex items-center gap-3 rounded-lg px-2.5 py-2 text-sm transition-colors",
              isActive
                ? "bg-primary/20 font-bold text-foreground"
                : "text-muted-foreground hover:bg-surface hover:text-foreground"
            )}
          >
            <span
              className={cn(
                "flex size-4 shrink-0 items-center justify-center rounded-full border",
                isActive
                  ? "border-foreground bg-foreground"
                  : "border-foreground/30 bg-background"
              )}
            >
              {isActive && <span className="size-1.5 rounded-full bg-primary" />}
            </span>
            <span className="truncate">{category.name}</span>
          </Link>
        );
      })}
    </div>
  );

  const priceFilters = (
    <div className="flex flex-col gap-0.5">
      {[
        { label: "Any price", min: null, max: null, active: minPrice === 0 && maxPrice === 999999 },
        {
          label: `Under ${formatPrice(150, currency)}`,
          min: 0,
          max: 150,
          active: minPrice === 0 && maxPrice === 150,
        },
        {
          label: `${formatPrice(150, currency)} – ${formatPrice(500, currency)}`,
          min: 150,
          max: 500,
          active: minPrice === 150 && maxPrice === 500,
        },
        {
          label: `Over ${formatPrice(500, currency)}`,
          min: 500,
          max: null,
          active: minPrice === 500 && maxPrice === 999999,
        },
      ].map((price) => (
        <Link
          key={price.label}
          href={buildFilterUrl({ minPrice: price.min, maxPrice: price.max })}
          aria-current={price.active ? "true" : undefined}
          className={cn(
            "flex items-center gap-3 rounded-lg px-2.5 py-2.5 text-sm transition-colors",
            price.active
              ? "bg-primary/20 font-bold text-foreground"
              : "text-muted-foreground hover:bg-surface hover:text-foreground"
          )}
        >
          <span
            className={cn(
              "flex size-4 shrink-0 items-center justify-center rounded-full border",
              price.active
                ? "border-foreground bg-foreground"
                : "border-foreground/30 bg-background"
            )}
          >
            {price.active && <span className="size-1.5 rounded-full bg-primary" />}
          </span>
          {price.label}
        </Link>
      ))}
    </div>
  );

  return (
    <div className="flex-grow">
      <main id="catalog" className="container-page flex-grow scroll-mt-28 pb-20">
        <h1 className="sr-only">{resultsLabel}</h1>

        <div className="flex items-center justify-end py-5">
          <div className="flex items-center gap-2">
            <details className="group relative lg:hidden">
              <summary className={controlClass}>
                <SlidersHorizontal className="size-3.5" />
                Filters
                {activeFilterCount > 0 && (
                  <span className="flex size-4 items-center justify-center rounded-full bg-primary text-[10px] font-extrabold text-primary-foreground">
                    {activeFilterCount}
                  </span>
                )}
                <ChevronDown className="size-3.5 transition-transform group-open:rotate-180" />
              </summary>
              <div className="no-scrollbar absolute right-0 z-30 mt-2 max-h-[min(70vh,34rem)] w-[min(20rem,calc(100vw-2rem))] overflow-y-auto rounded-lg border border-foreground bg-card p-4 shadow-brutal">
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-muted-foreground">
                  Category
                </p>
                <div className="mt-2">{categoryFilters}</div>

                <p className="mt-4 border-t border-foreground/15 pt-4 text-[10px] font-bold uppercase tracking-[0.16em] text-muted-foreground">
                  Price
                </p>
                <div className="mt-2">{priceFilters}</div>

                {hasFilters && (
                  <Link
                    href="/shop#catalog"
                    className="mt-3 flex items-center justify-center gap-1.5 border-t border-foreground/15 pt-3 text-xs font-bold text-muted-foreground transition-colors hover:text-foreground"
                  >
                    <RotateCcw className="size-3" /> Reset all filters
                  </Link>
                )}
              </div>
            </details>

            <details className="group relative">
              <summary className={controlClass}>
                <ArrowUpDown className="size-3.5" />
                <span className="text-muted-foreground">Sort</span>
                <span>{activeSort.shortLabel}</span>
                <ChevronDown className="size-3.5 transition-transform group-open:rotate-180" />
              </summary>
              <div className="absolute right-0 z-30 mt-2 w-56 rounded-lg border border-foreground bg-card p-1.5 shadow-brutal">
                {sortOptions.map((option) => (
                  <Link
                    key={option.value}
                    href={buildFilterUrl({ sort: option.value })}
                    aria-current={sort === option.value ? "true" : undefined}
                    className={cn(
                      "flex items-center justify-between gap-2 rounded-md px-3 py-2 text-xs transition-colors",
                      sort === option.value
                        ? "bg-primary/20 font-bold text-foreground"
                        : "text-muted-foreground hover:bg-surface hover:text-foreground"
                    )}
                  >
                    {option.label}
                    {sort === option.value && (
                      <span className="size-1.5 rounded-full bg-foreground" aria-hidden />
                    )}
                  </Link>
                ))}
              </div>
            </details>
          </div>
        </div>

        {hasFilters && (
          <div className="flex flex-wrap items-center gap-2 border-t border-foreground/15 py-4">
            <span className="mr-1 text-[10px] font-bold uppercase tracking-[0.16em] text-muted-foreground">
              Active
            </span>
            {search && (
              <Link
                href={buildFilterUrl({ search: null })}
                className="inline-flex items-center gap-1.5 rounded-full border border-foreground/20 bg-card py-1 pl-3 pr-2 text-[11px] font-medium transition-colors hover:border-foreground"
              >
                “{search}” <X className="size-3 text-muted-foreground" />
              </Link>
            )}
            {categorySlug && activeCategory && (
              <Link
                href={buildFilterUrl({ category: null })}
                className="inline-flex items-center gap-1.5 rounded-full border border-foreground/20 bg-card py-1 pl-3 pr-2 text-[11px] font-medium transition-colors hover:border-foreground"
              >
                {activeCategory.name} <X className="size-3 text-muted-foreground" />
              </Link>
            )}
            {(minPrice > 0 || maxPrice < 999999) && (
              <Link
                href={buildFilterUrl({ minPrice: null, maxPrice: null })}
                className="inline-flex items-center gap-1.5 rounded-full border border-foreground/20 bg-card py-1 pl-3 pr-2 text-[11px] font-medium transition-colors hover:border-foreground"
              >
                {minPrice > 0 ? formatPrice(minPrice, currency) : "Any"} –{" "}
                {maxPrice < 999999 ? formatPrice(maxPrice, currency) : "Any"}
                <X className="size-3 text-muted-foreground" />
              </Link>
            )}
            <Link
              href="/shop#catalog"
              className="ml-auto inline-flex items-center gap-1 text-[11px] font-bold text-muted-foreground transition-colors hover:text-foreground"
            >
              <RotateCcw className="size-3" /> Clear all
            </Link>
          </div>
        )}

        <div className="mt-6 grid items-start gap-8 lg:grid-cols-[220px_1fr] xl:grid-cols-[240px_1fr]">
          <aside className="hidden lg:sticky lg:top-28 lg:block">
            <div className="overflow-hidden rounded-xl border border-foreground/15 bg-card">
              <div className="flex items-center justify-between border-b border-foreground/15 p-5">
                <h2 className="flex items-center gap-2 text-sm font-bold">
                  <SlidersHorizontal className="size-4" /> Refine
                </h2>
                {hasFilters && (
                  <Link
                    href="/shop#catalog"
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-muted-foreground transition-colors hover:text-foreground"
                  >
                    <RotateCcw className="size-3" /> Reset
                  </Link>
                )}
              </div>
              <div className="no-scrollbar max-h-[calc(100vh-14rem)] overflow-y-auto p-5">
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-muted-foreground">
                  Category
                </p>
                <div className="mt-2">{categoryFilters}</div>

                <p className="mt-5 border-t border-foreground/15 pt-5 text-[10px] font-bold uppercase tracking-[0.16em] text-muted-foreground">
                  Price
                </p>
                <div className="mt-2">{priceFilters}</div>
              </div>
            </div>
          </aside>

          <ShopResultsPanel key={resultsKey}>
            {serializedProducts.length > 0 ? (
              <div className="grid grid-cols-1 gap-x-5 gap-y-8 sm:grid-cols-2 xl:grid-cols-3">
                {serializedProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            ) : (
              <div className="relative overflow-hidden rounded-xl border border-foreground/15 bg-card px-6 py-20 text-center">
                <span
                  aria-hidden
                  className="pointer-events-none absolute left-1/2 top-6 -translate-x-1/2 font-heading text-[9rem] font-extrabold leading-none tracking-tighter text-foreground/[0.04] sm:text-[12rem]"
                >
                  0
                </span>
                <div className="relative">
                  <span className="mx-auto flex size-12 items-center justify-center rounded-lg border border-foreground bg-primary text-primary-foreground shadow-brutal-sm">
                    <SlidersHorizontal className="size-5" />
                  </span>
                  <h3 className="mt-5 text-xl font-extrabold tracking-tight">
                    Nothing in this corner yet
                  </h3>
                  <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
                    Nothing matches these filters. Try a different search, category, or price
                    range.
                  </p>
                  <Button
                    render={<Link href="/shop#catalog" />}
                    nativeButton={false}
                    variant="outline"
                    className="mt-6"
                  >
                    <RotateCcw /> Reset filters
                  </Button>
                </div>
              </div>
            )}

            {totalPages > 1 && (
              <nav
                className="mt-12 flex flex-col gap-4 border-t border-foreground/15 pt-6 sm:flex-row sm:items-center sm:justify-between"
                aria-label="Pagination"
              >
                <p className="text-xs text-muted-foreground">
                  Showing{" "}
                  <span className="font-bold text-foreground">
                    {showingFrom}–{showingTo}
                  </span>{" "}
                  of <span className="font-bold text-foreground">{totalProducts}</span>
                </p>

                <div className="flex items-center gap-1">
                  <Link
                    href={page > 1 ? buildFilterUrl({ page: page - 1 }) : "/shop#catalog"}
                    aria-label="Previous page"
                    aria-disabled={page <= 1}
                    className={cn(
                      "flex size-9 items-center justify-center rounded-lg border border-foreground/20 bg-card text-foreground transition-colors hover:border-foreground hover:bg-primary",
                      page <= 1 && "pointer-events-none opacity-35"
                    )}
                  >
                    <ChevronLeft className="size-4" />
                  </Link>

                  {pageNumbers.map((pageNumber, index) => {
                    const previous = pageNumbers[index - 1];
                    return (
                      <React.Fragment key={pageNumber}>
                        {previous && pageNumber - previous > 1 && (
                          <span className="px-1 text-xs text-muted-foreground">…</span>
                        )}
                        <Link
                          href={buildFilterUrl({ page: pageNumber })}
                          aria-current={pageNumber === page ? "page" : undefined}
                          className={cn(
                            "flex size-9 items-center justify-center rounded-lg text-xs font-bold transition-colors",
                            pageNumber === page
                              ? "border border-foreground bg-foreground text-background"
                              : "border border-transparent text-muted-foreground hover:border-foreground/20 hover:bg-card hover:text-foreground"
                          )}
                        >
                          {pageNumber}
                        </Link>
                      </React.Fragment>
                    );
                  })}

                  <Link
                    href={
                      page < totalPages ? buildFilterUrl({ page: page + 1 }) : "/shop#catalog"
                    }
                    aria-label="Next page"
                    aria-disabled={page >= totalPages}
                    className={cn(
                      "flex size-9 items-center justify-center rounded-lg border border-foreground/20 bg-card text-foreground transition-colors hover:border-foreground hover:bg-primary",
                      page >= totalPages && "pointer-events-none opacity-35"
                    )}
                  >
                    <ChevronRight className="size-4" />
                  </Link>
                </div>
              </nav>
            )}
          </ShopResultsPanel>
        </div>
      </main>
    </div>
  );
}
