import type { ReactNode } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

function ChromeLine({ className }: { className?: string }) {
  return <Skeleton className={cn("bg-background/20", className)} />;
}

export function StorefrontHeaderSkeleton() {
  return (
    <div className="w-full" aria-hidden="true">
      <div className="bg-ink">
        <div className="container-page flex h-9 items-center justify-between">
          <ChromeLine className="h-2.5 w-44" />
          <div className="hidden items-center gap-5 sm:flex">
            <ChromeLine className="h-2.5 w-24" />
            <ChromeLine className="h-2.5 w-16" />
          </div>
        </div>
      </div>

      <div className="border-b border-border bg-panel">
        <div className="container-page flex h-16 items-center gap-3">
          <Skeleton className="size-9 shrink-0 rounded-md" />
          <Skeleton className="h-5 w-24" />
          <Skeleton className="mx-auto hidden h-10 w-full max-w-xl rounded-lg md:block" />
          <div className="ml-auto flex items-center gap-2 md:ml-0">
            <Skeleton className="hidden h-8 w-20 sm:block" />
            <Skeleton className="hidden h-8 w-16 md:block" />
            <Skeleton className="size-9 rounded-md" />
          </div>
        </div>
        <div className="container-page pb-3 md:hidden">
          <Skeleton className="h-10 w-full rounded-lg" />
        </div>
      </div>

    </div>
  );
}

export function StorefrontFooterSkeleton() {
  return (
    <footer
      className="mt-auto border-t border-ink-foreground/15 bg-ink"
      aria-hidden="true"
    >
      <div className="container-page grid gap-10 py-14 md:grid-cols-12 md:py-16">
        <div className="space-y-5 md:col-span-4">
          <div className="flex items-center gap-2.5">
            <Skeleton className="size-9 rounded-md bg-background/20" />
            <Skeleton className="h-4 w-28 bg-background/20" />
          </div>
          <div className="space-y-2">
            <Skeleton className="h-3 w-full max-w-xs bg-background/10" />
            <Skeleton className="h-3 w-4/5 max-w-xs bg-background/10" />
          </div>
          <div className="flex gap-2">
            {Array.from({ length: 4 }).map((_, index) => (
              <Skeleton key={index} className="size-9 rounded-md bg-background/10" />
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-8">
          {Array.from({ length: 3 }).map((_, column) => (
            <div key={column} className="space-y-3">
              <Skeleton className="h-2.5 w-16 bg-background/20" />
              <div className="space-y-2.5">
                {Array.from({ length: 4 }).map((_, row) => (
                  <Skeleton key={row} className="h-2.5 w-24 bg-background/10" />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="border-t border-ink-foreground/15">
        <div className="container-page grid gap-6 py-8 sm:grid-cols-2">
          {Array.from({ length: 2 }).map((_, index) => (
            <div key={index} className="flex gap-3">
              <Skeleton className="mt-0.5 size-4 shrink-0 rounded-sm bg-background/20" />
              <div className="w-full space-y-2">
                <Skeleton className="h-2.5 w-16 bg-background/20" />
                <Skeleton className="h-3 w-full max-w-[220px] bg-background/10" />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="border-t border-ink-foreground/15">
        <div className="container-page flex flex-col items-center justify-between gap-3 py-6 sm:flex-row">
          <Skeleton className="h-2.5 w-48 bg-background/10" />
          <div className="flex items-center gap-5">
            {Array.from({ length: 3 }).map((_, index) => (
              <Skeleton key={index} className="h-2.5 w-12 bg-background/10" />
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}

export function StorefrontLoadingShell({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div role="status" aria-busy="true" className="flex min-h-screen flex-col">
      <span className="sr-only">{label}</span>
      <StorefrontHeaderSkeleton />
      <main className="flex-grow">{children}</main>
      <StorefrontFooterSkeleton />
    </div>
  );
}

export function ProductCardSkeleton() {
  return (
    <div
      className="flex h-full flex-col overflow-hidden rounded-xl border border-foreground/15 bg-card"
      aria-hidden="true"
    >
      <div className="p-2 pb-0">
        <div className="relative aspect-[4/5] w-full overflow-hidden rounded-lg bg-surface">
          <Skeleton className="absolute left-2.5 top-2.5 h-6 w-12 rounded-none border border-foreground/10" />
          <Skeleton className="absolute bottom-2.5 right-2.5 size-10 rounded-full border border-foreground/10" />
        </div>
      </div>
      <div className="flex flex-1 flex-col p-4">
        <Skeleton className="h-2.5 w-28" />
        <Skeleton className="mt-2 h-4 w-11/12" />
        <Skeleton className="mt-1.5 h-4 w-2/3" />
        <div className="mt-auto flex flex-wrap items-end justify-between gap-x-3 gap-y-1.5 pt-4">
          <Skeleton className="h-5 w-20" />
          <Skeleton className="h-2.5 w-14" />
        </div>
      </div>
    </div>
  );
}

export function ProductGridSkeleton({
  count = 6,
  columns = 3,
  className,
}: {
  count?: number;
  columns?: 3 | 4;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "grid grid-cols-1 gap-x-5 gap-y-9 sm:grid-cols-2",
        columns === 4 ? "lg:grid-cols-4" : "xl:grid-cols-3",
        className
      )}
      aria-hidden="true"
    >
      {Array.from({ length: count }).map((_, index) => (
        <ProductCardSkeleton key={index} />
      ))}
    </div>
  );
}

export function HomeLoadingSkeleton() {
  return (
    <StorefrontLoadingShell label="Loading the storefront…">
      <section className="container-page pt-4 pb-10 sm:pt-6 sm:pb-12 lg:pb-16">
        <div className="grid overflow-hidden rounded-xl border border-foreground/15 bg-card lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
          <div className="order-last flex flex-col justify-center p-6 sm:p-9 lg:order-first lg:min-h-[560px] lg:p-12">
            <Skeleton className="h-[3px] w-10 bg-primary" />
            <Skeleton className="mt-6 h-12 w-full max-w-xl" />
            <Skeleton className="mt-3 h-12 w-4/5 max-w-lg" />
            <Skeleton className="mt-5 h-4 w-full max-w-md" />
            <Skeleton className="mt-2 h-4 w-3/4 max-w-sm" />
            <Skeleton className="mt-8 h-11 w-36 rounded-md" />
          </div>
          <div className="order-first min-h-[260px] border-b border-foreground/10 bg-ink sm:min-h-[340px] lg:order-last lg:min-h-[560px] lg:border-b-0 lg:border-l" />
        </div>
      </section>

      <section className="border-y-2 border-foreground bg-panel">
        <div className="container-page grid grid-cols-1 gap-6 py-8 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="flex items-center gap-3">
              <Skeleton className="size-10 shrink-0 rounded-md border border-foreground/20" />
              <div className="space-y-2">
                <Skeleton className="h-3 w-24" />
                <Skeleton className="h-2.5 w-32" />
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="container-page section-y">
        <div className="flex items-end justify-between gap-4">
          <div className="space-y-2">
            <Skeleton className="h-2.5 w-28" />
            <Skeleton className="h-8 w-64" />
          </div>
          <Skeleton className="hidden h-3 w-24 sm:block" />
        </div>

        <div className="mt-7 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, index) => (
            <div
              key={index}
              className="flex flex-col justify-between rounded-xl border border-foreground bg-card p-5"
            >
              <div className="flex items-start justify-between">
                <Skeleton className="size-10 rounded-md" />
                <Skeleton className="h-2.5 w-5" />
              </div>
              <div className="mt-8 space-y-2">
                <Skeleton className="h-3.5 w-24" />
                <Skeleton className="h-2.5 w-16" />
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="border-y border-foreground/15 bg-surface">
        <div className="container-page section-y">
          <div className="flex items-end justify-between gap-4">
            <div className="space-y-2">
              <Skeleton className="h-2.5 w-24" />
              <Skeleton className="h-8 w-60" />
              <Skeleton className="h-3 w-80 max-w-full" />
            </div>
            <Skeleton className="hidden h-3 w-28 sm:block" />
          </div>

          <div className="mt-8 grid gap-5 lg:grid-cols-[0.78fr_1.22fr]">
            <div className="flex flex-col justify-between rounded-xl border-2 border-foreground bg-ink p-6 sm:p-8">
              <div className="space-y-4">
                <Skeleton className="h-2.5 w-32 bg-background/20" />
                <Skeleton className="h-9 w-full bg-background/20" />
                <Skeleton className="h-9 w-4/5 bg-background/20" />
                <Skeleton className="h-3 w-full bg-background/10" />
                <Skeleton className="h-3 w-11/12 bg-background/10" />
              </div>
              <div className="mt-10 space-y-5 border-t border-background/15 pt-5">
                <div className="flex items-end gap-4">
                  <Skeleton className="h-12 w-14 bg-background/20" />
                  <Skeleton className="h-7 w-32 bg-background/10" />
                </div>
                <Skeleton className="h-10 w-full rounded-md bg-background/20 sm:w-44" />
              </div>
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              {Array.from({ length: 4 }).map((_, index) => (
                <ProductCardSkeleton key={index} />
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="border-b-2 border-foreground bg-primary">
        <div className="container-page grid lg:grid-cols-2">
          <div className="space-y-4 py-12 lg:py-16 lg:pr-12">
            <Skeleton className="h-2.5 w-28" />
            <Skeleton className="h-10 w-full max-w-lg" />
            <Skeleton className="h-10 w-3/4 max-w-md" />
            <Skeleton className="h-4 w-full max-w-md" />
            <Skeleton className="h-4 w-2/3 max-w-sm" />
            <div className="flex gap-3 pt-3">
              <Skeleton className="h-10 w-44 rounded-md" />
              <Skeleton className="h-10 w-28 rounded-md bg-transparent" />
            </div>
          </div>
          <div className="min-h-[320px] border-t-2 border-foreground bg-ink/10 sm:min-h-[420px] lg:min-h-[500px] lg:border-l-2 lg:border-t-0" />
        </div>
      </section>

      <section className="container-page section-y">
        <div className="flex items-end justify-between gap-4">
          <div className="space-y-2">
            <Skeleton className="h-2.5 w-20" />
            <Skeleton className="h-8 w-36" />
          </div>
          <Skeleton className="hidden h-3 w-28 sm:block" />
        </div>
        <ProductGridSkeleton count={4} columns={4} className="mt-8" />
      </section>

      <section className="container-page pb-16 sm:pb-20">
        <div className="flex items-end justify-between gap-4">
          <div className="space-y-2">
            <Skeleton className="h-2.5 w-32" />
            <Skeleton className="h-8 w-52" />
          </div>
          <Skeleton className="hidden h-3 w-64 sm:block" />
        </div>
        <div className="mt-8 overflow-hidden rounded-xl border-2 border-foreground bg-card lg:grid lg:grid-cols-[1.1fr_0.9fr]">
          <Skeleton className="min-h-[340px] rounded-none sm:min-h-[440px] lg:min-h-[540px]" />
          <div className="flex flex-col justify-between bg-ink p-6 sm:p-8">
            <div className="space-y-3">
              <Skeleton className="h-2.5 w-24 bg-background/20" />
              <Skeleton className="h-8 w-48 bg-background/20" />
              <Skeleton className="h-3 w-full bg-background/10" />
              <Skeleton className="h-3 w-4/5 bg-background/10" />
            </div>
            <div className="mt-8 space-y-3 border-y border-background/15 py-4">
              {Array.from({ length: 3 }).map((_, index) => (
                <div key={index} className="flex items-center gap-3">
                  <Skeleton className="h-3 w-5 bg-background/20" />
                  <Skeleton className="size-12 rounded-md bg-background/20" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-3 w-4/5 bg-background/20" />
                    <Skeleton className="h-2.5 w-16 bg-background/10" />
                  </div>
                </div>
              ))}
            </div>
            <Skeleton className="mt-6 h-10 w-full rounded-md bg-background/20" />
          </div>
        </div>
      </section>

      <section className="border-y-2 border-foreground bg-panel">
        <div className="container-page grid gap-10 py-16 sm:py-20 lg:grid-cols-2 lg:items-center lg:gap-16">
          <Skeleton className="aspect-[4/3] w-full rounded-xl border-2 border-foreground" />
          <div className="space-y-3">
            <Skeleton className="h-2.5 w-28" />
            <Skeleton className="h-8 w-64" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-11/12" />
            <Skeleton className="h-4 w-4/5" />
            <div className="space-y-2 pt-3">
              {Array.from({ length: 3 }).map((_, index) => (
                <div key={index} className="flex items-center gap-2.5">
                  <Skeleton className="size-5 rounded-full" />
                  <Skeleton className="h-3 w-64 max-w-full" />
                </div>
              ))}
            </div>
            <Skeleton className="mt-4 h-9 w-36 rounded-md" />
          </div>
        </div>
      </section>

      <section className="container-page section-y">
        <div className="space-y-2">
          <Skeleton className="h-2.5 w-24" />
          <Skeleton className="h-8 w-72 max-w-full" />
        </div>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div
              key={index}
              className="rounded-xl border border-foreground bg-card p-6"
            >
              <div className="flex gap-1">
                {Array.from({ length: 5 }).map((_, star) => (
                  <Skeleton key={star} className="size-3.5" />
                ))}
              </div>
              <div className="mt-4 space-y-2">
                <Skeleton className="h-3 w-full" />
                <Skeleton className="h-3 w-11/12" />
                <Skeleton className="h-3 w-3/4" />
              </div>
              <Skeleton className="mt-6 h-2.5 w-32" />
            </div>
          ))}
        </div>
      </section>

      <section className="container-page pb-16 sm:pb-20">
        <div className="rounded-xl border-2 border-foreground bg-ink p-7 sm:p-10 lg:p-14">
          <div className="grid gap-8 lg:grid-cols-2 lg:items-center lg:gap-12">
            <div className="space-y-3">
              <Skeleton className="h-2.5 w-16 bg-background/20" />
              <Skeleton className="h-8 w-64 bg-background/20" />
              <Skeleton className="h-3 w-full bg-background/10" />
              <Skeleton className="h-3 w-4/5 bg-background/10" />
            </div>
            <div className="space-y-3">
              <Skeleton className="h-11 w-full rounded-lg bg-background/15" />
              <Skeleton className="h-2.5 w-40 bg-background/10" />
            </div>
          </div>
        </div>
      </section>
    </StorefrontLoadingShell>
  );
}

export function ProductDetailLoadingSkeleton() {
  return (
    <StorefrontLoadingShell label="Loading product details…">
      <div className="container-page py-6 sm:py-8">
        <nav className="flex items-center gap-1.5" aria-hidden="true">
          <Skeleton className="h-2.5 w-10" />
          <Skeleton className="size-3" />
          <Skeleton className="h-2.5 w-20" />
          <Skeleton className="size-3" />
          <Skeleton className="h-2.5 w-32" />
        </nav>

        <div className="mt-5 grid gap-10 lg:grid-cols-2 lg:gap-14">
          <div className="space-y-3">
            <Skeleton className="aspect-square w-full rounded-xl border border-foreground" />
            <div className="grid grid-cols-5 gap-2">
              {Array.from({ length: 5 }).map((_, index) => (
                <Skeleton
                  key={index}
                  className="aspect-square rounded-md border border-foreground/30"
                />
              ))}
            </div>
          </div>

          <div>
            <Skeleton className="h-2.5 w-36" />
            <Skeleton className="mt-4 h-10 w-11/12" />
            <Skeleton className="mt-2 h-10 w-3/4" />
            <Skeleton className="mt-4 h-3 w-32" />
            <div className="mt-6 flex items-baseline gap-3">
              <Skeleton className="h-8 w-24" />
              <Skeleton className="h-4 w-16" />
            </div>
            <Skeleton className="mt-2 h-3 w-64 max-w-full" />
            <div className="mt-6">
              <Skeleton className="h-6 w-24 rounded-md" />
            </div>
            <div className="mt-5 space-y-2">
              <Skeleton className="h-3.5 w-full" />
              <Skeleton className="h-3.5 w-11/12" />
              <Skeleton className="h-3.5 w-3/4" />
            </div>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Skeleton className="h-12 w-full rounded-lg sm:w-32" />
              <Skeleton className="h-12 flex-1 rounded-lg" />
              <Skeleton className="h-12 flex-1 rounded-lg" />
            </div>
            <div className="mt-7 space-y-3 border-t border-foreground/10 pt-5">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
            </div>
          </div>
        </div>
      </div>

      <section className="border-t bg-surface">
        <div className="container-page py-14">
          <Skeleton className="h-2.5 w-24" />
          <Skeleton className="mt-2 h-7 w-52" />
          <ProductGridSkeleton count={4} columns={4} className="mt-8" />
        </div>
      </section>
    </StorefrontLoadingShell>
  );
}
