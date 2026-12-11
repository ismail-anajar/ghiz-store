import React from "react";
import Link from "next/link";
import { ArrowRight, MessageCircle } from "lucide-react";
import PolicyPage from "@/components/PolicyPage";
import FAQAccordion from "@/components/FAQAccordion";
import { Button } from "@/components/ui/button";

export default function FAQPage() {
  return (
    <PolicyPage
      eyebrow="Supportee"
      title="Frequently asked questions"
      description="Quick answers about orders, delivery, payments, and returns. If you can't find what you need, our team is one message away."
    >
      <FAQAccordion />

      <div className="flex flex-col items-start justify-between gap-4 rounded-xl border border-foreground bg-surface p-6 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-md border border-foreground bg-primary text-primary-foreground">
            <MessageCircle className="size-4.5" />
          </span>
          <div>
            <p className="text-sm font-bold">Still have a question?</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Send us the details and we&apos;ll reply within one business day.
            </p>
          </div>
        </div>
        <Button
          render={<Link href="/contact-us" />}
          nativeButton={false}
          className="shrink-0"
        >
          Contact support <ArrowRight />
        </Button>
      </div>
    </PolicyPage>
  );
}
