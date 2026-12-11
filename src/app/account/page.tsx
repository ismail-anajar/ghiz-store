"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import {
  ArrowRight,
  Check,
  Loader2,
  Lock,
  MapPin,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  User as UserIcon,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { AccountSkeleton } from "@/components/skeletons/account";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { addressSchema, type AddressInput } from "@/lib/validations/address";
import {
  passwordSchema,
  profileSchema,
  type PasswordInput,
  type ProfileInput,
} from "@/lib/validations/profile";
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

export default function AccountPage() {
  const { user, loading, apiFetch, logout, updateProfile } = useAuth();
  const router = useRouter();

  const [addresses, setAddresses] = useState<Address[]>([]);
  const [fetchingAddresses, setFetchingAddresses] = useState(true);
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [addressError, setAddressError] = useState<string | null>(null);
  const [deleteAddressId, setDeleteAddressId] = useState<string | null>(null);

  const profileForm = useForm<ProfileInput>({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: "", email: "", password: "" },
  });

  const passwordForm = useForm<PasswordInput>({
    resolver: zodResolver(passwordSchema),
    defaultValues: { password: "", confirmPassword: "" },
  });

  const addressForm = useForm<AddressInput>({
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
  });

  useEffect(() => {
    if (user) {
      profileForm.reset({ name: user.name || "", email: user.email || "", password: "" });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login?callbackUrl=/account");
    }
  }, [user, loading, router]);

  const fetchAddresses = async () => {
    try {
      const res = await apiFetch("/api/v1/addresses");
      if (res.ok) {
        const data = await res.json();
        setAddresses(data.addresses || []);
      }
    } catch {
      // Keep the account page usable if addresses fail to load.
    } finally {
      setFetchingAddresses(false);
    }
  };

  useEffect(() => {
    if (user) fetchAddresses();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const onProfileSubmit = profileForm.handleSubmit(async (values) => {
    try {
      await updateProfile(values.name, values.email);
      toast.success("Profile updated");
    } catch (error) {
      profileForm.setError("root", {
        message: error instanceof Error ? error.message : "Could not update your profile.",
      });
    }
  });

  const onPasswordSubmit = passwordForm.handleSubmit(async (values) => {
    if (!user) return;
    try {
      await updateProfile(user.name, user.email, values.password);
      passwordForm.reset({ password: "", confirmPassword: "" });
      toast.success("Password updated", {
        description: "Use your new password the next time you sign in.",
      });
    } catch (error) {
      passwordForm.setError("root", {
        message: error instanceof Error ? error.message : "Could not update your password.",
      });
    }
  });

  const onAddressSubmit = addressForm.handleSubmit(async (values) => {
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

      addressForm.reset({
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
      toast.success("Address saved");
    } catch {
      setAddressError("Network error. Please try again.");
    }
  });

  const handleSetDefault = async (id: string) => {
    try {
      const res = await apiFetch(`/api/v1/addresses/${id}`, { method: "PUT" });
      if (res.ok) {
        await fetchAddresses();
        toast.success("Default address updated");
      }
    } catch {
      toast.error("Could not update the default address.");
    }
  };

  const handleDeleteAddress = async () => {
    if (!deleteAddressId) return;
    try {
      const res = await apiFetch(`/api/v1/addresses/${deleteAddressId}`, { method: "DELETE" });
      if (res.ok) {
        setDeleteAddressId(null);
        await fetchAddresses();
        toast.success("Address removed");
      }
    } catch {
      toast.error("Could not remove this address.");
    }
  };

  if (loading || !user) {
    return (
      <div className="flex min-h-screen flex-col">
        <Header />
        <AccountSkeleton />
        <Footer />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Header />

      <main className="container-page flex-grow py-10 sm:py-14">
        {/* Header */}
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <span className="flex size-14 items-center justify-center rounded-md border-2 border-foreground bg-primary text-lg font-extrabold text-primary-foreground shadow-brutal-sm">
              {user.name.slice(0, 1).toUpperCase()}
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-h2 font-extrabold tracking-tight">{user.name}</h1>
                {user.role === "ADMIN" && (
                  <Badge className="text-[10px]">
                    Admin
                  </Badge>
                )}
              </div>
              <p className="mt-0.5 text-sm text-muted-foreground">{user.email}</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {user.role === "ADMIN" && (
              <Button render={<Link href="/admin" />} nativeButton={false} variant="outline" size="sm">
                <ShieldCheck /> Admin dashboard
              </Button>
            )}
            <Button render={<Link href="/orders" />} nativeButton={false} variant="outline" size="sm">
              <ShoppingBag /> My orders
            </Button>
            <Button variant="ghost" size="sm" onClick={() => logout()}>
              Sign out
            </Button>
          </div>
        </div>

        <Tabs defaultValue="profile" className="mt-9">
          <TabsList variant="line" className="h-auto w-full justify-start gap-6 border-b border-foreground/15 p-0">
            <TabsTrigger value="profile" className="h-10 px-0">
              <UserIcon className="size-4" /> Profile
            </TabsTrigger>
            <TabsTrigger value="addresses" className="h-10 px-0">
              <MapPin className="size-4" /> Addresses
            </TabsTrigger>
            <TabsTrigger value="security" className="h-10 px-0">
              <Lock className="size-4" /> Security
            </TabsTrigger>
          </TabsList>

          {/* Profile */}
          <TabsContent value="profile" className="mt-6">
            <div className="grid gap-6 lg:grid-cols-3">
              <div className="rounded-xl border border-foreground bg-card p-6 lg:col-span-2">
                <h2 className="text-base font-extrabold">Personal information</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Update the name and email associated with your account.
                </p>

                <form onSubmit={onProfileSubmit} className="mt-6 max-w-lg space-y-5">
                  {profileForm.formState.errors.root?.message && (
                    <p className="rounded-md bg-destructive/10 p-3 text-sm text-destructive" role="alert">
                      {profileForm.formState.errors.root.message}
                    </p>
                  )}

                  <Field data-invalid={!!profileForm.formState.errors.name}>
                    <FieldLabel htmlFor="profile-name">Full name</FieldLabel>
                    <Input
                      id="profile-name"
                      className="h-11"
                      aria-invalid={!!profileForm.formState.errors.name}
                      {...profileForm.register("name")}
                    />
                    <FieldError>{profileForm.formState.errors.name?.message}</FieldError>
                  </Field>

                  <Field data-invalid={!!profileForm.formState.errors.email}>
                    <FieldLabel htmlFor="profile-email">Email address</FieldLabel>
                    <Input
                      id="profile-email"
                      type="email"
                      className="h-11"
                      aria-invalid={!!profileForm.formState.errors.email}
                      {...profileForm.register("email")}
                    />
                    <FieldError>{profileForm.formState.errors.email?.message}</FieldError>
                  </Field>

                  <Button
                    type="submit"
                    className="h-10 px-5"
                    disabled={profileForm.formState.isSubmitting}
                  >
                    {profileForm.formState.isSubmitting && <Loader2 className="animate-spin" />}
                    {profileForm.formState.isSubmitting ? "Saving…" : "Save changes"}
                  </Button>
                </form>
              </div>

              <div className="rounded-xl border border-foreground bg-surface p-6">
                <h2 className="text-base font-extrabold">Account overview</h2>
                <div className="mt-4 space-y-3 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Role</span>
                    <span className="font-medium">{user.role === "ADMIN" ? "Admin" : "Customer"}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Addresses</span>
                    <span className="font-medium">{addresses.length}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Status</span>
                    <span className="inline-flex items-center gap-1.5 font-medium text-success">
                      <span className="size-1.5 rounded-full bg-success" /> Active
                    </span>
                  </div>
                </div>
                <Separator className="my-5" />
                <Button render={<Link href="/orders" />} nativeButton={false} variant="outline" className="w-full">
                  View order history <ArrowRight />
                </Button>
              </div>
            </div>
          </TabsContent>

          {/* Addresses */}
          <TabsContent value="addresses" className="mt-6">
            <div className="rounded-xl border border-foreground bg-card">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-foreground/15 p-5">
                <div>
                  <h2 className="text-base font-extrabold">Delivery addresses</h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Save addresses to speed up checkout.
                  </p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setShowAddressForm((value) => !value)}
                >
                  <Plus className={cn("transition-transform", showAddressForm && "rotate-45")} />
                  {showAddressForm ? "Cancel" : "Add address"}
                </Button>
              </div>

              <div className="p-5">
                {showAddressForm && (
                  <form
                    onSubmit={onAddressSubmit}
                    className="mb-6 rounded-lg border bg-surface p-5"
                  >
                    <h3 className="text-sm font-bold">New address</h3>
                    <div className="mt-4 grid gap-4 sm:grid-cols-2">
                      <Field data-invalid={!!addressForm.formState.errors.line1}>
                        <FieldLabel htmlFor="account-line1">Street address</FieldLabel>
                        <Input
                          id="account-line1"
                          placeholder="123 Market Street"
                          aria-invalid={!!addressForm.formState.errors.line1}
                          {...addressForm.register("line1")}
                        />
                        <FieldError>{addressForm.formState.errors.line1?.message}</FieldError>
                      </Field>

                      <Field data-invalid={!!addressForm.formState.errors.line2}>
                        <FieldLabel htmlFor="account-line2">Apartment, suite, etc.</FieldLabel>
                        <Input
                          id="account-line2"
                          placeholder="Optional"
                          aria-invalid={!!addressForm.formState.errors.line2}
                          {...addressForm.register("line2")}
                        />
                        <FieldError>{addressForm.formState.errors.line2?.message}</FieldError>
                      </Field>

                      <Field data-invalid={!!addressForm.formState.errors.city}>
                        <FieldLabel htmlFor="account-city">City</FieldLabel>
                        <Input
                          id="account-city"
                          aria-invalid={!!addressForm.formState.errors.city}
                          {...addressForm.register("city")}
                        />
                        <FieldError>{addressForm.formState.errors.city?.message}</FieldError>
                      </Field>

                      <Field data-invalid={!!addressForm.formState.errors.state}>
                        <FieldLabel htmlFor="account-state">State / region</FieldLabel>
                        <Input
                          id="account-state"
                          aria-invalid={!!addressForm.formState.errors.state}
                          {...addressForm.register("state")}
                        />
                        <FieldError>{addressForm.formState.errors.state?.message}</FieldError>
                      </Field>

                      <Field data-invalid={!!addressForm.formState.errors.postalCode}>
                        <FieldLabel htmlFor="account-postal">Postal code</FieldLabel>
                        <Input
                          id="account-postal"
                          aria-invalid={!!addressForm.formState.errors.postalCode}
                          {...addressForm.register("postalCode")}
                        />
                        <FieldError>{addressForm.formState.errors.postalCode?.message}</FieldError>
                      </Field>

                      <Field data-invalid={!!addressForm.formState.errors.country}>
                        <FieldLabel htmlFor="account-country">Country</FieldLabel>
                        <Input
                          id="account-country"
                          aria-invalid={!!addressForm.formState.errors.country}
                          {...addressForm.register("country")}
                        />
                        <FieldError>{addressForm.formState.errors.country?.message}</FieldError>
                      </Field>
                    </div>

                    {addressError && (
                      <p className="mt-4 text-sm text-destructive" role="alert">
                        {addressError}
                      </p>
                    )}

                    <Button
                      type="submit"
                      className="mt-5 h-10 px-5"
                      disabled={addressForm.formState.isSubmitting}
                    >
                      {addressForm.formState.isSubmitting && <Loader2 className="animate-spin" />}
                      {addressForm.formState.isSubmitting ? "Saving…" : "Save address"}
                    </Button>
                  </form>
                )}

                {fetchingAddresses ? (
                  <div className="flex items-center justify-center py-16">
                    <Loader2 className="size-5 animate-spin text-muted-foreground" />
                  </div>
                ) : addresses.length === 0 ? (
                  <div className="rounded-lg border border-dashed py-14 text-center">
                    <MapPin className="mx-auto size-6 text-muted-foreground" />
                    <h3 className="mt-3 text-sm font-medium">No addresses saved</h3>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Add an address to make checkout faster.
                    </p>
                  </div>
                ) : (
                  <div className="grid gap-4 sm:grid-cols-2">
                    {addresses.map((address) => (
                      <div
                        key={address.id}
                        className={cn(
                          "rounded-lg border p-4 text-sm",
                          address.isDefault ? "border-foreground/20 bg-surface" : "bg-background"
                        )}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-start gap-2.5">
                            <MapPin className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                            <div className="space-y-0.5">
                              <p className="font-medium">{address.line1}</p>
                              {address.line2 && (
                                <p className="text-muted-foreground">{address.line2}</p>
                              )}
                              <p className="text-muted-foreground">
                                {address.city}, {address.state} {address.postalCode}
                              </p>
                              <p className="text-xs text-muted-foreground">{address.country}</p>
                            </div>
                          </div>
                          {address.isDefault && (
                            <Badge variant="secondary" className="shrink-0 text-success">
                              <Check className="size-3" /> Default
                            </Badge>
                          )}
                        </div>

                        <div className="mt-4 flex items-center gap-3 border-t pt-3 text-xs">
                          {!address.isDefault && (
                            <button
                              type="button"
                              onClick={() => handleSetDefault(address.id)}
                              className="font-medium text-muted-foreground transition-colors hover:text-foreground"
                            >
                              Make default
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => setDeleteAddressId(address.id)}
                            className="inline-flex items-center gap-1 text-muted-foreground transition-colors hover:text-sale"
                          >
                            <Trash2 className="size-3.5" /> Remove
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </TabsContent>

          {/* Security */}
          <TabsContent value="security" className="mt-6">
            <div className="max-w-xl rounded-xl border border-foreground bg-card p-6">
              <h2 className="text-base font-extrabold">Password</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Choose a strong password you do not use elsewhere.
              </p>

              <form onSubmit={onPasswordSubmit} className="mt-6 space-y-5">
                {passwordForm.formState.errors.root?.message && (
                  <p className="rounded-md bg-destructive/10 p-3 text-sm text-destructive" role="alert">
                    {passwordForm.formState.errors.root.message}
                  </p>
                )}

                <Field data-invalid={!!passwordForm.formState.errors.password}>
                  <FieldLabel htmlFor="new-password">New password</FieldLabel>
                  <Input
                    id="new-password"
                    type="password"
                    autoComplete="new-password"
                    className="h-11"
                    aria-invalid={!!passwordForm.formState.errors.password}
                    {...passwordForm.register("password")}
                  />
                  <FieldDescription>At least 8 characters.</FieldDescription>
                  <FieldError>{passwordForm.formState.errors.password?.message}</FieldError>
                </Field>

                <Field data-invalid={!!passwordForm.formState.errors.confirmPassword}>
                  <FieldLabel htmlFor="confirm-password">Confirm new password</FieldLabel>
                  <Input
                    id="confirm-password"
                    type="password"
                    autoComplete="new-password"
                    className="h-11"
                    aria-invalid={!!passwordForm.formState.errors.confirmPassword}
                    {...passwordForm.register("confirmPassword")}
                  />
                  <FieldError>
                    {passwordForm.formState.errors.confirmPassword?.message}
                  </FieldError>
                </Field>

                <Button
                  type="submit"
                  className="h-10 px-5"
                  disabled={passwordForm.formState.isSubmitting}
                >
                  {passwordForm.formState.isSubmitting && <Loader2 className="animate-spin" />}
                  {passwordForm.formState.isSubmitting ? "Updating…" : "Update password"}
                </Button>
              </form>
            </div>
          </TabsContent>
        </Tabs>
      </main>

      <Footer />

      <AlertDialog
        open={!!deleteAddressId}
        onOpenChange={(open) => {
          if (!open) setDeleteAddressId(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove this address?</AlertDialogTitle>
            <AlertDialogDescription>
              This address will no longer be available at checkout. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteAddress}
              className="bg-destructive/10 text-destructive hover:bg-destructive/20"
            >
              Remove address
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
