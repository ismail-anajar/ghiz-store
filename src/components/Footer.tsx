"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Mail, MapPin } from "lucide-react";

interface FooterSettings {
  logoText: string;
  footerText: string;
  footerMailAddress: string;
  footerOfficeAddress: string;
  socialFacebook: string;
  socialTwitter: string;
  socialYoutube: string;
  socialInstagram: string;
}

const shopLinks = [
  { label: "All products", href: "/shop" },
  { label: "New arrivals", href: "/shop?sort=newest#catalog" },
  { label: "Best value", href: "/shop?sort=price_asc#catalog" },
  { label: "Your cart", href: "/cart" },
];

const companyLinks = [
  { label: "About us", href: "/about-us" },
  { label: "Contact", href: "/contact-us" },
  { label: "FAQ", href: "/faq" },
  { label: "Shipping", href: "/shipping" },
  { label: "Payments", href: "/payments" },
];

const legalLinks = [
  { label: "Privacy policy", href: "/privacy" },
  { label: "Terms of use", href: "/terms-of-uses" },
  { label: "Cancellation & returns", href: "/cancellation-returns" },
  { label: "Track order", href: "/orders" },
]

export default function Footer() {
  const [settings, setSettings] = useState<FooterSettings>({
    logoText: "ghizlaneStore",
    footerText: "",
    footerMailAddress: "",
    footerOfficeAddress: "",
    socialFacebook: "",
    socialTwitter: "",
    socialYoutube: "",
    socialInstagram: "",
  });
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    fetch("/api/v1/settings")
      .then((res) => res.json())
      .then((data) => {
        if (data?.settings) {
          setSettings({
            logoText: data.settings.logoText || "ghizlaneStore",
            footerText: data.settings.footerText || "",
            footerMailAddress: data.settings.footerMailAddress || "",
            footerOfficeAddress: data.settings.footerOfficeAddress || "",
            socialFacebook: data.settings.socialFacebook || "",
            socialTwitter: data.settings.socialTwitter || "",
            socialYoutube: data.settings.socialYoutube || "",
            socialInstagram: data.settings.socialInstagram || "",
          });
        }
      })
      .catch(() => {});
  }, []);

  if (!mounted) {
    return <footer className="mt-auto h-64 w-full bg-ink border-t border-ink-foreground/15" suppressHydrationWarning />;
  }

  const year = new Date().getFullYear();
  const copyrightText =
    settings.footerText || `© ${year} ${settings.logoText}. All rights reserved.`;

  const socials = [
    {
      label: "Facebook",
      href: settings.socialFacebook,
      path: "M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z",
    },
    {
      label: "X",
      href: settings.socialTwitter,
      path: "M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z",
    },
    {
      label: "YouTube",
      href: settings.socialYoutube,
      path: "M23.498 6.163a3.003 3.003 0 0 0-2.11-2.107C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.388.511a3.003 3.003 0 0 0-2.11 2.107C0 8.053 0 12 0 12s0 3.947.502 5.837a3.003 3.003 0 0 0 2.11 2.107C4.495 20.455 12 20.455 12 20.455s7.505 0 9.388-.511a3.003 3.003 0 0 0 2.11-2.107C24 15.947 24 12 24 12s0-3.947-.502-5.837zM9.545 15.568V8.432L15.818 12l-6.273 3.568z",
    },
    {
      label: "Instagram",
      href: settings.socialInstagram,
      path: "M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z",
    },
  ].filter((social) => social.href?.trim());

  return (
    <footer className="mt-auto bg-ink text-ink-foreground border-t border-ink-foreground/15">
      <div className="container-page grid gap-10 py-14 md:grid-cols-12 md:py-16">
        <div className="space-y-5 md:col-span-4">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <span className="flex size-9 items-center justify-center rounded-md border border-primary bg-primary text-sm font-extrabold tracking-tight text-primary-foreground shadow-brutal-sm">
              {settings.logoText.slice(0, 1).toUpperCase()}
            </span>
            <span className="text-lg font-extrabold tracking-tight text-ink-foreground">{settings.logoText}</span>
          </Link>
          <p className="max-w-xs text-sm leading-relaxed text-ink-foreground/60">
            Thoughtfully selected products, transparent pricing, and reliable delivery — shopping
            made simple.
          </p>
          {socials.length > 0 && (
            <div className="flex items-center gap-2 pt-1">
              {socials.map((social) => (
                <Link
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.label}
                  className="flex size-9 items-center justify-center rounded-md border border-ink-foreground/20 text-ink-foreground/70 transition-colors hover:border-primary hover:bg-primary hover:text-primary-foreground"
                >
                  <svg className="size-4 fill-current" viewBox="0 0 24 24" aria-hidden>
                    <path d={social.path} />
                  </svg>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-8">
          <div className="space-y-3">
            <h3 className="text-[11px] font-bold uppercase tracking-[0.16em] text-ink-foreground/55">Shop</h3>
            <ul className="space-y-2.5 text-sm">
              {shopLinks.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className="text-ink-foreground/70 transition-colors hover:text-ink-foreground">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="text-[11px] font-bold uppercase tracking-[0.16em] text-ink-foreground/55">
              Company
            </h3>
            <ul className="space-y-2.5 text-sm">
              {companyLinks.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className="text-ink-foreground/70 transition-colors hover:text-ink-foreground">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="text-[11px] font-bold uppercase tracking-[0.16em] text-ink-foreground/55">
              Support
            </h3>
            <ul className="space-y-2.5 text-sm">
              {legalLinks.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className="text-ink-foreground/70 transition-colors hover:text-ink-foreground">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {(settings.footerMailAddress || settings.footerOfficeAddress) && (
        <div className="border-t border-ink-foreground/15">
          <div className="container-page grid gap-6 py-8 text-sm text-ink-foreground/60 sm:grid-cols-2">
            {settings.footerMailAddress && (
              <div className="flex gap-3">
                <Mail className="mt-0.5 size-4 shrink-0 text-ink-foreground/40" />
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-ink-foreground/55">
                    Mail us
                  </p>
                  <p className="mt-1.5 whitespace-pre-line leading-relaxed">
                    {settings.footerMailAddress}
                  </p>
                </div>
              </div>
            )}
            {settings.footerOfficeAddress && (
              <div className="flex gap-3">
                <MapPin className="mt-0.5 size-4 shrink-0 text-ink-foreground/40" />
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-ink-foreground/55">
                    Registered office
                  </p>
                  <p className="mt-1.5 whitespace-pre-line leading-relaxed">
                    {settings.footerOfficeAddress}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      <div className="border-t border-ink-foreground/15">
        <div className="container-page flex flex-col items-center justify-between gap-3 py-6 text-xs text-ink-foreground/55 sm:flex-row">
          <p>{copyrightText}</p>
          <div className="flex items-center gap-5">
            <Link href="/privacy" className="transition-colors hover:text-primary">
              Privacy
            </Link>
            <Link href="/terms-of-uses" className="transition-colors hover:text-primary">
              Terms
            </Link>
            <Link
              href="/contact-us"
              className="inline-flex items-center gap-1 transition-colors hover:text-primary"
            >
              Contact <ArrowUpRight className="size-3" />
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}