import { Skeleton } from "@/components/ui/skeleton";

export function CartSkeleton() {
  return (
    <main
      className="container-page flex-grow py-10 sm:py-14"
      role="status"
      aria-busy="true"
    >
      <span className="sr-only">Loading your cart…</span>

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2">
          <Skeleton className="h-2.5 w-20" />
          <Skeleton className="h-9 w-48" />
          <Skeleton className="h-3 w-20" />
        </div>
        <Skeleton className="h-10 w-40 rounded-md" />
      </div>

      <div className="mt-8 grid items-start gap-8 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-8">
          <div className="rounded-xl border border-foreground bg-surface p-4">
            <div className="flex items-center gap-3">
              <Skeleton className="size-9 shrink-0 rounded-md" />
              <div className="min-w-0 flex-1 space-y-2">
                <Skeleton className="h-3 w-48 max-w-full" />
                <Skeleton className="h-2 w-full" />
              </div>
            </div>
          </div>

          <div className="divide-y divide-foreground/10 rounded-xl border border-foreground bg-card">
            {Array.from({ length: 3 }).map((_, index) => (
              <div key={index} className="flex gap-4 p-4 sm:p-5">
                <Skeleton className="size-24 shrink-0 rounded-md sm:size-28" />
                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0 flex-1 space-y-2">
                      <Skeleton className="h-2.5 w-20" />
                      <Skeleton className="h-4 w-3/4" />
                      <Skeleton className="h-3 w-24" />
                    </div>
                    <Skeleton className="h-4 w-16 shrink-0" />
                  </div>
                  <div className="mt-auto flex items-center justify-between gap-3 pt-4">
                    <Skeleton className="h-9 w-28 rounded-md" />
                    <Skeleton className="h-3 w-12" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-4">
          <div className="space-y-4 rounded-xl border border-foreground bg-card p-5">
            <Skeleton className="h-5 w-32" />
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="flex items-center justify-between gap-4">
                <Skeleton className="h-3 w-24" />
                <Skeleton className="h-3 w-16" />
              </div>
            ))}
            <Skeleton className="my-2 h-px w-full" />
            <div className="flex items-center justify-between gap-4">
              <Skeleton className="h-4 w-16" />
              <Skeleton className="h-5 w-20" />
            </div>
            <Skeleton className="mt-2 h-11 w-full rounded-md" />
            <Skeleton className="h-9 w-full rounded-md" />
          </div>
        </div>
      </div>
    </main>
  );
}

export function AccountSkeleton() {
  return (
    <main
      className="container-page flex-grow py-10 sm:py-14"
      role="status"
      aria-busy="true"
    >
      <span className="sr-only">Loading your account…</span>

      <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <Skeleton className="size-14 rounded-md" />
          <div className="space-y-2">
            <Skeleton className="h-8 w-44" />
            <Skeleton className="h-3 w-52" />
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Skeleton className="h-9 w-32 rounded-md" />
          <Skeleton className="h-9 w-28 rounded-md" />
          <Skeleton className="h-9 w-20 rounded-md" />
        </div>
      </div>

      <div className="mt-9 flex gap-6 border-b border-foreground/15 pb-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <Skeleton key={index} className="h-4 w-20" />
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="space-y-5 rounded-xl border border-foreground bg-card p-6 lg:col-span-2">
          <div className="space-y-2">
            <Skeleton className="h-5 w-40" />
            <Skeleton className="h-3 w-72 max-w-full" />
          </div>
          {Array.from({ length: 2 }).map((_, index) => (
            <div key={index} className="space-y-2">
              <Skeleton className="h-3 w-24" />
              <Skeleton className="h-11 w-full max-w-lg rounded-md" />
            </div>
          ))}
          <Skeleton className="h-10 w-32 rounded-md" />
        </div>

        <div className="space-y-4 rounded-xl border border-foreground bg-surface p-6">
          <Skeleton className="h-5 w-36" />
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="flex items-center justify-between gap-4">
              <Skeleton className="h-3 w-20" />
              <Skeleton className="h-3 w-24" />
            </div>
          ))}
          <Skeleton className="my-2 h-px w-full" />
          <Skeleton className="h-10 w-full rounded-md" />
        </div>
      </div>
    </main>
  );
}

export function OrdersSkeleton() {
  return (
    <main
      className="container-page flex-grow py-10 sm:py-14"
      role="status"
      aria-busy="true"
    >
      <span className="sr-only">Fetching your order history…</span>

      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <Skeleton className="h-2.5 w-24" />
          <Skeleton className="h-9 w-44" />
          <Skeleton className="h-3 w-80 max-w-full" />
        </div>
        <Skeleton className="h-10 w-44 rounded-md" />
      </div>

      <div className="mt-8 flex flex-wrap gap-1.5">
        {Array.from({ length: 5 }).map((_, index) => (
          <Skeleton key={index} className="h-8 w-24 rounded-md" />
        ))}
      </div>

      <div className="mt-6 space-y-5">
        {Array.from({ length: 3 }).map((_, index) => (
          <article
            key={index}
            className="overflow-hidden rounded-xl border border-foreground bg-card"
          >
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-foreground/15 bg-surface/60 px-5 py-4">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Skeleton className="h-5 w-20 rounded-sm" />
                  <Skeleton className="h-3 w-14" />
                </div>
                <Skeleton className="h-4 w-40" />
                <Skeleton className="h-3 w-32" />
              </div>
              <div className="space-y-2 text-right">
                <Skeleton className="ml-auto h-3 w-16" />
                <Skeleton className="ml-auto h-5 w-24" />
              </div>
            </div>

            <div className="space-y-5 px-5 py-5">
              <div className="flex items-center justify-between gap-2">
                {Array.from({ length: 4 }).map((_, step) => (
                  <div key={step} className="flex flex-1 items-center gap-2">
                    <Skeleton className="size-6 shrink-0 rounded-full" />
                    <Skeleton className="h-2 w-full" />
                  </div>
                ))}
              </div>
              <div className="flex items-center gap-4">
                <Skeleton className="size-16 shrink-0 rounded-md" />
                <div className="min-w-0 flex-1 space-y-2">
                  <Skeleton className="h-3.5 w-2/3" />
                  <Skeleton className="h-3 w-1/3" />
                </div>
                <Skeleton className="h-4 w-16" />
              </div>
            </div>
          </article>
        ))}
      </div>
    </main>
  );
}

export function CheckoutSkeleton() {
  return (
    <main
      className="container-page flex-grow py-10 sm:py-14"
      role="status"
      aria-busy="true"
    >
      <span className="sr-only">Preparing your checkout…</span>

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2">
          <Skeleton className="h-2.5 w-28" />
          <Skeleton className="h-9 w-40" />
          <Skeleton className="h-3 w-72 max-w-full" />
        </div>
        <Skeleton className="h-4 w-32" />
      </div>

      <div className="mt-8 grid items-start gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          {Array.from({ length: 3 }).map((_, section) => (
            <section
              key={section}
              className="space-y-5 rounded-xl border border-foreground bg-panel p-5"
            >
              <div className="flex items-center justify-between gap-4 border-b border-foreground/15 pb-5">
                <div className="flex items-center gap-3">
                  <Skeleton className="size-7 rounded-md" />
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-36" />
                    <Skeleton className="h-3 w-48" />
                  </div>
                </div>
                <Skeleton className="h-8 w-24 rounded-md" />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                {Array.from({ length: section === 2 ? 2 : 4 }).map((_, field) => (
                  <div key={field} className="space-y-2">
                    <Skeleton className="h-3 w-24" />
                    <Skeleton className="h-10 w-full rounded-md" />
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>

        <div className="lg:col-span-4">
          <div className="space-y-4 rounded-xl border border-foreground bg-panel p-5">
            <Skeleton className="h-5 w-32" />
            {Array.from({ length: 3 }).map((_, index) => (
              <div key={index} className="flex items-center gap-3">
                <Skeleton className="size-14 shrink-0 rounded-md" />
                <div className="min-w-0 flex-1 space-y-2">
                  <Skeleton className="h-3 w-3/4" />
                  <Skeleton className="h-2.5 w-1/2" />
                </div>
                <Skeleton className="h-3 w-12" />
              </div>
            ))}
            <Skeleton className="my-2 h-px w-full" />
            {Array.from({ length: 3 }).map((_, index) => (
              <div key={index} className="flex items-center justify-between gap-4">
                <Skeleton className="h-3 w-20" />
                <Skeleton className="h-3 w-16" />
              </div>
            ))}
            <div className="flex items-center justify-between gap-4">
              <Skeleton className="h-4 w-16" />
              <Skeleton className="h-6 w-24" />
            </div>
            <Skeleton className="h-11 w-full rounded-md" />
          </div>
        </div>
      </div>
    </main>
  );
}
