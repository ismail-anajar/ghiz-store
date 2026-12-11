import {
  AdminPageHeaderSkeleton,
  AdminTableSkeleton,
} from "@/components/skeletons/admin";
import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="space-y-6" role="status" aria-busy="true">
      <span className="sr-only">Loading customers…</span>
      <AdminPageHeaderSkeleton />
      <Skeleton className="h-10 w-full max-w-md rounded-lg" />
      <div className="overflow-hidden rounded-xl border border-foreground bg-card">
        <AdminTableSkeleton columns={4} rows={5} firstCell="avatar" />
      </div>
    </div>
  );
}
