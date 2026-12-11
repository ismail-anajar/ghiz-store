import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

export function SkeletonStatus({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div role="status" aria-busy="true">
      <span className="sr-only">{label}</span>
      {children}
    </div>
  );
}

export function AdminPageHeaderSkeleton() {
  return (
    <div
      className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"
      aria-hidden="true"
    >
      <div className="min-w-0 space-y-2">
        <Skeleton className="h-2.5 w-28" />
        <Skeleton className="h-8 w-52" />
        <Skeleton className="h-3 w-80 max-w-full" />
      </div>
      <Skeleton className="h-9 w-28 rounded-md" />
    </div>
  );
}

export function AdminToolbarSkeleton({ chips = 4 }: { chips?: number }) {
  return (
    <div
      className="flex flex-col gap-4 rounded-xl border border-foreground bg-card p-5 md:flex-row md:items-center md:justify-between"
      aria-hidden="true"
    >
      <Skeleton className="h-10 w-full max-w-md rounded-lg" />
      <div className="flex flex-wrap gap-1.5">
        {Array.from({ length: chips }).map((_, index) => (
          <Skeleton key={index} className="h-8 w-16 rounded-md" />
        ))}
      </div>
    </div>
  );
}

export function AdminTableSkeleton({
  columns = 6,
  rows = 6,
  firstCell = "text",
  showActions = true,
  showHeader = true,
  className,
}: {
  columns?: number;
  rows?: number;
  firstCell?: "text" | "avatar" | "thumb";
  showActions?: boolean;
  showHeader?: boolean;
  className?: string;
}) {
  const middleColumns = Math.max(columns - (showActions ? 2 : 1), 0);

  return (
    <div className={cn("w-full", className)} aria-hidden="true">
      {showHeader && (
        <div className="flex items-center gap-6 border-b border-foreground/20 bg-surface/60 px-5 py-3">
          {Array.from({ length: columns }).map((_, index) => (
            <Skeleton
              key={index}
              className={cn(
                "h-2.5 flex-1",
                index === 0 ? "max-w-[180px]" : "max-w-[110px]",
                index === columns - 1 && "ml-auto max-w-[60px]"
              )}
            />
          ))}
        </div>
      )}

      <div className="divide-y divide-foreground/10">
        {Array.from({ length: rows }).map((_, rowIndex) => (
          <div key={rowIndex} className="flex items-center gap-6 px-5 py-4">
            <div className="flex min-w-0 flex-1 items-center gap-3">
              {firstCell === "avatar" && (
                <Skeleton className="size-9 shrink-0 rounded-md" />
              )}
              {firstCell === "thumb" && (
                <Skeleton className="size-11 shrink-0 rounded-md" />
              )}
              <div className="min-w-0 flex-1 space-y-2">
                <Skeleton className="h-3 w-full max-w-[180px]" />
                <Skeleton className="h-2.5 w-2/3 max-w-[120px]" />
              </div>
            </div>

            {Array.from({ length: middleColumns }).map((_, columnIndex) => (
              <Skeleton
                key={columnIndex}
                className="hidden h-3 flex-1 max-w-[110px] sm:block"
              />
            ))}

            {showActions ? (
              <div className="ml-auto flex shrink-0 items-center gap-2">
                <Skeleton className="size-7 rounded-md" />
                <Skeleton className="size-7 rounded-md" />
              </div>
            ) : (
              <Skeleton className="ml-auto h-3 w-14 shrink-0" />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminDashboardSkeleton() {
  return (
    <div className="space-y-6" aria-hidden="true">
      <AdminPageHeaderSkeleton />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="rounded-xl border border-foreground bg-card p-5 shadow-yellow-sm"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-2">
                <Skeleton className="h-2.5 w-20" />
                <Skeleton className="h-7 w-24" />
              </div>
              <Skeleton className="size-10 rounded-md" />
            </div>
            <Skeleton className="mt-3 h-3 w-32" />
          </div>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <section className="overflow-hidden rounded-xl border border-foreground bg-card xl:col-span-2">
          <div className="flex items-center justify-between gap-3 border-b border-foreground/20 px-5 py-4">
            <div className="space-y-2">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-3 w-40" />
            </div>
            <Skeleton className="h-8 w-20 rounded-md" />
          </div>
          <AdminTableSkeleton columns={4} rows={5} showActions={false} />
        </section>

        <div className="space-y-6">
          {Array.from({ length: 2 }).map((_, index) => (
            <section
              key={index}
              className="rounded-xl border border-foreground bg-card p-5"
            >
              <div className="space-y-2">
                <Skeleton className="h-4 w-28" />
                <Skeleton className="h-3 w-40" />
              </div>
              <div className="mt-5 space-y-3">
                {Array.from({ length: 4 }).map((_, row) => (
                  <div key={row} className="flex items-center gap-3">
                    <Skeleton className="size-9 shrink-0 rounded-md" />
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <Skeleton className="h-2.5 w-full max-w-[160px]" />
                      <Skeleton className="h-2 w-20" />
                    </div>
                    <Skeleton className="h-2.5 w-12" />
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}

export function SettingsFormSkeleton() {
  return (
    <div className="space-y-4" aria-hidden="true">
      <div className="flex gap-6 border-b border-foreground/15 pb-3">
        {Array.from({ length: 4 }).map((_, index) => (
          <Skeleton key={index} className="h-4 w-20" />
        ))}
      </div>

      {Array.from({ length: 2 }).map((_, section) => (
        <section
          key={section}
          className="space-y-4 rounded-xl border border-foreground bg-card p-5 sm:p-6"
        >
          <div className="space-y-2">
            <Skeleton className="h-5 w-32" />
            <Skeleton className="h-3 w-64 max-w-full" />
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {Array.from({ length: 4 }).map((_, field) => (
              <div key={field} className="space-y-2">
                <Skeleton className="h-3 w-24" />
                <Skeleton className="h-9 w-full rounded-md" />
              </div>
            ))}
          </div>
          <Skeleton className="h-10 w-32 rounded-md" />
        </section>
      ))}
    </div>
  );
}

export function AdminSettingsSkeleton() {
  return (
    <div className="mx-auto max-w-4xl space-y-6" aria-hidden="true">
      <AdminPageHeaderSkeleton />
      <SettingsFormSkeleton />
    </div>
  );
}

export function ProductFormFieldsSkeleton() {
  return (
    <div className="space-y-6" aria-hidden="true">
      {Array.from({ length: 4 }).map((_, section) => (
        <section
          key={section}
          className="space-y-4 rounded-xl border border-foreground bg-card p-5 sm:p-6"
        >
          <div className="space-y-2">
            <Skeleton className="h-5 w-36" />
            <Skeleton className="h-3 w-72 max-w-full" />
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {Array.from({ length: 4 }).map((_, field) => (
              <div key={field} className="space-y-2">
                <Skeleton className="h-3 w-24" />
                <Skeleton className="h-9 w-full rounded-md" />
              </div>
            ))}
          </div>
          <Skeleton className="h-24 w-full rounded-lg" />
        </section>
      ))}
      <div className="flex justify-end gap-3">
        <Skeleton className="h-10 w-28 rounded-md" />
        <Skeleton className="h-10 w-36 rounded-md" />
      </div>
    </div>
  );
}

export function ProductFormSkeleton() {
  return (
    <div className="mx-auto max-w-5xl space-y-6" aria-hidden="true">
      <AdminPageHeaderSkeleton />
      <ProductFormFieldsSkeleton />
    </div>
  );
}

export function AdminAuthSkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      className="flex min-h-screen bg-surface"
    >
      <span className="sr-only">Verifying admin access…</span>
      <aside className="hidden w-64 shrink-0 border-r-2 border-foreground bg-panel p-3 lg:block">
        <div className="flex items-center gap-3 px-2 py-2">
          <Skeleton className="size-9 rounded-md" />
          <div className="space-y-2">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-2.5 w-16" />
          </div>
        </div>
        <div className="mt-6 space-y-6">
          {Array.from({ length: 3 }).map((_, group) => (
            <div key={group} className="space-y-2">
              <Skeleton className="ml-2 h-2.5 w-16" />
              {Array.from({ length: group === 1 ? 4 : 1 }).map((_, row) => (
                <div key={row} className="flex items-center gap-3 px-2 py-2">
                  <Skeleton className="size-4 rounded-sm" />
                  <Skeleton className="h-3 w-24" />
                </div>
              ))}
            </div>
          ))}
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex h-14 shrink-0 items-center gap-3 border-b-2 border-foreground bg-background px-4 sm:px-6">
          <Skeleton className="size-8 rounded-md" />
          <Skeleton className="h-3 w-24" />
          <div className="ml-auto flex items-center gap-2">
            <Skeleton className="hidden h-8 w-24 rounded-md sm:block" />
            <Skeleton className="size-8 rounded-md" />
          </div>
        </div>
        <div className="flex-1 p-4 sm:p-6 lg:p-8">
          <AdminDashboardSkeleton />
        </div>
      </div>
    </div>
  );
}
