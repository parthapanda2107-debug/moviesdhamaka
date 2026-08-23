import { RowSkeleton } from "@/components/LoadingSkeleton";

export default function Loading() {
  return (
    <div className="pt-32">
      <div className="h-[40vh] w-full animate-pulse bg-ink-800" />
      <div className="space-y-10 py-10">
        <RowSkeleton />
        <RowSkeleton />
        <RowSkeleton />
      </div>
    </div>
  );
}
