import React from "react";
import Link from "next/link";
import { CreditCard, HandCoins, Info, ShieldCheck } from "lucide-react";
import PolicyPage from "@/components/PolicyPage";

const methods = [
  {
    icon: CreditCard,
    title: "Card checkout",
    description:
      "Choose the card option at checkout to complete the demo flow. No card number, expiry, or security code is ever requested or stored.",
  },
  {
    icon: HandCoins,
    title: "Cash on delivery",
    description:
      "Pay when the order arrives. Cash on delivery availability is confirmed during checkout based on your delivery address.",
  },
  {
    icon: ShieldCheck,
    title: "Protected account",
    description:
      "Sessions use short-lived access tokens with secure refresh cookies, and passwords are stored only as salted hashes.",
  },
];

export default function PaymentsPage() {
  return (
    <PolicyPage
      eyebrow="Help & policies"
      title="Payments & checkout"
      description="How payment selection works, what we store, and what to expect at checkout."
    >
      <div className="flex items-start gap-3 rounded-xl border border-brand/20 bg-brand/5 p-4 text-sm">
        <Info className="mt-0.5 size-4 shrink-0 text-link" />
        <div>
          <p className="font-medium text-foreground">This is a demo storefront</p>
          <p className="mt-1 leading-relaxed text-muted-foreground">
            Checkout records your order and payment preference, but no real payment is processed.
            Never enter real card details anywhere on this site.
          </p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {methods.map((method) => {
          const Icon = method.icon;
          return (
            <section key={method.title} className="rounded-xl border border-foreground bg-card p-5">
              <span className="flex size-10 items-center justify-center rounded-md border border-foreground bg-primary text-primary-foreground">
                <Icon className="size-4.5" />
              </span>
              <h2 className="mt-4 text-sm font-extrabold">{method.title}</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                {method.description}
              </p>
            </section>
          );
        })}
      </div>

      <section className="rounded-xl border border-foreground bg-card p-6">
        <h2 className="text-base font-extrabold">At checkout</h2>
        <ol className="mt-4 space-y-3 text-sm leading-relaxed text-muted-foreground">
          {[
            "Confirm or add a delivery address. The address is saved to your account for next time.",
            "Choose a payment preference: cash on delivery or card checkout.",
            "Review the order summary, including tax and shipping, then place the order.",
            "You are redirected to your orders page, where the status updates as the order moves.",
          ].map((step, index) => (
            <li key={step} className="flex gap-3">
              <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-semibold text-foreground">
                {index + 1}
              </span>
              {step}
            </li>
          ))}
        </ol>
      </section>

      <section className="rounded-xl border border-foreground bg-card p-6">
        <h2 className="text-base font-extrabold">Common questions</h2>
        <div className="mt-4 space-y-5 text-sm">
          <div>
            <h3 className="font-bold">Is there a fee for cash on delivery?</h3>
            <p className="mt-1 leading-relaxed text-muted-foreground">
              No. The order total is the same regardless of the payment preference you choose.
            </p>
          </div>
          <div>
            <h3 className="font-bold">What if my order is cancelled after payment?</h3>
            <p className="mt-1 leading-relaxed text-muted-foreground">
              Eligible orders are refunded in full to the original payment method. See the{" "}
              <Link href="/cancellation-returns" className="text-link hover:underline">
                returns and refund policy
              </Link>{" "}
              for timing details.
            </p>
          </div>
          <div>
            <h3 className="font-medium">Do you store my payment details?</h3>
            <p className="mt-1 leading-relaxed text-muted-foreground">
              No. This demo never collects card data. Order records store only the chosen payment
              method and a snapshot of the delivery address.
            </p>
          </div>
        </div>
      </section>
    </PolicyPage>
  );
}
