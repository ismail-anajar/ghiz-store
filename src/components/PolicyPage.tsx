import React from "react";
import Link from "next/link";
import { LifeBuoy } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import PageHeader from "@/components/PageHeader";
import HelpNav from "@/components/HelpNav";
import { Button } from "@/components/ui/button";

interface PolicyPageProps {
  eyebrow: string;
  title: string;
  description: string;
  children: React.ReactNode;
}

export default function PolicyPage({ eyebrow, title, description, children }: PolicyPageProps) {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />

      <main className="container-page flex-grow py-10 sm:py-14">
        <PageHeader eyebrow={eyebrow} title={title} description={description} />

        <div className="mt-10 grid items-start gap-10 lg:grid-cols-[220px_minmax(0,1fr)]">
          <aside className="lg:sticky lg:top-40">
            <p className="eyebrow px-3">Help & policies</p>
            <HelpNav />

            <div className="mt-4 rounded-lg border border-foreground bg-panel p-4 shadow-brutal-sm">
              <span className="flex size-9 items-center justify-center rounded-md border border-foreground bg-primary text-primary-foreground">
                <LifeBuoy className="size-4" />
              </span>
              <p className="mt-3 text-sm font-bold">Still need help?</p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                Our support desk replies within one business day.
              </p>
              <Button
                render={<Link href="/contact-us" />} nativeButton={false}
                variant="outline"
                size="sm"
                className="mt-3 w-full px-4"
              >
                Contact support
              </Button>
            </div>
          </aside>

          <div className="min-w-0 max-w-3xl space-y-6">{children}</div>
        </div>
      </main>

      <Footer />
    </div>
  );
}