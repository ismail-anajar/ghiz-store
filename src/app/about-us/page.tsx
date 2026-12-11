import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  HeartHandshake,
  MessageCircle,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Target,
  Truck,
  Users,
} from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { getSettings } from "@/lib/settings";

const values = [
  {
    icon: ShieldCheck,
    title: "Genuine products",
    description:
      "Every product comes from a verified source. If something is not right, we make it right.",
  },
  {
    icon: HeartHandshake,
    title: "Curated quality",
    description:
      "We choose items for durability, usefulness, and design — not just to fill a catalog.",
  },
  {
    icon: Users,
    title: "Customer first",
    description:
      "Clear pricing, honest availability, and support from people who can actually help.",
  },
];

export default async function AboutUsPage() {
  const settings = await getSettings();
  const brand = settings.logoText || "ghizlaneStore";

  return (
    <div className="flex min-h-screen flex-col">
      <Header />

      <main className="flex-grow">
        {/* Intro */}
        <section className="container-page py-12 sm:py-16 lg:py-20">
          <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
            <div>
              <p className="eyebrow">Our story</p>
              <h1 className="mt-3 max-w-xl text-h1 font-extrabold leading-[1.05] tracking-tight">
                Everyday essentials, chosen with care.
              </h1>
              <p className="mt-5 max-w-lg text-base leading-relaxed text-panel-foreground">
                {brand} is a small, focused store built around a simple idea: shopping should feel
                calm. We curate products we would use ourselves, price them fairly, and keep the
                path from browse to doorstep straightforward.
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <Button render={<Link href="/shop" />} nativeButton={false} size="lg" className="h-11 px-5">
                  Shop the collection <ArrowRight />
                </Button>
                <Button
                  render={<Link href="/contact-us" />} nativeButton={false}
                  variant="outline"
                  size="lg"
                  className="h-11 px-5"
                >
                  Get in touch
                </Button>
              </div>

              <ul className="mt-9 grid max-w-md grid-cols-1 gap-3 border-t border-foreground/15 pt-6 text-sm text-panel-foreground sm:grid-cols-2">
                {[
                  "Free shipping over $50",
                  "30-day returns",
                  "Secure, private checkout",
                  "Support within one business day",
                ].map((item) => (
                  <li key={item} className="flex items-center gap-2">
                    <span className="flex size-5 items-center justify-center border border-foreground bg-primary text-primary-foreground">
                      <Check className="size-3" strokeWidth={3} />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            {/* Editorial panel */}
            <div className="relative overflow-hidden rounded-xl border-2 border-foreground bg-ink p-8 text-ink-foreground shadow-brutal sm:p-10">
              <div className="pointer-events-none absolute inset-0 ismail-grid text-ink-foreground opacity-30" aria-hidden />
              <div
                className="pointer-events-none absolute -right-16 -top-16 size-56 rounded-full bg-primary"
                aria-hidden
              />
              <div className="relative z-10">
                <span className="inline-flex items-center gap-2 border border-primary bg-primary px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-primary-foreground">
                  <Sparkles className="size-3.5" /> Considered commerce
                </span>

                <p className="mt-10 max-w-sm text-2xl font-extrabold leading-snug tracking-tight text-ink-foreground sm:text-3xl">
                  “Fewer, better things — and a store that respects your time.”
                </p>

                <div className="mt-10 grid grid-cols-3 gap-4 border-t border-ink-foreground/20 pt-6 text-center">
                  {[
                    { value: "30", label: "Day returns" },
                    { value: "1–2", label: "Day dispatch" },
                    { value: "1", label: "Business day replies" },
                  ].map((stat) => (
                    <div key={stat.label}>
                      <p className="text-2xl font-extrabold tracking-tight text-primary">{stat.value}</p>
                      <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.08em] leading-tight text-ink-foreground/55">{stat.label}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Mission */}
        <section className="border-y-2 border-foreground bg-panel">
          <div className="container-page grid gap-8 py-14 sm:py-16 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="eyebrow">What we are building</p>
              <h2 className="mt-2 text-h2 font-extrabold tracking-tight">
                A store that feels considered, not crowded.
              </h2>
              <p className="mt-4 max-w-md text-sm leading-relaxed text-panel-foreground">
                Instead of endless aisles, we focus on a tighter edit of products that earn their
                place. The result is a catalog that is easier to browse and a checkout that gets out
                of the way.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
              <div className="rounded-xl border border-foreground bg-panel p-6">
                <span className="flex size-10 items-center justify-center rounded-md border border-foreground bg-primary text-primary-foreground">
                  <Target className="size-4.5" />
                </span>
                <h3 className="mt-4 text-base font-extrabold">Our mission</h3>
                <p className="mt-2 text-sm leading-relaxed text-panel-foreground">
                  Make quality everyday products accessible, with transparent pricing and service
                  that treats customers like people.
                </p>
              </div>

              <div className="rounded-xl border border-foreground bg-panel p-6">
                <span className="flex size-10 items-center justify-center rounded-md border border-foreground bg-primary text-primary-foreground">
                  <Users className="size-4.5" />
                </span>
                <h3 className="mt-4 text-base font-extrabold">Customer first</h3>
                <p className="mt-2 text-sm leading-relaxed text-panel-foreground">
                  Every policy is written to be understood at a glance, and every support reply
                  comes from someone who can resolve the issue.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Values */}
        <section className="container-page py-14 sm:py-20">
          <div className="max-w-2xl">
            <p className="eyebrow">What drives us</p>
            <h2 className="mt-2 text-h2 font-extrabold tracking-tight">
              Three things we refuse to compromise on
            </h2>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            {values.map((value) => {
              const Icon = value.icon;
              return (
                <div key={value.title} className="rounded-xl border border-foreground bg-panel p-6 transition-shadow hover:shadow-brutal-sm">
                  <span className="flex size-10 items-center justify-center rounded-md border border-foreground bg-primary text-primary-foreground">
                    <Icon className="size-4.5" />
                  </span>
                  <h3 className="mt-4 text-base font-extrabold">{value.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-panel-foreground">
                    {value.description}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* CTA */}
        <section className="container-page pb-16">
          <div className="flex flex-col items-start justify-between gap-6 rounded-xl border border-foreground bg-panel p-8 shadow-brutal-sm sm:flex-row sm:items-center sm:p-10">
            <div>
              <p className="eyebrow">Ready when you are</p>
              <h2 className="mt-2 text-h2 font-extrabold tracking-tight">
                Find something worth keeping.
              </h2>
              <p className="mt-2 max-w-md text-sm text-panel-foreground">
                Browse the current collection, or reach out if you would like help choosing.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button render={<Link href="/shop" />} nativeButton={false} size="lg" className="h-11 px-5">
                Shop now <ArrowRight />
              </Button>
              <Button
                render={<Link href="/contact-us" />} nativeButton={false}
                variant="outline"
                size="lg"
                className="h-11 px-5"
              >
                <MessageCircle /> Contact us
              </Button>
            </div>
          </div>
        </section>

        <section className="border-t-2 border-foreground">
          <div className="container-page grid grid-cols-1 gap-6 py-8 sm:grid-cols-3">
            {[
              { icon: Truck, title: "Free shipping", copy: "On orders over $50" },
              { icon: RefreshCw, title: "Easy returns", copy: "30-day return window" },
              { icon: ShieldCheck, title: "Secure checkout", copy: "Private by default" },
            ].map((item) => (
              <div key={item.title} className="flex items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-md border border-foreground bg-primary text-primary-foreground">
                  <item.icon className="size-4.5" />
                </span>
                <div>
                  <p className="text-sm font-bold">{item.title}</p>
                  <p className="text-xs text-panel-foreground">{item.copy}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}