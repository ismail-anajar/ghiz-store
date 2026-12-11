"use client";

import React, { useEffect, useState, Suspense, useRef } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Search,
  ShoppingBag,
  User,
  Menu,
  ShieldCheck,
  LogOut,
  ChevronRight,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";

interface Category {
  id: string;
  name: string;
  slug: string;
}

function Brand({
  logoText,
  logoUrl,
  logoDisplayType,
  inverted = false,
}: {
  logoText: string;
  logoUrl: string;
  logoDisplayType: string;
  inverted?: boolean;
}) {
  const showText = logoDisplayType === "both" || logoDisplayType === "text";
  const showImage = (logoDisplayType === "both" || logoDisplayType === "logo") && logoUrl;

  return (
    <Link href="/" className="flex shrink-0 items-center gap-2.5" aria-label={logoText}>
      {showImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={logoUrl} alt={logoText} className="h-8 w-auto max-w-[160px] object-contain" />
      ) : (
        <span
          className={cn(
            "flex size-9 items-center justify-center rounded-md border border-foreground text-sm font-extrabold tracking-tight shadow-brutal-sm",
            inverted ? "bg-primary text-primary-foreground" : "bg-primary text-primary-foreground"
          )}
          aria-hidden
        >
          {logoText.slice(0, 1).toUpperCase()}
        </span>
      )}
      {showText && (
        <span
          className={cn(
            "text-lg font-extrabold tracking-tight",
            inverted ? "text-ink-foreground" : "text-foreground"
          )}
        >
          {logoText}
        </span>
      )}
    </Link>
  );
}

function HeaderContent() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();

  const [searchQuery, setSearchQuery] = useState("");
  const [cartCount, setCartCount] = useState(0);
  const [categories, setCategories] = useState<Category[]>([]);
  const [settings, setSettings] = useState({
    logoText: "ghizlaneStore",
    logoUrl: "",
    logoDisplayType: "both",
  });
  const [menuOpen, setMenuOpen] = useState(false);
  const mounted = useRef(true);

  useEffect(() => {
    setSearchQuery(searchParams.get("search") || "");

    fetch("/api/v1/settings")
      .then((res) => res.json())
      .then((data) => {
        if (data?.settings) {
          setSettings({
            logoText: data.settings.logoText || "ghizlaneStore",
            logoUrl: data.settings.logoUrl || "",
            logoDisplayType: data.settings.logoDisplayType || "both",
          });
        }
      })
      .catch(() => {});

    fetch("/api/v1/categories")
      .then((res) => res.json())
      .then((data) => setCategories(data.categories || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (mounted.current) setSearchQuery(searchParams.get("search") || "");
  }, [searchParams]);

  useEffect(() => {
    const updateCartCount = () => {
      try {
        const parsed = JSON.parse(localStorage.getItem("ismailstore_cart") || "[]");
        setCartCount(
          parsed.reduce((acc: number, item: { quantity: number }) => acc + item.quantity, 0)
        );
      } catch {
        setCartCount(0);
      }
    };

    updateCartCount();
    window.addEventListener("cart-updated", updateCartCount);
    return () => window.removeEventListener("cart-updated", updateCartCount);
  }, []);

  const handleSearchSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const query = searchQuery.trim();
    router.push(query ? `/shop?search=${encodeURIComponent(query)}#catalog` : "/shop");
    setMenuOpen(false);
  };

  if (!mounted.current) {
    return (
      <div className="w-full" suppressHydrationWarning>
        <div className="h-9 bg-ink" />
        <div className="h-16 border-t border-border bg-panel" />
      </div>
    );
  }

  return (
    <header className="sticky top-0 z-40 w-full">
      {/* Announcement bar */}
      <div className="bg-ink text-ink-foreground">
        <div className="container-page flex h-9 items-center justify-between text-[11px] font-semibold tracking-wide">
          <p className="inline-flex items-center gap-2">
            <span className="size-1.5 bg-primary" aria-hidden />
            Free shipping on orders over $50
          </p>
          <div className="flex items-center gap-5">
            <Link href="/shipping" className="hidden transition-opacity hover:opacity-80 sm:inline">
              Shipping & returns
            </Link>
            <Link href="/contact-us" className="transition-opacity hover:opacity-80">
              Help center
            </Link>
          </div>
        </div>
      </div>

      {/* Main bar */}
      <div className="border-b border-border bg-panel">
        <div className="container-page flex h-16 items-center gap-3">
          {/* Mobile menu - simplified using state */}
          <div
            onClick={() => setMenuOpen(!menuOpen)}
            className="relative flex h-16 items-center gap-3 md:hidden cursor-pointer"
            aria-label="Open menu"
          >
            <Menu className="size-4" />
            {menuOpen && (
              <div className="absolute left-0 top-full w-full max-w-sm rounded-lg border border-foreground bg-panel p-4 shadow-brutal">
                <SheetHeader className="border-b border-border">
                  <SheetTitle>
                    <Brand
                      logoText={settings.logoText}
                      logoUrl={settings.logoUrl}
                      logoDisplayType={settings.logoDisplayType}
                    />
                  </SheetTitle>
                </SheetHeader>

                <div className="flex-1 space-y-6 overflow-y-auto p-4">
                  <form onSubmit={handleSearchSubmit} className="relative">
                    <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-panel-foreground" />
                    <Input
                      value={searchQuery}
                      onChange={(event) => setSearchQuery(event.target.value)}
                      placeholder={`Search ${settings.logoText}...`}
                      className="h-10 rounded-lg pl-9"
                    />
                  </form>

                  <nav className="space-y-1">
                    <Link
                      href="/shop"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center justify-between rounded-md px-3 py-2.5 text-sm font-semibold hover:bg-primary hover:text-primary-foreground"
                    >
                      Shop all
                      <ChevronRight className="size-4 text-panel-foreground" />
                    </Link>
                    {categories.map((category) => (
                      <Link
                        key={category.id}
                        href={`/shop?category=${encodeURIComponent(category.slug)}#catalog`}
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center justify-between rounded-md px-3 py-2.5 text-sm text-panel-foreground hover:bg-primary hover:text-primary-foreground"
                      >
                        {category.name}
                        <ChevronRight className="size-4 opacity-40" />
                      </Link>
                    ))}
                  </nav>

                  <Separator />

                  <div className="space-y-2">
                    <p className="px-3 text-xs font-semibold uppercase tracking-[0.14em] text-panel-foreground">
                      Account
                    </p>
                    {user ? (
                      <>
                        <Link
                          href="/account"
                          onClick={() => setMenuOpen(false)}
                          className="flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium hover:bg-primary hover:text-primary-foreground"
                        >
                          <User className="size-4" /> {user.name}
                        </Link>
                        <Link
                          href="/orders"
                          onClick={() => setMenuOpen(false)}
                          className="flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium hover:bg-primary hover:text-primary-foreground"
                        >
                          <ShoppingBag className="size-4" /> My orders
                        </Link>
                        {user.role === "ADMIN" && (
                          <Link
                            href="/admin"
                            onClick={() => setMenuOpen(false)}
                            className="flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium hover:bg-primary hover:text-primary-foreground"
                          >
                            <ShieldCheck className="size-4" /> Admin dashboard
                          </Link>
                        )}
                        <button
                          onClick={() => {
                            logout();
                            setMenuOpen(false);
                          }}
                          className="flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-left text-panel-foreground hover:bg-primary hover:text-primary-foreground"
                        >
                          <LogOut className="size-4" /> Sign out
                        </button>
                      </>
                    ) : (
                      <div className="grid gap-2 px-1 pt-1">
                        <Button
                          render={<Link href="/login" onClick={() => setMenuOpen(false)} />} nativeButton={false}
                          variant="outline"
                          size="lg"
                        >
                          Sign in
                        </Button>
                        <Button
                          render={<Link href="/register" onClick={() => setMenuOpen(false)} />} nativeButton={false}
                          size="lg"
                        >
                          Create account
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          <Brand
            logoText={settings.logoText}
            logoUrl={settings.logoUrl}
            logoDisplayType={settings.logoDisplayType}
          />

          {/* Desktop search */}
          <form onSubmit={handleSearchSubmit} className="mx-auto hidden w-full max-w-xl md:block">
            <div className="relative">
              <Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-panel-foreground" />
              <Input
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Search products, brands and categories"
                className="h-10 rounded-lg pl-10 pr-24"
                aria-label="Search products"
              />
              <Button type="submit" size="sm" className="absolute right-1 top-1 h-8 rounded-lg px-4">
                Search
              </Button>
            </div>
          </form>

          {/* Actions */}
          <div className="ml-auto flex items-center gap-1 md:ml-0">
            {user?.role === "ADMIN" && (
              <Button
                render={<Link href="/admin" />} nativeButton={false}
                variant="ghost"
                size="sm"
                className="hidden lg:inline-flex"
              >
                <ShieldCheck /> Admin
              </Button>
            )}

            <Button
              render={<Link href={user ? "/account" : "/login"} />} nativeButton={false}
              variant="ghost"
              size="sm"
              className="hidden sm:inline-flex"
            >
              <User />
              <span className="max-w-[110px] truncate">
                {user ? user.name.split(" ")[0] : "Sign in"}
              </span>
            </Button>

            <Button
              render={<Link href={user ? "/orders" : "/login?callbackUrl=/orders"} />} nativeButton={false}
              variant="ghost"
              size="sm"
              className="hidden md:inline-flex"
            >
              Orders
            </Button>

            <Button
              render={<Link href="/cart" />} nativeButton={false}
              variant="ghost"
              size="icon"
              className="relative"
              aria-label={`Cart, ${cartCount} items`}
            >
              <ShoppingBag />
              {cartCount > 0 && (
                <Badge className="absolute -right-1 -top-1 h-5 min-w-5 rounded-sm px-1 text-[10px] tabular-nums">
                  {cartCount}
                </Badge>
              )}
            </Button>
          </div>
        </div>

        {/* Mobile search */}
        <div className="container-page pb-3 md:hidden">
          <form onSubmit={handleSearchSubmit} className="relative">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-panel-foreground" />
            <Input
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search products"
              className="h-10 rounded-lg pl-9"
              aria-label="Search products"
            />
          </form>
        </div>
      </div>
    </header>
  );
}

export default function Header() {
  return (
    <Suspense
      fallback={
        <div className="w-full" suppressHydrationWarning>
          <div className="h-9 bg-ink" />
          <div className="h-16 border-t border-border bg-panel" />
        </div>
      }
    >
      <HeaderContent />
    </Suspense>
  );
}