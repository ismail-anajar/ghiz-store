import React from "react";
import Link from "next/link";
import { Ban, CheckCircle2, HeartHandshake, RefreshCw, XCircle } from "lucide-react";
import PolicyPage from "@/components/PolicyPage";

const highlights = [
  {
    icon: RefreshCw,
    title: "30-day returns",
    description:
      "Unused items in their original packaging can be returned within 30 days of delivery.",
  },
  {
    icon: Ban,
    title: "Easy cancellations",
    description:
      "Cancel before dispatch from your orders page or by contacting support with your order number.",
  },
  {
    icon: HeartHandshake,
    title: "Problem items covered",
    description:
      "Damaged, defective, or incorrect items are always made right — even outside the change-of-mind window.",
  },
];

const eligible = [
  "Item is unused and in the condition it arrived",
  "Original packaging, tags, and accessories are included",
  "Return is requested within 30 days of delivery",
  "Order number and proof of purchase are available",
];

const notEligible = [
  "Items marked final sale or clearly described as non-returnable",
  "Products that have been used, washed, or altered",
  "Missing parts, manuals, or original packaging",
  "Returns requested after the 30-day window",
];

export default function CancellationReturnsPage() {
  return (
    <PolicyPage
      eyebrow="Help & policies"
      title="Cancellations & returns"
      description="How to cancel an order, return an item, and what to expect from the refund process."
    >
      <div className="grid gap-4 sm:grid-cols-3">
        {highlights.map((item) => {
          const Icon = item.icon;
          return (
            <section key={item.title} className="rounded-xl border border-foreground bg-card p-5">
              <span className="flex size-10 items-center justify-center rounded-md border border-foreground bg-primary text-primary-foreground">
                <Icon className="size-4.5" />
              </span>
              <h2 className="mt-4 text-sm font-extrabold">{item.title}</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                {item.description}
              </p>
            </section>
          );
        })}
      </div>

      <section className="rounded-xl border border-foreground bg-card p-6">
        <h2 className="text-base font-extrabold">How to start a return or cancellation</h2>
        <ol className="mt-4 space-y-4">
          {[
            {
              title: "Open your order",
              body: (
                <>
                  Go to your{" "}
                  <Link href="/orders" className="text-link hover:underline">
                    order history
                  </Link>{" "}
                  and select the order you want to cancel or return.
                </>
              ),
            },
            {
              title: "Tell us what happened",
              body: (
                <>
                  Use the return or cancel link on the order, or contact support with your order
                  number and a short description. Photos help for damaged or incorrect items.
                </>
              ),
            },
            {
              title: "We confirm the next step",
              body: (
                <>
                  We respond within one business day with return instructions or a cancellation
                  confirmation. Refunds are issued after the item is received and inspected.
                </>
              ),
            },
          ].map((step, index) => (
            <li key={step.title} className="flex gap-4">
              <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-foreground text-xs font-bold text-background">
                {index + 1}
              </span>
              <div>
                <h3 className="text-sm font-bold">{step.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{step.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <div className="grid gap-4 sm:grid-cols-2">
        <section className="rounded-xl border border-foreground bg-card p-5">
          <h2 className="flex items-center gap-2 text-sm font-extrabold">
            <CheckCircle2 className="size-4 text-success" /> Eligible for return
          </h2>
          <ul className="mt-3 space-y-2.5 text-sm text-muted-foreground">
            {eligible.map((item) => (
              <li key={item} className="flex gap-2.5">
                <span className="mt-2 size-1.5 shrink-0 rounded-full bg-success" />
                {item}
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-xl border border-foreground bg-card p-5">
          <h2 className="flex items-center gap-2 text-sm font-extrabold">
            <XCircle className="size-4 text-destructive" /> Not eligible
          </h2>
          <ul className="mt-3 space-y-2.5 text-sm text-muted-foreground">
            {notEligible.map((item) => (
              <li key={item} className="flex gap-2.5">
                <span className="mt-2 size-1.5 shrink-0 rounded-full bg-destructive" />
                {item}
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="rounded-xl border border-foreground bg-surface p-6">
        <h2 className="text-base font-extrabold">Refund timing</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          Once your return is received and inspected, the refund is approved and issued to the
          original payment method. Most refunds appear within 5–7 business days depending on your
          bank. Shipping fees are refunded only when the return is due to a damaged, defective, or
          incorrect item.
        </p>
      </section>
    </PolicyPage>
  );
}
