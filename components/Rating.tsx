import { Star } from "lucide-react";

export default function Rating({ value, size = 14 }: { value: number; size?: number }) {
  return (
    <span className="inline-flex items-center gap-1 font-mono text-xs text-marigold-400">
      <Star size={size} fill="currentColor" strokeWidth={0} />
      {value ? value.toFixed(1) : "—"}
    </span>
  );
}
