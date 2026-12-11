"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Check,
  ChevronRight,
  CreditCard,
  Landmark,
  MapPin,
  Package,
  Receipt,
  RotateCcw,
  ShoppingBag,
  Truck,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { OrdersSkeleton } from "@/components/skeletons/account";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { formatPrice } from "@/lib/currency";
import { cn } from "@/lib/utils";

interface OrderItem {
  id: string;
  nameSnapshot: string;
  priceSnapshot: number | string;
  quantity: number;
  product?: {
    images?: unknown;
    brand?: string | null;
  } | null;
}

interface ShippingAddress {
  line1: string;
  line2?: string | null;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

interface PaymentSnapshot {
  paymentMethod?: string;
  shippingAddress?: ShippingAddress | null;
}

interface Order {
  id: string;
  status: string;
  subtotal: number | string;
  tax: number | string;
  shipping: number | string;
  total: number | string;
  stripePaymentIntentId?: string | null;
  createdAt: string;
  items: OrderItem[];
}

const statusStyles: Record<string, string> = {
  PENDING: "border-warning/30 bg-warning/10 text-warning",
  PAID: "border-foreground bg-primary text-primary-foreground",
  SHIPPED: "border-foreground bg-primary text-primary-foreground",
  DELIVERED: "border-success/30 bg-success/10 text-success",
  CANCELLED: "border-destructive/30 bg-destructive/10 text-destructive",
  REFUNDED: "border-foreground/30 bg-muted text-muted-foreground",
};

const statusLabels: Record<string, string> = {
  PENDING: "Processing",
  PAID: "Confirmed",
  SHIPPED: "Shipped",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
  REFUNDED: "Refunded",
};

const filterOptions = [
  { id: "all", label: "All orders", statuses: [] as string[] },
  { id: "processing", label: "Processing", statuses: ["PENDING", "PAID"] },
  { id: "shipped", label: "Shipped", statuses: ["SHIPPED"] },
  { id: "delivered", label: "Delivered", statuses: ["DELIVERED"] },
  { id: "cancelled", label: "Cancelled", statuses: ["CANCELLED", "REFUNDED"] },
];

const timelineSteps = ["Order placed", "Confirmed", "Shipped", "Delivered"];

function completedStepCount(status: string) {
  switch (status) {
    case "DELIVERED":
      return 4;
    case "SHIPPED":
      return 3;
    case "PAID":
      return 2;
    default:
      return 1;
  }
}

function getFirstImage(images: unknown): string {
  try {
    const parsed = typeof images === "string" ? JSON.parse(images) : images;
    if (Array.isArray(parsed) && parsed.length > 0) return String(parsed[0]);
  } catch {
    // Ignore malformed image data.
  }
  return "";
}

function getSnapshot(order: Order): PaymentSnapshot {
  try {
    if (order.stripePaymentIntentId?.startsWith("{")) {
      return JSON.parse(order.stripePaymentIntentId) as PaymentSnapshot;
    }
  } catch {
    // Fall back to empty snapshot below.
  }
  return {};
}

function formatOrderDate(value: string) {
  return new Date(value).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function OrderTimeline({ status }: { status: string }) {
  const completed = completedStepCount(status);
  const isTerminated = status === "CANCELLED" || status === "REFUNDED";

  if (isTerminated) {
    return (
      <div className="flex items-center gap-2.5 rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm font-medium text-destructive">
        <RotateCcw className="size-4 shrink-0" />
        {status === "CANCELLED"
          ? "This order was cancelled. If you were charged, a refund is on its way."
          : "This order was refunded. It may take a few business days to appear on your statement."}
      </div>
    );
  }

  return (
    <div className="flex items-start">
      {timelineSteps.map((step, index) => {
        const isDone = index < completed - 1;
        const isCurrent = index === completed - 1;
        const isLast = index === timelineSteps.length - 1;

        return (
          <div key={step} className={cn("flex min-w-0 flex-1 flex-col", isLast && "flex-none")}>
            <div className="flex w-full items-center">
              <span
                className={cn(
                  "flex size-6 shrink-0 items-center justify-center rounded-full border text-[10px] font-bold transition-colors",
                  isDone || isCurrent
                    ? "border-foreground bg-foreground text-background"
                    : "border-foreground/30 bg-background text-muted-foreground"
                )}
                aria-hidden
              >
                {isDone ? <Check className="size-3" /> : index + 1}
              </span>
              {!isLast && (
                <span
                  className={cn(
                    "mx-2 h-px flex-1",
                    index < completed - 1 ? "bg-foreground" : "bg-foreground/15"
                  )}
                />
              )}
            </div>
            <span
              className={cn(
                "mt-2 truncate pr-2 text-[11px] sm:text-xs",
                isDone || isCurrent ? "font-bold text-foreground" : "text-muted-foreground"
              )}
            >
              {step}
            </span>
          </div>
        );
      })}
    </div>
  );
}

export default function OrdersPage() {
  const { user, loading, apiFetch, currency } = useAuth();
  const router = useRouter();

  const [orders, setOrders] = useState<Order[]>([]);
  const [fetching, setFetching] = useState(true);
  const [activeFilter, setActiveFilter] = useState("all");

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login?callbackUrl=/orders");
    }
  }, [user, loading, router]);

  useEffect(() => {
    if (!user) return;

    let cancelled = false;

    const fetchOrders = async () => {
      try {
        const res = await apiFetch("/api/v1/orders");
        if (res.ok) {
          const data = await res.json();
          if (!cancelled) setOrders(data.orders || []);
        }
      } catch {
        // Keep the page usable if the request fails.
      } finally {
        if (!cancelled) setFetching(false);
      }
    };

    fetchOrders();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const counts = useMemo(() => {
    return filterOptions.reduce<Record<string, number>>((accumulator, option) => {
      accumulator[option.id] =
        option.id === "all"
          ? orders.length
          : orders.filter((order) => option.statuses.includes(order.status)).length;
      return accumulator;
    }, {});
  }, [orders]);

  const filteredOrders = useMemo(() => {
    const active = filterOptions.find((option) => option.id === activeFilter);
    if (!active || active.id === "all") return orders;
    return orders.filter((order) => active.statuses.includes(order.status));
  }, [orders, activeFilter]);

  if (loading || fetching || !user) {
    return (
      <div className="flex min-h-screen flex-col">
        <Header />
        <OrdersSkeleton />
        <Footer />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Header />

      <main className="container-page flex-grow py-10 sm:py-14">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow">Order history</p>
            <h1 className="mt-2 text-h1 font-extrabold tracking-tight">Your orders</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Track deliveries, review past purchases, and start a return.
            </p>
          </div>
          <Button render={<Link href="/shop" />} nativeButton={false} variant="outline">
            Continue shopping <ArrowRight />
          </Button>
        </div>

        {orders.length === 0 ? (
          <div className="mt-10 flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-foreground/30 bg-surface px-6 py-20 text-center">
            <span className="mb-5 flex size-14 items-center justify-center rounded-md border border-foreground bg-primary text-primary-foreground">
              <ShoppingBag className="size-6" />
            </span>
            <h2 className="text-xl font-extrabold">No orders yet</h2>
            <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
              When you place an order it will show up here with delivery updates and receipts.
            </p>
            <Button render={<Link href="/shop" />} nativeButton={false} size="lg" className="mt-6 px-5">
              Start shopping <ArrowRight />
            </Button>
          </div>
        ) : (
          <>
            {/* Filters */}
            <div className="no-scrollbar mt-8 flex items-center gap-1.5 overflow-x-auto">
              {filterOptions.map((option) => {
                const active = activeFilter === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => setActiveFilter(option.id)}
                    aria-pressed={active}
                    className={cn(
                      "inline-flex shrink-0 items-center gap-2 rounded-md border px-3.5 py-1.5 text-xs font-bold transition-colors",
                      active
                        ? "border-foreground bg-foreground text-background"
                        : "border-foreground/30 bg-background text-muted-foreground hover:border-foreground hover:text-foreground"
                    )}
                  >
                    {option.label}
                    <span
                      className={cn(
                        "rounded-sm px-1.5 py-0.5 text-[10px] font-bold tabular-nums",
                        active ? "bg-background/20 text-background" : "bg-muted text-muted-foreground"
                      )}
                    >
                      {counts[option.id] ?? 0}
                    </span>
                  </button>
                );
              })}
            </div>

            {filteredOrders.length === 0 ? (
              <div className="mt-8 flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-foreground/30 px-6 py-16 text-center">
                <span className="mb-4 flex size-11 items-center justify-center rounded-md border border-foreground bg-primary text-primary-foreground">
                  <Package className="size-5" />
                </span>
                <h2 className="text-base font-bold">No orders in this status</h2>
                <p className="mt-1.5 max-w-sm text-sm text-muted-foreground">
                  Try another filter to see the rest of your order history.
                </p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="mt-5"
                  onClick={() => setActiveFilter("all")}
                >
                  Show all orders
                </Button>
              </div>
            ) : (
              <div className="mt-6 space-y-5">
                {filteredOrders.map((order) => {
                  const snapshot = getSnapshot(order);
                  const address = snapshot.shippingAddress;
                  const paymentLabel =
                    snapshot.paymentMethod === "COD"
                      ? "Cash on delivery"
                      : snapshot.paymentMethod === "CARD"
                        ? "Card payment (demo)"
                        : "Payment recorded";
                  const itemCount = order.items.reduce((sum, item) => sum + item.quantity, 0);
                  const statusLabel = statusLabels[order.status] || order.status;
                  const statusClass =
                    statusStyles[order.status] || "border-foreground/30 bg-muted text-muted-foreground";
                  const subtotal = Number(order.subtotal);
                  const tax = Number(order.tax);
                  const shipping = Number(order.shipping);
                  const total = Number(order.total);

                  return (
                    <article
                      key={order.id}
                      className="overflow-hidden rounded-xl border border-foreground bg-card"
                    >
                      {/* Order header */}
                      <header className="flex flex-wrap items-start justify-between gap-4 border-b border-foreground/15 bg-surface/60 px-5 py-4">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <Badge
                              variant="outline"
                              className={cn("rounded-sm font-bold", statusClass)}
                            >
                              <span
                                className={cn(
                                  "size-1.5 rounded-full",
                                  order.status === "DELIVERED"
                                    ? "bg-success"
                                    : order.status === "CANCELLED"
                                      ? "bg-destructive"
                                      : order.status === "PENDING"
                                        ? "bg-warning"
                                        : "bg-current"
                                )}
                              />
                              {statusLabel}
                            </Badge>
                            <span className="text-xs text-muted-foreground">
                              {itemCount} {itemCount === 1 ? "item" : "items"}
                            </span>
                          </div>
                          <p className="text-sm font-bold">
                            Order{" "}
                            <span className="font-mono text-[13px]">
                              #{order.id.slice(0, 8).toUpperCase()}
                            </span>
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Placed on {formatOrderDate(order.createdAt)}
                          </p>
                        </div>

                        <div className="text-right">
                          <p className="text-xs text-muted-foreground">Order total</p>
                          <p className="mt-0.5 text-lg font-extrabold tabular-nums">
                            {formatPrice(total, currency)}
                          </p>
                        </div>
                      </header>

                      <div className="space-y-6 px-5 py-5">
                        <OrderTimeline status={order.status} />

                        {/* Items */}
                        <ul className="divide-y divide-foreground/10">
                          {order.items.map((item) => {
                            const image = getFirstImage(item.product?.images);
                            const lineTotal = Number(item.priceSnapshot) * item.quantity;

                            return (
                              <li key={item.id} className="flex gap-4 py-3 first:pt-0 last:pb-0">
                                <div className="relative size-16 shrink-0 overflow-hidden rounded-md border border-foreground/30 bg-surface">
                                  {image ? (
                                    // eslint-disable-next-line @next/next/no-img-element
                                    <img
                                      src={image}
                                      alt={item.nameSnapshot}
                                      className="h-full w-full object-contain p-1.5"
                                      onError={(event) => {
                                        (event.target as HTMLImageElement).src =
                                          "https://placehold.co/200x200/f7f8fa/5f6b7a?text=Item";
                                      }}
                                    />
                                  ) : (
                                    <span className="flex h-full items-center justify-center text-muted-foreground">
                                      <Package className="size-5" />
                                    </span>
                                  )}
                                </div>

                                <div className="flex min-w-0 flex-1 items-start justify-between gap-4">
                                  <div className="min-w-0">
                                    {item.product?.brand && (
                                      <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
                                        {item.product.brand}
                                      </p>
                                    )}
                                    <p className="mt-0.5 line-clamp-2 text-sm font-bold leading-snug">
                                      {item.nameSnapshot}
                                    </p>
                                    <p className="mt-1 text-xs text-muted-foreground">
                                      {formatPrice(Number(item.priceSnapshot), currency)} ×{" "}
                                      {item.quantity}
                                    </p>
                                  </div>
                                  <p className="shrink-0 text-sm font-bold tabular-nums">
                                    {formatPrice(lineTotal, currency)}
                                  </p>
                                </div>
                              </li>
                            );
                          })}
                        </ul>

                        {/* Address, payment, totals */}
                        <div className="grid gap-4 rounded-lg border border-foreground/15 bg-surface/60 p-4 text-sm sm:grid-cols-2 lg:grid-cols-3">
                          <div className="flex items-start gap-2.5">
                            <MapPin className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                            <div className="min-w-0">
                              <p className="text-xs font-medium uppercase tracking-[0.12em] text-muted-foreground">
                                Ship to
                              </p>
                              {address ? (
                                <div className="mt-1.5 space-y-0.5 leading-relaxed text-muted-foreground">
                                  <p className="font-medium text-foreground">{address.line1}</p>
                                  {address.line2 && <p>{address.line2}</p>}
                                  <p>
                                    {address.city}, {address.state} {address.postalCode}
                                  </p>
                                  <p className="text-xs">{address.country}</p>
                                </div>
                              ) : (
                                <p className="mt-1.5 text-muted-foreground">{user.name}</p>
                              )}
                            </div>
                          </div>

                          <div className="flex items-start gap-2.5">
                            {snapshot.paymentMethod === "COD" ? (
                              <Landmark className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                            ) : (
                              <CreditCard className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                            )}
                            <div>
                              <p className="text-xs font-medium uppercase tracking-[0.12em] text-muted-foreground">
                                Payment
                              </p>
                              <p className="mt-1.5 font-medium">{paymentLabel}</p>
                              <p className="mt-0.5 text-xs text-muted-foreground">
                                {order.status === "DELIVERED" || order.status === "SHIPPED"
                                  ? "Payment completed"
                                  : "No real payment was processed in this demo store."}
                              </p>
                            </div>
                          </div>

                          <div className="sm:col-span-2 lg:col-span-1">
                            <p className="text-xs font-medium uppercase tracking-[0.12em] text-muted-foreground">
                              Summary
                            </p>
                            <div className="mt-2 space-y-1.5 text-xs">
                              <div className="flex justify-between">
                                <span className="text-muted-foreground">Subtotal</span>
                                <span className="tabular-nums">{formatPrice(subtotal, currency)}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-muted-foreground">Tax</span>
                                <span className="tabular-nums">{formatPrice(tax, currency)}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-muted-foreground">Shipping</span>
                                <span className={cn("tabular-nums", shipping === 0 && "text-success")}>
                                  {shipping === 0 ? "Free" : formatPrice(shipping, currency)}
                                </span>
                              </div>
                              <Separator className="my-1.5" />
                              <div className="flex justify-between text-sm">
                                <span className="font-medium">Total</span>
                                <span className="font-semibold tabular-nums">
                                  {formatPrice(total, currency)}
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>

                      <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-foreground/15 px-5 py-3.5">
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
                          <Link
                            href="/cancellation-returns"
                            className="inline-flex items-center gap-1.5 font-medium text-muted-foreground transition-colors hover:text-foreground"
                          >
                            <RotateCcw className="size-3.5" /> Return or cancel
                          </Link>
                          <Link
                            href="/contact-us"
                            className="inline-flex items-center gap-1.5 text-muted-foreground transition-colors hover:text-foreground"
                          >
                            <Receipt className="size-3.5" /> Get help with this order
                          </Link>
                        </div>
                        <Link
                          href="/shop"
                          className="inline-flex items-center gap-1 text-xs font-bold text-link hover:underline"
                        >
                          Buy these again <ChevronRight className="size-3.5" />
                        </Link>
                      </footer>
                    </article>
                  );
                })}
              </div>
            )}

            <div className="mt-8 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-foreground bg-surface px-5 py-4 text-xs text-muted-foreground">
              <p className="inline-flex items-center gap-2">
                <Truck className="size-4" /> Delivery updates appear here as your orders move.
              </p>
              <Link href="/shipping" className="font-medium text-foreground hover:underline">
                Shipping policy
              </Link>
            </div>
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}
