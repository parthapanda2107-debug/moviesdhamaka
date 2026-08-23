export function CardSkeleton() {
  return (
    <div className="w-[168px] shrink-0 animate-pulse space-y-2">
      <div className="aspect-[2/3] rounded-xl bg-ink-700" />
      <div className="h-3 w-3/4 rounded bg-ink-700" />
      <div className="h-3 w-1/3 rounded bg-ink-700" />
    </div>
  );
}

export function RowSkeleton() {
  return (
    <div className="flex gap-4 overflow-hidden px-6 md:px-10">
      {Array.from({ length: 7 }).map((_, i) => (
        <CardSkeleton key={i} />
      ))}
    </div>
  );
}
