"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { formatPrice } from "@/lib/currency";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { CartSkeleton } from "@/components/skeletons/account";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  ArrowRight,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Trash2,
  Truck,
} from "lucide-react";

interface CartItem {
  productId: string;
  variantId?: string | null;
  name: string;
  slug?: string;
  brand?: string;
  image: string;
  price: number;
  quantity: number;
  variantName?: string | null;
  maxStock?: number;
}

export default function CartPage() {
  const { currency } = useAuth();
  const [cart, setCart] = useState<CartItem[]>([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    try {
      setCart(JSON.parse(localStorage.getItem("ismailstore_cart") || "[]"));
    } catch {
      setCart([]);
    }
  }, []);

  const saveCart = (newCart: CartItem[]) => {
    setCart(newCart);
    localStorage.setItem("ismailstore_cart", JSON.stringify(newCart));
    window.dispatchEvent(new Event("cart-updated"));
    window.dispatchEvent(new Event("storage"));
  };

  const updateQuantity = (index: number, delta: number) => {
    const updated = [...cart];
    const item = updated[index];
    const next = item.quantity + delta;
    const max = item.maxStock || 99;

    if (next <= 0) {
      updated.splice(index, 1);
    } else {
      updated[index].quantity = Math.min(next, max);
    }
    saveCart(updated);
  };

  const removeItem = (index: number) => {
    const updated = [...cart];
    updated.splice(index, 1);
    saveCart(updated);
  };

  if (!mounted) {
    return (
      <div className="flex min-h-screen flex-col">
        <Header />
        <CartSkeleton />
        <Footer />
      </div>
    );
  }

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const tax = subtotal * 0.08;
  const shipping = subtotal > 50 || subtotal === 0 ? 0 : 4.99;
  const total = subtotal + tax + shipping;
  const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const freeShippingRemaining = Math.max(0, 50 - subtotal);
  const freeShippingProgress = Math.min(100, (subtotal / 50) * 100);

  return (
    <div className="flex min-h-screen flex-col">
      <Header />

      <main className="container-page flex-grow py-10 sm:py-14">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Your bag</p>
            <h1 className="mt-2 text-h1 font-extrabold tracking-tight">Shopping cart</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              {itemCount} {itemCount === 1 ? "item" : "items"}
            </p>
          </div>
          <Button render={<Link href="/shop" />} nativeButton={false} variant="outline">
            Continue shopping
          </Button>
        </div>

        {cart.length === 0 ? (
          <div className="mt-10 flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-foreground/30 bg-surface px-6 py-20 text-center">
            <span className="mb-5 flex size-14 items-center justify-center rounded-md border border-foreground bg-primary text-primary-foreground">
              <ShoppingBag className="size-6" />
            </span>
            <h2 className="text-xl font-extrabold">Your cart is empty</h2>
            <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
              Browse the collection and add something you love. Items you add will appear here.
            </p>
            <Button render={<Link href="/shop" />} nativeButton={false} size="lg" className="mt-6 px-5">
              Start shopping <ArrowRight />
            </Button>
          </div>
        ) : (
          <div className="mt-8 grid items-start gap-8 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-8">
              {/* Free shipping progress */}
              <div className="rounded-xl border border-foreground bg-surface p-4">
                <div className="flex items-center gap-3 text-sm">
                  <span className="flex size-9 items-center justify-center rounded-md border border-foreground bg-primary text-primary-foreground">
                    <Truck className="size-4" />
                  </span>
                  <p className="text-muted-foreground">
                    {freeShippingRemaining > 0 ? (
                      <>
                        You&apos;re{" "}
                        <span className="font-bold text-foreground">
                          {formatPrice(freeShippingRemaining, currency)}
                        </span>{" "}
                        away from free shipping.
                      </>
                    ) : (
                      <span className="font-bold text-success">
                        You&apos;ve unlocked free shipping.
                      </span>
                    )}
                  </p>
                </div>
                <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-foreground/10">
                  <div
                    className="h-full rounded-full bg-primary transition-all"
                    style={{ width: `${freeShippingProgress}%` }}
                  />
                </div>
              </div>

              <div className="divide-y divide-foreground/10 rounded-xl border border-foreground bg-card">
                {cart.map((item, index) => (
                  <div
                    key={`${item.productId}-${item.variantId || "base"}`}
                    className="flex gap-4 p-4 sm:p-5"
                  >
                    <Link
                      href={item.slug ? `/products/${item.slug}` : "/shop"}
                      className="relative size-24 shrink-0 overflow-hidden rounded-md border border-foreground/30 bg-surface sm:size-28"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.image || ""}
                        alt={item.name}
                        className="h-full w-full object-contain p-2"
                        onError={(event) => {
                          (event.target as HTMLImageElement).src =
                            "https://placehold.co/300x300/f7f8fa/5f6b7a?text=Item";
                        }}
                      />
                    </Link>

                    <div className="flex min-w-0 flex-1 flex-col">
                      <div className="flex items-start justify-between gap-4">
                        <div className="min-w-0">
                          {item.brand && (
                            <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
                              {item.brand}
                            </p>
                          )}
                          <h3 className="mt-0.5 text-sm font-bold leading-snug">
                            <Link
                              href={item.slug ? `/products/${item.slug}` : "/shop"}
                              className="transition-colors hover:text-link"
                            >
                              {item.name}
                            </Link>
                          </h3>
                          {item.variantName && (
                            <p className="mt-1 text-xs text-muted-foreground">
                              Option: {item.variantName}
                            </p>
                          )}
                          <p className="mt-1 text-xs text-muted-foreground">
                            {formatPrice(item.price, currency)} each
                          </p>
                        </div>
                        <p className="shrink-0 text-sm font-bold tabular-nums">
                          {formatPrice(item.price * item.quantity, currency)}
                        </p>
                      </div>

                      <div className="mt-auto flex items-center justify-between gap-3 pt-3">
                        <div className="flex h-9 items-center rounded-md border border-foreground/30 bg-background">
                          <button
                            type="button"
                            onClick={() => updateQuantity(index, -1)}
                            className="flex size-9 items-center justify-center text-muted-foreground transition-colors hover:text-foreground"
                            aria-label={`Decrease quantity of ${item.name}`}
                          >
                            <Minus className="size-3.5" />
                          </button>
                          <span className="w-8 text-center text-sm font-bold tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(index, 1)}
                            disabled={item.maxStock ? item.quantity >= item.maxStock : false}
                            className="flex size-9 items-center justify-center text-muted-foreground transition-colors hover:text-foreground disabled:opacity-30"
                            aria-label={`Increase quantity of ${item.name}`}
                          >
                            <Plus className="size-3.5" />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeItem(index)}
                          className="inline-flex items-center gap-1.5 rounded-md px-2 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                        >
                          <Trash2 className="size-3.5" />
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <aside className="lg:col-span-4 lg:sticky lg:top-40">
              <div className="rounded-xl border border-foreground bg-card p-5">
                <h2 className="text-base font-extrabold">Order summary</h2>
                <p className="mt-1 text-xs text-muted-foreground">
                  Taxes and shipping are calculated from your cart.
                </p>

                <div className="mt-5 space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span className="font-bold tabular-nums">
                      {formatPrice(subtotal, currency)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Estimated tax</span>
                    <span className="font-bold tabular-nums">{formatPrice(tax, currency)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Shipping</span>
                    {shipping === 0 ? (
                      <span className="font-bold text-success">Free</span>
                    ) : (
                      <span className="font-bold tabular-nums">
                        {formatPrice(shipping, currency)}
                      </span>
                    )}
                  </div>
                </div>

                <Separator className="my-4" />

                <div className="flex items-baseline justify-between">
                  <span className="font-bold">Total</span>
                  <span className="text-xl font-extrabold tabular-nums">
                    {formatPrice(total, currency)}
                  </span>
                </div>

                <Button
                  render={<Link href="/checkout" />} nativeButton={false}
                  size="lg"
                  className="mt-5 h-11 w-full"
                >
                  Proceed to checkout <ArrowRight />
                </Button>

                <div className="mt-4 space-y-2.5 text-xs text-muted-foreground">
                  <p className="flex items-center gap-2">
                    <ShieldCheck className="size-3.5" /> Secure checkout
                  </p>
                  <p className="flex items-center gap-2">
                    <Sparkles className="size-3.5" /> Free returns within 30 days
                  </p>
                </div>
              </div>

              {freeShippingRemaining > 0 && (
                <p className="mt-3 px-1 text-center text-xs text-muted-foreground">
                  Add {formatPrice(freeShippingRemaining, currency)} more for free shipping.
                </p>
              )}
            </aside>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
