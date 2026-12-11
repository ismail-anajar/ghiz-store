"use client";

import React from "react";
import {
  CreditCard,
  RefreshCw,
  ShoppingBag,
  Truck,
  type LucideIcon,
} from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

interface FaqItem {
  question: string;
  answer: string;
}

interface FaqCategory {
  title: string;
  description: string;
  icon: LucideIcon;
  items: FaqItem[];
}

const categories: FaqCategory[] = [
  {
    title: "Orders & account",
    description: "Placing orders and managing your details.",
    icon: ShoppingBag,
    items: [
      {
        question: "How do I place an order?",
        answer:
          "Browse the catalog, open a product, choose any available option, and add it to your cart. When you are ready, open the cart and continue to checkout. Sign in to save your address and track the order.",
      },
      {
        question: "Can I change my order after placing it?",
        answer:
          "Contact support as soon as possible. We can usually update an address or cancel an order while it is still being prepared, before it is handed to the courier.",
      },
      {
        question: "Do I need an account to check out?",
        answer:
          "Yes. An account lets you save addresses, keep your order history in one place, and track delivery updates. Creating one takes less than a minute.",
      },
    ],
  },
  {
    title: "Shipping & delivery",
    description: "Timings, costs, and tracking.",
    icon: Truck,
    items: [
      {
        question: "How much does shipping cost?",
        answer:
          "Standard shipping is free on orders over $50. Below that threshold, a flat $4.99 shipping fee is added at checkout. The exact amount is always shown before you place the order.",
      },
      {
        question: "How long does delivery take?",
        answer:
          "Orders are prepared within 1–2 business days. Standard delivery usually arrives 3–5 business days after dispatch, depending on your location.",
      },
      {
        question: "How do I track my package?",
        answer:
          "Open the Orders page in your account to see the latest status. When your parcel is handed to the courier, tracking details are added to the order.",
      },
    ],
  },
  {
    title: "Payments",
    description: "Ways to pay and how checkout works.",
    icon: CreditCard,
    items: [
      {
        question: "What payment methods are supported?",
        answer:
          "This storefront supports cash on delivery and a card checkout option. It is a demo store: no real payment is processed and no card details are collected.",
      },
      {
        question: "Is checkout secure?",
        answer:
          "Your account is protected with token-based sessions and passwords are stored as secure hashes. Because checkout is a demo, no payment credentials are ever requested or stored.",
      },
      {
        question: "What if something goes wrong with my order?",
        answer:
          "Contact support with your order number. We will help correct the order, arrange a cancellation, or start a return where eligible.",
      },
    ],
  },
  {
    title: "Returns & refunds",
    description: "Changed your mind or received a problem item?",
    icon: RefreshCw,
    items: [
      {
        question: "What is your return policy?",
        answer:
          "Unused items in their original packaging can be returned within 30 days of delivery. Damaged, defective, or incorrect items are always covered — contact us and we will make it right.",
      },
      {
        question: "How do I start a return?",
        answer:
          "Open the order in your order history and choose Return or cancel, or contact support with your order number. We will confirm eligibility and share the next steps.",
      },
      {
        question: "When will I receive my refund?",
        answer:
          "Once the returned item is received and inspected, refunds are approved and usually appear on your original payment method within 5–7 business days.",
      },
    ],
  },
];

export default function FAQAccordion() {
  return (
    <div className="space-y-8">
      {categories.map((category) => {
        const Icon = category.icon;
        return (
          <section key={category.title} aria-labelledby={`faq-${category.title}`}>
            <div className="flex items-start gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-md border border-foreground bg-primary text-primary-foreground">
                <Icon className="size-4.5" />
              </span>
              <div>
                <h2
                  id={`faq-${category.title}`}
                  className="text-base font-semibold tracking-tight"
                >
                  {category.title}
                </h2>
                <p className="mt-0.5 text-sm text-panel-foreground">{category.description}</p>
              </div>
            </div>

            <Accordion className="mt-4 border-0 border-t border-foreground/15 bg-panel px-5">
              {category.items.map((item) => (
                <AccordionItem key={item.question} value={item.question}>
                  <AccordionTrigger className="py-4 text-sm font-medium">
                    {item.question}
                  </AccordionTrigger>
                  <AccordionContent className="pb-4 text-sm leading-relaxed text-panel-foreground">
                    {item.answer}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </section>
        );
      })}
    </div>
  );
}