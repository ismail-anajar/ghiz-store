import React from "react";
import Link from "next/link";
import { ArrowRight, Clock, Mail, MapPin, MessageCircle, Phone, ShoppingBag } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import PageHeader from "@/components/PageHeader";
import ContactForm from "@/components/ContactForm";
import { Button } from "@/components/ui/button";
import { getSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export default async function ContactUsPage() {
  const settings = await getSettings();
  const logoText = settings.logoText || "ghizlaneStore";
  const fallbackEmail = `support@${logoText.toLowerCase().replace(/[^a-z0-9]/g, "")}.com`;
  const supportEmail = settings.footerMailAddress || fallbackEmail;
  const officeAddress = settings.footerOfficeAddress || "";

  const channels = [
    {
      icon: Mail,
      label: "Email us",
      value: supportEmail,
      href: `mailto:${supportEmail}`,
      note: "Best for order questions and returns",
    },
    {
      icon: Phone,
      label: "Call customer care",
      value: "+39 371 308 1159",
      href: "tel:+393713081159",
      note: "Monday to Friday, 9am–6pm",
    },
    {
      icon: Clock,
      label: "Response time",
      value: "Within one business day",
      note: "We reply in the order messages arrive",
    },
  ];

  return (
    <div className="flex min-h-screen flex-col">
      <Header />

      <main className="container-page flex-grow py-10 sm:py-14">
        <PageHeader
          eyebrow="Contact"
          title="Talk to a human"
          description="Questions about a product, an order, or a return? Send us the details and we'll point you in the right direction."
        />

        <div className="mt-10 grid items-start gap-14 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-14">
          {/* Support channels */}
          <div className="space-y-5">
            <div className="rounded-lg border border-foreground bg-panel">
              <div className="border-b border-foreground/15 p-5">
                <h2 className="text-base font-extrabold">Support channels</h2>
                <p className="mt-1 text-sm text-panel-foreground">
                  Reach us the way that suits you best.
                </p>
              </div>

              <ul className="divide-y divide-foreground/10">
                {channels.map((channel) => (
                  <li key={channel.label} className="flex items-start gap-3 p-5">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-md border border-foreground bg-primary text-primary-foreground">
                      <channel.icon className="size-4.5" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-medium uppercase tracking-[0.12em] text-panel-foreground">
                        {channel.label}
                      </p>
                      {channel.href ? (
                        <a
                          href={channel.href}
                          className="mt-1 block truncate text-sm font-medium"
                        >
                          {channel.value}
                        </a>
                      ) : (
                        <p className="mt-1 text-sm font-medium">{channel.value}</p>
                      )}
                      <p className="mt-0.5 text-xs text-panel-foreground">{channel.note}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <ContactForm />

          {officeAddress && (
            <div className="rounded-lg border border-foreground bg-panel p-5">
              <div className="flex items-start gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-md border border-foreground bg-primary text-primary-foreground">
                  <MapPin className="size-4.5" />
                </span>
                <div>
                  <p className="text-xs font-medium uppercase tracking-[0.12em] text-panel-foreground">
                    Registered office
                  </p>
                  <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-panel-foreground">
                    {officeAddress}
                  </p>
                </div>
              </div>
            </div>
          )}

          <div className="rounded-lg border border-foreground bg-panel p-5">
            <div className="flex items-start gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-md border border-foreground bg-primary text-primary-foreground">
                <MessageCircle className="size-4.5" />
              </span>
              <div>
                <p className="text-sm font-medium">Looking for a quick answer?</p>
                <p className="mt-1 text-sm leading-relaxed text-panel-foreground">
                  Shipping, payments, and returns are covered in our help center.
                </p>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <Button render={<Link href="/faq" />} nativeButton={false} variant="outline" size="sm" className="rounded-lg px-3">
                Browse FAQ <ArrowRight />
              </Button>
              <Button render={<Link href="/orders" />} nativeButton={false} variant="ghost" size="sm" className="rounded-lg px-3">
                <ShoppingBag /> Track an order
              </Button>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}