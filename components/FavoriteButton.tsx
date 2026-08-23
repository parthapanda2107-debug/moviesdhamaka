"use client";

import { useState } from "react";
import { Heart } from "lucide-react";

export default function FavoriteButton({
  contentId,
  contentType,
  className = "",
}: {
  contentId: string;
  contentType: "movie" | "series";
  className?: string;
}) {
  const [favorited, setFavorited] = useState(false);

  async function toggle() {
    const res = await fetch("/api/favorites", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contentId, contentType }),
    });
    if (res.status === 401) {
      window.location.href = "/login";
      return;
    }
    setFavorited(true);
  }

  return (
    <button
      onClick={toggle}
      aria-pressed={favorited}
      aria-label={favorited ? "Remove from favorites" : "Add to favorites"}
      className={`focus-ring inline-flex h-10 w-10 items-center justify-center rounded-full border border-ink-600 transition hover:border-marigold-500 ${className}`}
    >
      <Heart size={16} fill={favorited ? "#FF8A3D" : "none"} stroke={favorited ? "#FF8A3D" : "currentColor"} />
    </button>
  );
}
