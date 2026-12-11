import React from "react";
import Link from "next/link";
import {
  AlertCircle,
  BookOpen,
  CreditCard,
  PackageCheck,
  ShieldAlert,
  UserCheck,
  type LucideIcon,
} from "lucide-react";
import PolicyPage from "@/components/PolicyPage";

interface Clause {
  icon: LucideIcon;
  title: string;
  body: React.ReactNode;
}

const clauses: Clause[] = [
  {
    icon: BookOpen,
    title: "1. Using this store",
    body: (
      <>
        This website is provided for personal, non-commercial shopping. You must be at least 18
        years old, or use the store under the supervision of a parent or guardian. You agree not to
        misuse the site, attempt to disrupt it, or access accounts and data that are not yours.
      </>
    ),
  },
  {
    icon: UserCheck,
    title: "2. Accounts and security",
    body: (
      <>
        You are responsible for the accuracy of your account details and for keeping your password
        confidential. Activity performed with your credentials is treated as your activity. Tell us
        promptly if you believe your account has been compromised.
      </>
    ),
  },
  {
    icon: PackageCheck,
    title: "3. Orders and availability",
    body: (
      <>
        Orders are subject to stock availability and confirmation of pricing. We may cancel or
        refuse an order because of a pricing error, suspected fraud, or a stock issue. If an order
        is cancelled after a payment was taken, the amount is refunded in full.
      </>
    ),
  },
  {
    icon: CreditCard,
    title: "4. Payments",
    body: (
      <>
        This is a demonstration storefront. Checkout records a payment preference and creates an
        order, but no real payment is processed and no card details are collected. Do not enter
        real payment credentials anywhere on this site.
      </>
    ),
  },
  {
    icon: ShieldAlert,
    title: "5. Liability",
    body: (
      <>
        We work to keep product descriptions, images, and prices accurate, but we do not warrant
        that every detail is error-free. To the extent permitted by law, we are not liable for
        indirect or consequential losses arising from use of the store. Nothing here limits rights
        that cannot be excluded by law.
      </>
    ),
  },
  {
    icon: AlertCircle,
    title: "6. Changes to these terms",
    body: (
      <>
        We may update these terms as the store changes. The current version is always available on
        this page, and continued use of the store after an update means you accept the revised
        terms.
      </>
    ),
  },
];

export default function TermsOfUsesPage() {
  return (
    <PolicyPage
      eyebrow="Help & policies"
      title="Terms of use"
      description="The rules that apply when you browse, create an account, or place an order."
    >
      <div className="flex items-start gap-3 rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm">
        <AlertCircle className="mt-0.5 size-4 shrink-0 text-destructive" />
        <div>
          <p className="font-medium">Demo storefront notice</p>
          <p className="mt-1 leading-relaxed text-panel-foreground">
            By using this site you agree to these terms. Orders and payments are simulated for
            demonstration purposes; no real transaction is completed.
          </p>
        </div>
      </div>

      <div className="space-y-4">
        {clauses.map((clause) => {
          const Icon = clause.icon;
          return (
            <section key={clause.title} className="rounded-lg border border-foreground bg-panel p-6">
              <h2 className="flex items-center gap-2 text-base font-semibold">
                <Icon className="size-4 text-panel-foreground" />
                {clause.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-panel-foreground">{clause.body}</p>
            </section>
          );
        })}
      </div>

      <p className="text-xs text-panel-foreground">
        Read our{" "}
        <Link href="/privacy" className="text-link hover:underline">
          privacy policy
        </Link>{" "}
        and{" "}
        <Link href="/cancellation-returns" className="text-link hover:underline">
          returns policy
        </Link>{" "}
        for related details.
      </p>
    </PolicyPage>
  );
}