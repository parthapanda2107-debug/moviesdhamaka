"use client";

import { useState } from "react";
import { Plus, Check } from "lucide-react";

export default function WatchlistButton({
  contentId,
  contentType,
  className = "",
}: {
  contentId: string;
  contentType: "movie" | "series";
  className?: string;
}) {
  const [added, setAdded] = useState(false);
  const [loading, setLoading] = useState(false);

  async function toggle() {
    setLoading(true);
    try {
      const res = await fetch("/api/watchlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contentId, contentType }),
      });
      if (res.status === 401) {
        window.location.href = "/login";
        return;
      }
      setAdded(true);
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      onClick={toggle}
      disabled={loading}
      aria-pressed={added}
      aria-label={added ? "Added to watchlist" : "Add to watchlist"}
      className={`focus-ring inline-flex items-center gap-2 rounded-full border border-ink-600 px-4 py-2 text-sm font-medium transition hover:border-marigold-500 disabled:opacity-50 ${className}`}
    >
      {added ? <Check size={16} /> : <Plus size={16} />}
      {added ? "In watchlist" : "Watchlist"}
    </button>
  );
}
