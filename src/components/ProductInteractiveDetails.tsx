"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ChevronRight,
  Minus,
  Plus,
  RefreshCw,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import { formatPrice } from "@/lib/currency";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { cn } from "@/lib/utils";

interface Variant {
  id: string;
  name: string;
  sku: string;
  priceDelta: unknown;
  stock: number;
}

interface Review {
  id: string;
  rating: number;
  comment: string;
  createdAt: string | Date;
  user: { name: string };
}

interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: unknown;
  compareAtPrice: unknown;
  images: unknown;
  brand: string | null;
  stock: number;
  category: { name: string; slug: string };
  variants: Variant[];
  reviews: Review[];
}

export default function ProductInteractiveDetails({ product }: { product: Product }) {
  const { currency } = useAuth();
  const router = useRouter();

  const imagesList = useMemo<string[]>(() => {
    try {
      if (typeof product.images === "string") return JSON.parse(product.images);
      if (Array.isArray(product.images)) return product.images as string[];
    } catch {
      // Ignore malformed image data.
    }
    return [];
  }, [product.images]);

  const fallbackImage =
    "https://placehold.co/800x800/f7f8fa/5f6b7a?text=" + encodeURIComponent(product.name.slice(0, 24));

  const [activeImage, setActiveImage] = useState(imagesList[0] || fallbackImage);
  const [selectedVariant, setSelectedVariant] = useState<Variant | null>(
    product.variants[0] || null
  );
  const [quantity, setQuantity] = useState(1);
  const [addedToCart, setAddedToCart] = useState(false);

  const basePrice = parseFloat(String(product.price));
  const variantPriceDelta = selectedVariant ? parseFloat(String(selectedVariant.priceDelta)) : 0;
  const unitPrice = basePrice + variantPriceDelta;
  const compareBase = product.compareAtPrice ? parseFloat(String(product.compareAtPrice)) : null;
  const comparePrice = compareBase ? compareBase + variantPriceDelta : null;
  const activeStock = selectedVariant ? selectedVariant.stock : product.stock;
  const isOutOfStock = activeStock <= 0;
  const discountPercent =
    comparePrice && comparePrice > unitPrice
      ? Math.round(((comparePrice - unitPrice) / comparePrice) * 100)
      : null;

  const ratingAverage = product.reviews.length
    ? product.reviews.reduce((sum, review) => sum + review.rating, 0) / product.reviews.length
    : 0;

  const ratingDistribution = [5, 4, 3, 2, 1].map((star) => ({
    star,
    count: product.reviews.filter((review) => review.rating === star).length,
  }));

  const addToCart = () => {
    if (isOutOfStock) return;

    try {
      const cartData = localStorage.getItem("ismailstore_cart");
      const cart = cartData ? JSON.parse(cartData) : [];

      const cartItem = {
        productId: product.id,
        variantId: selectedVariant?.id || null,
        name: product.name,
        slug: product.slug,
        image: activeImage,
        price: unitPrice,
        quantity,
        variantName: selectedVariant?.name || null,
        sku: selectedVariant?.sku || product.id.substring(0, 8).toUpperCase(),
        maxStock: activeStock,
      };

      const existingIndex = cart.findIndex(
        (item: { productId: string; variantId: string | null }) =>
          item.productId === cartItem.productId && item.variantId === cartItem.variantId
      );

      if (existingIndex > -1) {
        cart[existingIndex].quantity = Math.min(
          cart[existingIndex].quantity + quantity,
          activeStock
        );
      } else {
        cart.push(cartItem);
      }

      localStorage.setItem("ismailstore_cart", JSON.stringify(cart));
      window.dispatchEvent(new Event("cart-updated"));
      setAddedToCart(true);
      toast.success("Added to cart", {
        description: `${product.name}${selectedVariant ? ` · ${selectedVariant.name}` : ""}`,
      });
      window.setTimeout(() => setAddedToCart(false), 2000);
    } catch {
      toast.error("Could not add this item to your cart.");
    }
  };

  const buyNow = () => {
    addToCart();
    router.push("/cart");
  };

  return (
    <div className="pb-24 lg:pb-0">
      <div className="container-page py-6 sm:py-8">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Link href="/" className="transition-colors hover:text-foreground">
            Home
          </Link>
          <ChevronRight className="size-3" />
          <Link
            href={`/shop?category=${encodeURIComponent(product.category.slug)}#catalog`}
            className="transition-colors hover:text-foreground"
          >
            {product.category.name}
          </Link>
          <ChevronRight className="size-3" />
          <span className="line-clamp-1 text-foreground">{product.name}</span>
        </nav>

        <div className="mt-5 grid gap-10 lg:grid-cols-2 lg:gap-14">
          {/* Gallery */}
          <div className="space-y-3">
            <div className="relative aspect-square overflow-hidden rounded-xl border border-foreground bg-surface">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={activeImage}
                alt={product.name}
                className="h-full w-full object-contain p-6"
                onError={(event) => {
                  (event.target as HTMLImageElement).src = fallbackImage;
                }}
              />
              {discountPercent ? (
                <Badge className="absolute left-4 top-4 px-2.5 shadow-brutal-sm">
                  Save {discountPercent}%
                </Badge>
              ) : null}
            </div>

            {imagesList.length > 1 && (
              <div className="grid grid-cols-5 gap-2">
                {imagesList.map((image, index) => (
                  <button
                    key={`${image}-${index}`}
                    type="button"
                    onClick={() => setActiveImage(image)}
                    aria-label={`View image ${index + 1}`}
                    className={cn(
                      "aspect-square overflow-hidden rounded-md border bg-surface transition-colors",
                      activeImage === image
                        ? "border-2 border-foreground"
                        : "border-foreground/25 hover:border-foreground/60"
                    )}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={image} alt="" className="h-full w-full object-contain p-1.5" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Details */}
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium uppercase tracking-[0.12em] text-muted-foreground">
              {product.brand && <span>{product.brand}</span>}
              {product.brand && <span className="text-border">•</span>}
              <Link
                href={`/shop?category=${encodeURIComponent(product.category.slug)}#catalog`}
                className="hover:text-foreground"
              >
                {product.category.name}
              </Link>
            </div>

            <h1 className="mt-3 text-h1 font-extrabold leading-tight tracking-tight">
              {product.name}
            </h1>

            {product.reviews.length > 0 && (
              <div className="mt-3 flex items-center gap-2 text-sm">
                <div className="flex items-center gap-0.5 text-foreground">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={cn(
                        "size-3.5",
                        star <= Math.round(ratingAverage) ? "fill-current" : "fill-muted text-muted"
                      )}
                    />
                  ))}
                </div>
                <span className="font-bold">{ratingAverage.toFixed(1)}</span>
                <span className="text-muted-foreground">
                  ({product.reviews.length} {product.reviews.length === 1 ? "review" : "reviews"})
                </span>
              </div>
            )}

            <div className="mt-5 flex flex-wrap items-baseline gap-3">
              <span className="text-3xl font-extrabold tracking-tight tabular-nums">
                {formatPrice(unitPrice, currency)}
              </span>
              {comparePrice && comparePrice > unitPrice && (
                <span className="text-sm text-muted-foreground line-through tabular-nums">
                  {formatPrice(comparePrice, currency)}
                </span>
              )}
              {discountPercent ? (
                <Badge>
                  Save {discountPercent}%
                </Badge>
              ) : null}
            </div>

            <p className="mt-1.5 text-xs text-muted-foreground">
              Tax included where applicable. Shipping calculated at checkout.
            </p>

            <div className="mt-6">
              {isOutOfStock ? (
                <Badge variant="outline" className="border-foreground/30 bg-muted text-muted-foreground">
                  Out of stock
                </Badge>
              ) : activeStock <= 5 ? (
                <Badge variant="outline" className="border-warning/40 bg-warning/10 text-warning">
                  Only {activeStock} left in stock
                </Badge>
              ) : (
                <Badge variant="outline" className="border-success/40 bg-success/10 text-success">
                  In stock
                </Badge>
              )}
            </div>

            <p className="mt-5 line-clamp-3 whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
              {product.description}
            </p>

            {product.variants.length > 0 && (
              <div className="mt-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-bold">Choose an option</h2>
                  <span className="text-xs text-muted-foreground">
                    {selectedVariant?.name}
                  </span>
                </div>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {product.variants.map((variant) => {
                    const delta = parseFloat(String(variant.priceDelta));
                    const isSelected = selectedVariant?.id === variant.id;
                    const disabled = variant.stock <= 0;
                    return (
                      <button
                        key={variant.id}
                        type="button"
                        disabled={disabled}
                        onClick={() => {
                          setSelectedVariant(variant);
                          setQuantity(1);
                        }}
                        className={cn(
                          "rounded-md border px-3 py-2 text-sm font-medium transition-colors",
                          isSelected
                            ? "border-foreground bg-foreground text-background"
                            : "border-foreground/30 bg-background text-foreground hover:border-foreground",
                          disabled && "cursor-not-allowed opacity-40 line-through"
                        )}
                      >
                        {variant.name}
                        {delta > 0 && (
                          <span className="ml-1.5 text-xs opacity-70">
                            +{formatPrice(delta, currency)}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <div className="flex h-12 w-full items-center justify-between rounded-lg border border-foreground/30 bg-background px-2 sm:w-32">
                <button
                  type="button"
                  onClick={() => setQuantity((value) => Math.max(1, value - 1))}
                  disabled={isOutOfStock || quantity <= 1}
                  className="flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-30"
                  aria-label="Decrease quantity"
                >
                  <Minus className="size-4" />
                </button>
                <span className="text-sm font-bold tabular-nums">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((value) => Math.min(activeStock, value + 1))}
                  disabled={isOutOfStock || quantity >= activeStock}
                  className="flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-30"
                  aria-label="Increase quantity"
                >
                  <Plus className="size-4" />
                </button>
              </div>

              <Button
                type="button"
                onClick={addToCart}
                disabled={isOutOfStock}
                size="lg"
                className="h-12 flex-1 text-sm"
              >
                <ShoppingBag />
                {isOutOfStock ? "Out of stock" : addedToCart ? "Added to cart" : "Add to cart"}
              </Button>

              <Button
                type="button"
                onClick={buyNow}
                disabled={isOutOfStock}
                variant="outline"
                size="lg"
                className="h-12 flex-1 text-sm"
              >
                Buy now
              </Button>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-3 rounded-xl border border-foreground/15 bg-surface p-4 text-xs sm:grid-cols-3">
              <div className="flex items-start gap-2.5">
                <Truck className="mt-0.5 size-4 shrink-0 text-primary-foreground" />
                <div>
                  <p className="font-bold">Fast delivery</p>
                  <p className="mt-0.5 text-muted-foreground">Free over $50</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <RefreshCw className="mt-0.5 size-4 shrink-0" />
                <div>
                  <p className="font-bold">Easy returns</p>
                  <p className="mt-0.5 text-muted-foreground">Within 30 days</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="mt-0.5 size-4 shrink-0" />
                <div>
                  <p className="font-bold">Secure payment</p>
                  <p className="mt-0.5 text-muted-foreground">Protected checkout</p>
                </div>
              </div>
            </div>

            <Accordion className="mt-6 border-t border-foreground/15">
              <AccordionItem value="description">
                <AccordionTrigger>Product description</AccordionTrigger>
                <AccordionContent>
                  <p className="whitespace-pre-line leading-relaxed text-muted-foreground">
                    {product.description}
                  </p>
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="shipping">
                <AccordionTrigger>Shipping &amp; delivery</AccordionTrigger>
                <AccordionContent>
                  <p className="leading-relaxed text-muted-foreground">
                    Orders ship within 1–2 business days. Standard delivery takes 3–5 business
                    days. Free standard shipping applies to orders over $50.
                  </p>
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="returns">
                <AccordionTrigger>Returns &amp; refunds</AccordionTrigger>
                <AccordionContent>
                  <p className="leading-relaxed text-muted-foreground">
                    Return unused items in their original packaging within 30 days for a full
                    refund. See our{" "}
                    <Link href="/cancellation-returns">returns policy</Link> for details.
                  </p>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </div>
        </div>

        <Separator className="my-12" />

        {/* Reviews */}
        <section aria-labelledby="reviews-heading">
          <div className="flex flex-col gap-1">
            <p className="eyebrow">Customer feedback</p>
            <h2 id="reviews-heading" className="text-h2 font-extrabold tracking-tight">
              Reviews
            </h2>
          </div>

          {product.reviews.length > 0 ? (
            <div className="mt-7 grid gap-10 lg:grid-cols-[260px_1fr]">
              <div className="rounded-xl border border-foreground bg-surface p-5">
                <div className="flex items-end gap-2">
                  <span className="text-4xl font-extrabold tracking-tight">
                    {ratingAverage.toFixed(1)}
                  </span>
                  <span className="pb-1 text-sm text-muted-foreground">out of 5</span>
                </div>
                <div className="mt-2 flex items-center gap-0.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={cn(
                        "size-4",
                        star <= Math.round(ratingAverage) ? "fill-current" : "fill-muted text-muted"
                      )}
                    />
                  ))}
                </div>
                <p className="mt-2 text-xs text-muted-foreground">
                  Based on {product.reviews.length} verified{" "}
                  {product.reviews.length === 1 ? "review" : "reviews"}
                </p>

                <div className="mt-5 space-y-2">
                  {ratingDistribution.map((row) => (
                    <div key={row.star} className="flex items-center gap-2 text-xs">
                      <span className="w-3 tabular-nums text-muted-foreground">{row.star}</span>
                      <Star className="size-3 fill-current text-muted-foreground" />
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                        <div
                          className="h-full rounded-full bg-primary"
                          style={{
                            width: `${
                              product.reviews.length
                                ? (row.count / product.reviews.length) * 100
                                : 0
                            }%`,
                          }}
                        />
                      </div>
                      <span className="w-4 text-right tabular-nums text-muted-foreground">
                        {row.count}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="divide-y divide-foreground/10">
                {product.reviews.map((review) => (
                  <article key={review.id} className="py-6 first:pt-0 last:pb-0">
                    <div className="flex items-center gap-3">
                      <span className="flex size-9 items-center justify-center rounded-md border border-foreground/30 bg-muted text-xs font-bold">
                        {review.user.name.slice(0, 1).toUpperCase()}
                      </span>
                      <div>
                        <p className="text-sm font-bold">{review.user.name}</p>
                        <div className="mt-0.5 flex items-center gap-2 text-xs text-muted-foreground">
                          <div className="flex items-center gap-0.5">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <Star
                                key={star}
                                className={cn(
                                  "size-3",
                                  star <= review.rating
                                    ? "fill-current text-foreground"
                                    : "fill-muted text-muted"
                                )}
                              />
                            ))}
                          </div>
                          <span>·</span>
                          <span>
                            {new Date(review.createdAt).toLocaleDateString(undefined, {
                              year: "numeric",
                              month: "short",
                              day: "numeric",
                            })}
                          </span>
                        </div>
                      </div>
                    </div>
                    <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                      {review.comment}
                    </p>
                  </article>
                ))}
              </div>
            </div>
          ) : (
            <div className="mt-7 flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-foreground/30 px-6 py-16 text-center">
              <span className="mb-4 flex size-11 items-center justify-center rounded-md border border-foreground bg-primary text-primary-foreground">
                <Star className="size-5" />
              </span>
              <h3 className="text-base font-bold">No reviews yet</h3>
              <p className="mt-1.5 max-w-sm text-sm text-muted-foreground">
                This product has not been reviewed. Check back soon to see what customers think.
              </p>
            </div>
          )}
        </section>

        <div className="mt-10">
          <Link
            href="/shop"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="size-4" /> Back to all products
          </Link>
        </div>
      </div>

      {/* Sticky mobile add-to-cart */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t bg-background/95 p-3 backdrop-blur lg:hidden">
        <div className="container-page flex items-center gap-3 px-0">
          <div className="min-w-0">
            <p className="truncate text-xs text-muted-foreground">{product.name}</p>
            <p className="text-base font-semibold tabular-nums">
              {formatPrice(unitPrice, currency)}
            </p>
          </div>
          <Button
            type="button"
            onClick={addToCart}
            disabled={isOutOfStock}
            className="ml-auto h-11 rounded-lg px-5"
          >
            <ShoppingBag /> {isOutOfStock ? "Out of stock" : "Add to cart"}
          </Button>
        </div>
      </div>
    </div>
  );
}
