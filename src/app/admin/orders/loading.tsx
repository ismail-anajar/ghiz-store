import {
  AdminPageHeaderSkeleton,
  AdminTableSkeleton,
  AdminToolbarSkeleton,
} from "@/components/skeletons/admin";

export default function Loading() {
  return (
    <div className="space-y-6" role="status" aria-busy="true">
      <span className="sr-only">Loading orders…</span>
      <AdminPageHeaderSkeleton />
      <AdminToolbarSkeleton chips={6} />
      <div className="overflow-hidden rounded-xl border border-foreground bg-card">
        <AdminTableSkeleton columns={6} firstCell="text" />
      </div>
    </div>
  );
}
