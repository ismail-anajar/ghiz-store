"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const helpLinks = [
  { label: "FAQ", href: "/faq" },
  { label: "Shipping", href: "/shipping" },
  { label: "Payments", href: "/payments" },
  { label: "Returns & cancellations", href: "/cancellation-returns" },
  { label: "Privacy policy", href: "/privacy" },
  { label: "Terms of use", href: "/terms-of-uses" },
  { label: "Contact us", href: "/contact-us" },
];

export default function HelpNav() {
  const pathname = usePathname();

  return (
    <nav aria-label="Help and policies" className="mt-3 flex flex-col gap-0.5">
      {helpLinks.map((link) => {
        const active = pathname === link.href;
        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "rounded-md px-3 py-2 text-sm transition-colors",
              active
                ? "bg-primary font-bold text-primary-foreground"
                : "text-muted-foreground hover:bg-primary hover:text-primary-foreground"
            )}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
