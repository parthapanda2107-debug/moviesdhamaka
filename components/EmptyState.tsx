import { Clapperboard } from "lucide-react";

export default function EmptyState({
  title = "Nothing here yet",
  description = "Try a different filter or check back after the next sync.",
}: {
  title?: string;
  description?: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-ink-600 px-8 py-20 text-center">
      <Clapperboard className="text-marigold-500" size={28} strokeWidth={1.5} />
      <p className="font-display text-xl">{title}</p>
      <p className="max-w-sm text-sm text-bone/60">{description}</p>
    </div>
  );
}
