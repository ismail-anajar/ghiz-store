import {
  AdminPageHeaderSkeleton,
  AdminTableSkeleton,
} from "@/components/skeletons/admin";
import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="space-y-6" role="status" aria-busy="true">
      <span className="sr-only">Loading products…</span>
      <AdminPageHeaderSkeleton />
      <div className="relative w-full max-w-md">
        <Skeleton className="h-10 w-full rounded-lg" />
      </div>
      <div className="overflow-hidden rounded-xl border border-foreground bg-card">
        <AdminTableSkeleton columns={6} firstCell="thumb" />
      </div>
    </div>
  );
}
