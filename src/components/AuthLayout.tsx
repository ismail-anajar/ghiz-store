"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Check, ShieldCheck, Sparkles, Truck } from "lucide-react";

interface AuthLayoutProps {
  children: React.ReactNode;
}

export default function AuthLayout({ children }: AuthLayoutProps) {
  const [logoText, setLogoText] = useState("ghizlaneStore");
  const [logoUrl, setLogoUrl] = useState("");

  useEffect(() => {
    fetch("/api/v1/settings")
      .then((res) => res.json())
      .then((data) => {
        if (data?.settings) {
          setLogoText(data.settings.logoText || "ghizlaneStore");
          setLogoUrl(data.settings.logoUrl || "");
        }
      })
      .catch(() => {});
  }, []);

  return (
    <div className="grid min-h-screen lg:grid-cols-[1.05fr_0.95fr]">
      {/* Brand panel */}
      <div className="relative hidden overflow-hidden border-r-2 border-foreground bg-ink p-10 text-ink-foreground lg:flex lg:flex-col lg:justify-between xl:p-14">
        <div className="pointer-events-none absolute inset-0 ismail-grid text-ink-foreground opacity-30" aria-hidden />
        <div
          className="pointer-events-none absolute -right-20 top-24 size-72 rounded-full border-[22px] border-primary/25"
          aria-hidden
        />
        <div className="pointer-events-none absolute -bottom-24 -left-16 size-64 rounded-full bg-primary/15" aria-hidden />

        <Link href="/" className="relative z-10 flex items-center gap-2.5">
          {logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={logoUrl} alt={logoText} className="h-9 w-auto max-w-[170px] object-contain" />
          ) : (
            <span className="flex size-9 items-center justify-center rounded-md border border-primary bg-primary text-sm font-extrabold tracking-tight text-primary-foreground shadow-brutal-sm">
              {logoText.slice(0, 1).toUpperCase()}
            </span>
          )}
          <span className="text-lg font-extrabold tracking-tight text-ink-foreground">{logoText}</span>
        </Link>

        <div className="relative z-10 max-w-md">
          <span className="inline-flex items-center gap-2 border border-primary bg-primary px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-primary-foreground">
            <Sparkles className="size-3.5" /> Considered essentials
          </span>
          <h2 className="mt-6 text-4xl font-extrabold leading-[1.05] tracking-tight text-ink-foreground xl:text-5xl">
            Shopping that feels simple, from browse to doorstep.
          </h2>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-ink-foreground/65">
            Save your details, track every order, and check out in seconds. No noise, no surprises.
          </p>

          <ul className="mt-8 space-y-3 text-sm font-medium text-ink-foreground/80">
            {[
              "Free shipping on orders over $50",
              "30-day easy returns",
              "Secure, private checkout",
            ].map((item) => (
              <li key={item} className="flex items-center gap-3">
                <span className="flex size-5 items-center justify-center border border-primary bg-primary text-primary-foreground">
                  <Check className="size-3" strokeWidth={3} />
                </span>
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative z-10 flex items-center gap-6 text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-foreground/50">
          <span className="inline-flex items-center gap-1.5">
            <Truck className="size-3.5 text-primary" /> Fast delivery
          </span>
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="size-3.5 text-primary" /> Protected checkout
          </span>
        </div>
      </div>

      {/* Form panel */}
      <div className="flex flex-col bg-background">
        <div className="flex items-center justify-between border-b border-foreground/15 p-5 sm:p-8">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-foreground transition-colors hover:text-link"
          >
            <ArrowLeft className="size-4" /> Back to store
          </Link>
          <Link href="/" className="flex items-center gap-2 lg:hidden">
            <span className="flex size-8 items-center justify-center rounded-md border border-foreground bg-primary text-xs font-extrabold text-primary-foreground">
              {logoText.slice(0, 1).toUpperCase()}
            </span>
            <span className="text-sm font-extrabold text-foreground">{logoText}</span>
          </Link>
        </div>

        <div className="flex flex-1 items-center justify-center px-5 py-12 sm:px-8">
          <div className="w-full max-w-sm">{children}</div>
        </div>
      </div>
    </div>
  );
}
