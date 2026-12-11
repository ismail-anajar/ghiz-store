"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import {
  Check,
  CheckCircle2,
  CreditCard,
  Landmark,
  Loader2,
  MapPin,
  Plus,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { CheckoutSkeleton } from "@/components/skeletons/account";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Separator } from "@/components/ui/separator";
import { formatPrice } from "@/lib/currency";
import { addressSchema, type AddressInput } from "@/lib/validations/address";
import { cn } from "@/lib/utils";

interface Address {
  id: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  isDefault: boolean;
}

interface CartItem {
  productId: string;
  variantId?: string;
  name: string;
  brand?: string;
  image: string;
  price: number;
  quantity: number;
  variantName?: string;
}

const paymentOptions = [
  {
    id: "COD",
    title: "Cash on delivery",
    description: "Pay when your order arrives",
    icon: Landmark,
  },
  {
    id: "CARD",
    title: "Credit or debit card",
    description: "Demo checkout — no card details collected",
    icon: CreditCard,
  },
];

export default function CheckoutPage() {
  const { user, loading, apiFetch, currency } = useAuth();
  const router = useRouter();

  const [cart, setCart] = useState<CartItem[]>([]);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("COD");
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [addressError, setAddressError] = useState<string | null>(null);
  const [orderError, setOrderError] = useState<string | null>(null);
  const [placingOrder, setPlacingOrder] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<AddressInput>({
    resolver: zodResolver(addressSchema),
    defaultValues: {
      line1: "",
      line2: "",
      city: "",
      state: "",
      postalCode: "",
      country: "India",
      isDefault: false,
    },
    mode: "onBlur",
  });

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login?callbackUrl=/checkout");
    }
  }, [user, loading, router]);

  useEffect(() => {
    try {
      const parsed = JSON.parse(localStorage.getItem("ismailstore_cart") || "[]");
      if (parsed.length === 0) {
        router.push("/cart");
      } else {
        setCart(parsed);
      }
    } catch {
      router.push("/cart");
    }
  }, [router]);

  useEffect(() => {
    if (user) fetchAddresses();
  }, [user]);

  const fetchAddresses = async () => {
    try {
      const res = await apiFetch("/api/v1/addresses");
      if (res.ok) {
        const data = await res.json();
        const list: Address[] = data.addresses || [];
        setAddresses(list);

        if (list.length === 0) {
          setShowAddressForm(true);
        } else {
          const defaultAddress = list.find((address) => address.isDefault);
          setSelectedAddressId(defaultAddress?.id || list[0].id);
        }
      }
    } catch {
      // Keep the form usable if addresses fail to load.
    }
  };

  const onAddAddress = handleSubmit(async (values) => {
    setAddressError(null);
    try {
      const res = await apiFetch("/api/v1/addresses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...values,
          line2: values.line2 || undefined,
          isDefault: addresses.length === 0,
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => null);
        setAddressError(data?.error?.message || "Could not save this address.");
        return;
      }

      const data = await res.json();
      reset({
        line1: "",
        line2: "",
        city: "",
        state: "",
        postalCode: "",
        country: "India",
        isDefault: false,
      });
      setShowAddressForm(false);
      await fetchAddresses();
      if (data?.address?.id) setSelectedAddressId(data.address.id);
      toast.success("Address saved");
    } catch {
      setAddressError("Network error. Please try again.");
    }
  });

  const handlePlaceOrder = async () => {
    if (!selectedAddressId) {
      setOrderError("Select a delivery address before placing your order.");
      return;
    }

    setPlacingOrder(true);
    setOrderError(null);

    const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const tax = subtotal * 0.08;
    const shipping = subtotal > 50 ? 0 : 4.99;
    const total = subtotal + tax + shipping;

    try {
      const res = await apiFetch("/api/v1/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: cart.map((item) => ({
            productId: item.productId,
            variantId: item.variantId || undefined,
            price: item.price,
            quantity: item.quantity,
          })),
          addressId: selectedAddressId,
          paymentMethod,
          subtotal,
          tax,
          shipping,
          total,
        }),
      });

      if (res.ok) {
        localStorage.removeItem("ismailstore_cart");
        window.dispatchEvent(new Event("cart-updated"));
        window.dispatchEvent(new Event("storage"));
        toast.success("Order placed", { description: "You can track it from your orders page." });
        router.push("/orders");
      } else {
        const data = await res.json().catch(() => null);
        setOrderError(data?.error?.message || "Could not place your order. Please try again.");
      }
    } catch {
      setOrderError("Network error. Please try again.");
    } finally {
      setPlacingOrder(false);
    }
  };

  if (loading || !user) {
    return (
      <div className="flex min-h-screen flex-col">
        <Header />
        <CheckoutSkeleton />
        <Footer />
      </div>
    );
  }

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const tax = subtotal * 0.08;
  const shipping = subtotal > 50 ? 0 : 4.99;
  const total = subtotal + tax + shipping;

  return (
    <div className="flex min-h-screen flex-col">
      <Header />

      <main className="container-page flex-grow py-10 sm:py-14">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Secure checkout</p>
            <h1 className="mt-2 text-h1 font-extrabold tracking-tight">Checkout</h1>
            <p className="mt-2 text-sm text-panel-foreground">
              Review your delivery details and place your order.
            </p>
          </div>

          <span className="inline-flex items-center gap-1.5 text-xs text-panel-foreground">
            <ShieldCheck className="size-4" /> Encrypted and private
          </span>
        </div>

        <div className="mt-8 grid items-start gap-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-8">
            {/* 1. Address */}
            <section className="space-y-5 rounded-xl border border-foreground bg-panel p-5">
              <div className="flex items-center justify-between gap-4 border-b border-foreground/15 pb-5">
                <div className="flex items-center gap-3">
                  <span className="flex size-7 items-center justify-center rounded-md border border-foreground bg-primary text-xs font-bold text-primary-foreground">
                    1
                  </span>
                  <div>
                    <h2 className="text-sm font-bold">Delivery address</h2>
                    <p className="text-xs text-panel-foreground">
                      Where should we send your order?
                    </p>
                  </div>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setShowAddressForm((value) => !value)}
                >
                  <Plus className={cn("transition-transform", showAddressForm && "rotate-45")} />
                  {showAddressForm ? "Cancel" : "Add new"}
                </Button>
              </div>

              <div className="p-5">
                {!showAddressForm && addresses.length > 0 && (
                  <div className="grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Saved addresses">
                    {addresses.map((address) => {
                      const selected = selectedAddressId === address.id;
                      return (
                        <button
                          key={address.id}
                          type="button"
                          role="radio"
                          aria-checked={selected}
                          onClick={() => setSelectedAddressId(address.id)}
                          className={cn(
                            "relative rounded-lg border p-4 text-left text-sm transition-colors",
                            selected
                              ? "border-2 border-foreground bg-primary/10"
                              : "border-foreground/30 hover:border-foreground"
                          )}
                        >
                          <div className="flex items-start gap-3">
                            <MapPin className="mt-0.5 size-4 shrink-0 text-panel-foreground" />
                            <div className="space-y-0.5 pr-6">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-bold">{user.name}</span>
                                {address.isDefault && (
                                  <span className="rounded-sm border border-foreground bg-primary px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-primary-foreground">
                                    Default
                                  </span>
                                )}
                              </div>
                              <p className="text-panel-foreground">{address.line1}</p>
                              {address.line2 && (
                                <p className="text-panel-foreground">{address.line2}</p>
                              )}
                              <p className="text-panel-foreground">
                                {address.city}, {address.state} {address.postalCode}
                              </p>
                              <p className="text-panel-foreground">{address.country}</p>
                            </div>
                          </div>
                          {selected && (
                            <CheckCircle2 className="absolute right-3 top-3 size-4" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}

                {showAddressForm && (
                  <form onSubmit={onAddAddress} className="space-y-5">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <Field data-invalid={!!errors.line1}>
                        <FieldLabel htmlFor="line1">Street address</FieldLabel>
                        <Input
                          id="line1"
                          placeholder="123 Market Street"
                          aria-invalid={!!errors.line1}
                          {...register("line1")}
                        />
                        <FieldError>{errors.line1?.message}</FieldError>
                      </Field>

                      <Field data-invalid={!!errors.line2}>
                        <FieldLabel htmlFor="line2">Apartment, suite, etc. (optional)</FieldLabel>
                        <Input
                          id="line2"
                          placeholder="Apartment 4B"
                          aria-invalid={!!errors.line2}
                          {...register("line2")}
                        />
                        <FieldError>{errors.line2?.message}</FieldError>
                      </Field>

                      <Field data-invalid={!!errors.city}>
                        <FieldLabel htmlFor="city">City</FieldLabel>
                        <Input
                          id="city"
                          placeholder="City"
                          aria-invalid={!!errors.city}
                          {...register("city")}
                        />
                        <FieldError>{errors.city?.message}</FieldError>
                      </Field>

                      <Field data-invalid={!!errors.state}>
                        <FieldLabel htmlFor="state">State / region</FieldLabel>
                        <Input
                          id="state"
                          placeholder="State"
                          aria-invalid={!!errors.state}
                          {...register("state")}
                        />
                        <FieldError>{errors.state?.message}</FieldError>
                      </Field>

                      <Field data-invalid={!!errors.postalCode}>
                        <FieldLabel htmlFor="postalCode">Postal code</FieldLabel>
                        <Input
                          id="postalCode"
                          placeholder="123456"
                          aria-invalid={!!errors.postalCode}
                          {...register("postalCode")}
                        />
                        <FieldError>{errors.postalCode?.message}</FieldError>
                      </Field>

                      <Field data-invalid={!!errors.country}>
                        <FieldLabel htmlFor="country">Country</FieldLabel>
                        <Input
                          id="country"
                          placeholder="Country"
                          aria-invalid={!!errors.country}
                          {...register("country")}
                        />
                        <FieldError>{errors.country?.message}</FieldError>
                      </Field>
                    </div>

                    {addressError && (
                      <p className="text-sm text-destructive" role="alert">
                        {addressError}
                      </p>
                    )}

                    <Button type="submit" disabled={isSubmitting} className="h-11 px-5">
                      {isSubmitting && <Loader2 className="animate-spin" />}
                      {isSubmitting ? "Saving…" : "Save address"}
                    </Button>
                  </form>
                )}

                {!showAddressForm && addresses.length === 0 && (
                  <div className="rounded-lg border border-dashed border-foreground/30 p-6 text-center">
                    <p className="text-sm text-panel-foreground">
                      No saved addresses. Add a delivery address to continue.
                    </p>
                    <Button
                      type="button"
                      onClick={() => setShowAddressForm(true)}
                      className="mt-4 px-3"
                    >
                      Add address
                    </Button>
                  </div>
                )}
              </div>
            </section>

            {/* 2. Payment */}
            <section className="space-y-4 rounded-xl border border-foreground bg-panel p-5">
              <div className="flex items-center gap-3 border-b border-foreground/15 pb-5">
                <span className="flex size-7 items-center justify-center rounded-md border border-foreground bg-primary text-xs font-bold text-primary-foreground">
                  2
                </span>
                <div>
                  <h2 className="text-sm font-bold">Payment method</h2>
                  <p className="text-xs text-panel-foreground">
                    Choose how you would like to pay.
                  </p>
                </div>
              </div>

              <div className="p-5">
                <div className="grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Payment method">
                  {paymentOptions.map((option) => {
                    const selected = paymentMethod === option.id;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() => setPaymentMethod(option.id)}
                        className={cn(
                          "flex items-start gap-3 rounded-lg border p-4 text-left transition-colors",
                          selected
                            ? "border-2 border-foreground bg-primary/10"
                            : "border-foreground/30 hover:border-foreground"
                        )}
                      >
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-md border border-foreground bg-primary text-primary-foreground">
                          <option.icon className="size-4" />
                        </span>
                        <span className="min-w-0">
                          <span className="block text-sm font-bold">{option.title}</span>
                          <span className="mt-0.5 block text-xs text-panel-foreground">
                            {option.description}
                          </span>
                        </span>
                        <span
                          className={cn(
                            "ml-auto flex size-4 shrink-0 items-center justify-center rounded-full border",
                            selected ? "border-foreground bg-foreground text-background" : "border-foreground/30"
                          )}
                        >
                          {selected && <Check className="size-3" />}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <p className="mt-4 flex items-center gap-2 text-xs text-panel-foreground">
                  <Landmark className="size-3.5" /> This is a demo checkout. No real payment is
                  processed.
                </p>
              </div>
            </section>
          </div>

          {/* Summary */}
          <aside className="lg:col-span-4 lg:sticky lg:top-40">
            <div className="rounded-xl border border-foreground bg-panel p-5">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-extrabold">Order summary</h2>
                <span className="text-xs text-panel-foreground">
                  {cart.reduce((sum, item) => sum + item.quantity, 0)} items
                </span>
              </div>

              <div className="mt-4 max-h-56 space-y-3 overflow-y-auto pr-1">
                {cart.map((item) => (
                  <div
                    key={`${item.productId}-${item.variantId || "base"}`}
                    className="flex items-center gap-3"
                  >
                    <div className="size-12 shrink-0 overflow-hidden rounded-md border border-foreground/30">
                      <img
                        src={item.image || ""}
                        alt={item.name}
                        className="h-full w-full object-contain p-1"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-1 text-xs font-bold">{item.name}</p>
                      <p className="text-[11px] text-panel-foreground">
                        Qty {item.quantity}
                        {item.variantName ? ` · ${item.variantName}` : ""}
                      </p>
                    </div>
                    <span className="text-xs font-bold tabular-nums">
                      {formatPrice(item.price * item.quantity, currency)}
                    </span>
                  </div>
                ))}
              </div>

              <Separator className="my-4" />

              <div className="space-y-2.5 text-sm">
                <div className="flex justify-between">
                  <span className="text-panel-foreground">Subtotal</span>
                  <span className="tabular-nums">{formatPrice(subtotal, currency)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-panel-foreground">Estimated tax</span>
                  <span className="tabular-nums">{formatPrice(tax, currency)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-panel-foreground">Shipping</span>
                  {shipping === 0 ? (
                    <span className="font-bold text-success">Free</span>
                  ) : (
                    <span className="tabular-nums">{formatPrice(shipping, currency)}</span>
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

              {orderError && (
                <p className="mt-4 rounded-lg border border-destructive/20 bg-destructive/10 p-3 text-xs font-medium text-destructive" role="alert">
                  {orderError}
                </p>
              )}

              <Button
                type="button"
                onClick={handlePlaceOrder}
                disabled={placingOrder || !selectedAddressId}
                size="lg"
                className="mt-5 h-11 w-full px-5"
              >
                {placingOrder ? (
                  <>
                    <Loader2 className="animate-spin" /> Placing order…
                  </>
                ) : (
                  <>Place order · {formatPrice(total, currency)}</>
                )}
              </Button>

              <div className="mt-4 space-y-2 text-xs text-panel-foreground">
                <p className="flex items-center gap-2">
                  <Truck className="size-3.5" /> Free shipping over {formatPrice(50, currency)}
                </p>
                <p className="flex items-center gap-2">
                  <ShieldCheck className="size-3.5" /> Your information is kept private
                </p>
              </div>
            </div>
          </aside>
        </div>
      </main>

      <Footer />
    </div>
  );
}