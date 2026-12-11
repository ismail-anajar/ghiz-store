import {
  AdminPageHeaderSkeleton,
  AdminTableSkeleton,
} from "@/components/skeletons/admin";
import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="space-y-6" role="status" aria-busy="true">
      <span className="sr-only">Loading categories…</span>
      <AdminPageHeaderSkeleton />

      <div className="grid gap-6 md:grid-cols-3">
        <div className="space-y-4 rounded-xl border border-foreground bg-card p-5">
          <div className="space-y-2">
            <Skeleton className="h-5 w-32" />
            <Skeleton className="h-3 w-48" />
          </div>
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, index) => (
              <div key={index} className="space-y-2">
                <Skeleton className="h-3 w-24" />
                <Skeleton className="h-9 w-full rounded-md" />
              </div>
            ))}
          </div>
          <Skeleton className="h-10 w-full rounded-md" />
        </div>

        <div className="overflow-hidden rounded-xl border border-foreground bg-card md:col-span-2">
          <AdminTableSkeleton columns={3} rows={6} firstCell="text" />
        </div>
      </div>
    </div>
  );
}
