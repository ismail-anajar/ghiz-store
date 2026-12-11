"use client";

import React, { useState } from "react";
import { ArrowRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function NewsletterSignup() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!email.trim()) return;
    setSubmitted(true);
    setEmail("");
  };

  if (submitted) {
    return (
      <div
        role="status"
        className="flex items-center gap-3 rounded-lg border border-primary/40 bg-ink-foreground/5 px-4 py-3 text-sm text-ink-foreground"
      >
        <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
          <Check className="size-4" />
        </span>
        <p>
          You&apos;re on the list. We&apos;ll keep it short, useful, and infrequent.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="w-full">
      <div className="flex flex-col gap-2 sm:flex-row">
        <label htmlFor="newsletter-email" className="sr-only">
          Email address
        </label>
        <Input
          id="newsletter-email"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="you@example.com"
          className="h-11 flex-1 rounded-lg border-ink-foreground/25 bg-ink-foreground/5 text-ink-foreground placeholder:text-ink-foreground/40 focus-visible:border-primary focus-visible:ring-primary/40"
        />
        <Button type="submit" size="lg" className="h-11 shrink-0 px-5">
          Sign me up <ArrowRight />
        </Button>
      </div>
      <p className="mt-3 text-xs text-ink-foreground/50">
        No spam, ever. Unsubscribe any time.
      </p>
    </form>
  );
}
