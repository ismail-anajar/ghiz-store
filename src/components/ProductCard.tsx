"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Check, ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import { formatPrice } from "@/lib/currency";
import { parseProductImages } from "@/lib/product-card";
import { cn } from "@/lib/utils";

interface Product {
  id: string;
  name: string;
  slug: string;
  price: unknown;
  compareAtPrice: unknown;
  images: unknown;
  brand: string | null;
  stock?: number | null;
  category?: {
    name: string;
  };
}

const LOW_STOCK_THRESHOLD = 5;

export default function ProductCard({
  product,
  className,
}: {
  product: Product;
  className?: string;
}) {
  const { currency } = useAuth();
  const [justAdded, setJustAdded] = useState(false);

  const imagesList = parseProductImages(product.images);
  const mainImage = imagesList[0] || "";
  const hoverImage = imagesList[1] || "";

  const priceNum = parseFloat(String(product.price));
  const compareNum = product.compareAtPrice
    ? parseFloat(String(product.compareAtPrice))
    : null;

  const discountPercent =
    compareNum && compareNum > priceNum
      ? Math.round(((compareNum - priceNum) / compareNum) * 100)
      : null;

  const isSoldOut = typeof product.stock === "number" && product.stock <= 0;
  const isLowStock =
    !isSoldOut &&
    typeof product.stock === "number" &&
    product.stock <= LOW_STOCK_THRESHOLD;

  const category = product.category?.name || null;
  const meta = [product.brand, category].filter(
    (item): item is string => Boolean(item)
  );

  const handleQuickAdd = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.stopPropagation();
    if (isSoldOut) return;

    const maxStock = typeof product.stock === "number" ? product.stock : 1;

    try {
      const cartData = localStorage.getItem("ismailstore_cart");
      const parsed = cartData ? JSON.parse(cartData) : [];
      const cart = Array.isArray(parsed) ? parsed : [];

      const existingIndex = cart.findIndex(
        (item: { productId: string; variantId: string | null }) =>
          item.productId === product.id && item.variantId === null
      );

      if (existingIndex > -1) {
        const nextQuantity = Math.min(
          Number(cart[existingIndex].quantity || 0) + 1,
          maxStock
        );

        if (nextQuantity === Number(cart[existingIndex].quantity || 0)) {
          toast.info("You already have the available stock in your cart.");
          return;
        }

        cart[existingIndex].quantity = nextQuantity;
      } else {
        cart.push({
          productId: product.id,
          variantId: null,
          name: product.name,
          slug: product.slug,
          image: mainImage,
          price: priceNum,
          quantity: 1,
          variantName: null,
          sku: product.id.substring(0, 8).toUpperCase(),
          maxStock,
        });
      }

      localStorage.setItem("ismailstore_cart", JSON.stringify(cart));
      window.dispatchEvent(new Event("cart-updated"));
      setJustAdded(true);
      toast.success("Added to cart", { description: product.name });
      window.setTimeout(() => setJustAdded(false), 1600);
    } catch {
      toast.error("Could not add this item to your cart.");
    }
  };

  return (
    <article
      className={cn(
        "group relative flex h-full flex-col overflow-hidden rounded-xl border border-foreground/15 bg-card transition-[transform,border-color,box-shadow] duration-300 hover:-translate-y-1 hover:border-foreground/60 hover:shadow-brutal-sm focus-within:-translate-y-1 focus-within:border-foreground/60 focus-within:shadow-brutal-sm",
        className
      )}
    >
      <div className="p-2 pb-0">
        <div className="relative aspect-[4/5] overflow-hidden rounded-lg bg-surface">
          {mainImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={mainImage}
              alt=""
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.045]"
              onError={(event) => {
                (event.target as HTMLImageElement).src =
                  "https://placehold.co/600x750/000000/ffffff?text=" +
                  encodeURIComponent(product.name.slice(0, 24));
              }}
            />
          ) : (
            <div className="flex h-full items-center justify-center text-xs font-medium uppercase tracking-[0.12em] text-muted-foreground">
              No image
            </div>
          )}

          {hoverImage && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={hoverImage}
              alt=""
              aria-hidden
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-300 group-hover:opacity-100"
            />
          )}

          {discountPercent ? (
            <span className="absolute left-2.5 top-2.5 z-20 inline-flex items-center border border-foreground bg-primary px-2 py-1 text-[10px] font-extrabold uppercase tracking-[0.14em] text-primary-foreground shadow-brutal-sm">
              -{discountPercent}%
            </span>
          ) : null}

          {!isSoldOut && (
            <button
              type="button"
              onClick={handleQuickAdd}
              aria-label={`Add ${product.name} to cart`}
              title="Quick add to cart"
              className={cn(
                "absolute bottom-2.5 right-2.5 z-20 flex size-10 items-center justify-center rounded-full border border-foreground bg-background text-foreground shadow-sm transition-all duration-300 group-hover:bg-primary group-hover:shadow-brutal-sm hover:bg-primary hover:shadow-brutal-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 active:translate-y-px",
                justAdded && "bg-primary shadow-brutal-sm"
              )}
            >
              {justAdded ? (
                <Check className="size-4" aria-hidden />
              ) : (
                <ShoppingBag className="size-4" aria-hidden />
              )}
            </button>
          )}

          {isSoldOut && (
            <>
              <span
                className="absolute inset-0 z-10 bg-background/60 backdrop-blur-[1px]"
                aria-hidden
              />
              <span className="absolute left-1/2 top-1/2 z-20 -translate-x-1/2 -translate-y-1/2 border border-foreground bg-foreground px-4 py-2 text-[10px] font-extrabold uppercase tracking-[0.16em] text-background shadow-brutal-sm">
                Sold out
              </span>
            </>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4">
        {meta.length > 0 && (
          <p className="flex min-w-0 items-center gap-1.5 truncate text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
            {meta.map((item, index) => (
              <React.Fragment key={item}>
                {index > 0 && (
                  <span
                    className="size-0.5 shrink-0 rounded-full bg-border"
                    aria-hidden
                  />
                )}
                <span className="truncate">{item}</span>
              </React.Fragment>
            ))}
          </p>
        )}

        <h3 className="mt-1.5 line-clamp-2 font-heading text-[15px] font-bold leading-snug tracking-tight">
          <Link
            href={`/products/${product.slug}`}
            className="decoration-primary decoration-2 underline-offset-4 transition-colors hover:underline after:absolute after:inset-0 after:z-10"
          >
            {product.name}
          </Link>
        </h3>

        <div className="mt-auto flex flex-wrap items-end justify-between gap-x-3 gap-y-1.5 pt-4">
          <div className="flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <span className="font-heading text-[17px] font-extrabold tabular-nums">
              {formatPrice(priceNum, currency)}
            </span>
            {compareNum && compareNum > priceNum && (
              <span className="text-xs text-muted-foreground line-through tabular-nums">
                {formatPrice(compareNum, currency)}
              </span>
            )}
          </div>

          {isLowStock && (
            <span className="inline-flex shrink-0 items-center gap-1.5 pb-0.5 text-[10px] font-bold uppercase tracking-[0.1em] text-muted-foreground">
              <span className="size-1.5 rounded-full bg-primary" aria-hidden />
              Only {product.stock} left
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
