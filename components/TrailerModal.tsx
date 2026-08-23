"use client";

import { useEffect } from "react";
import { X } from "lucide-react";

function getYoutubeEmbed(url?: string) {
  if (!url) return null;
  const match = url.match(/(?:v=|youtu\.be\/)([\w-]{11})/);
  return match ? `https://www.youtube.com/embed/${match[1]}` : null;
}

export default function TrailerModal({
  trailerUrl,
  open,
  onClose,
}: {
  trailerUrl?: string;
  open: boolean;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;
  const embed = getYoutubeEmbed(trailerUrl);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Trailer"
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm motion-safe:animate-[fadeIn_.2s_ease]"
      onClick={onClose}
    >
      <button
        onClick={onClose}
        aria-label="Close trailer"
        className="focus-ring absolute right-5 top-5 rounded-full border border-white/20 p-2 text-white hover:bg-white/10"
      >
        <X size={20} />
      </button>
      <div
        className="aspect-video w-full max-w-4xl overflow-hidden rounded-2xl border border-ink-600 bg-black shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {embed ? (
          <iframe
            className="h-full w-full"
            src={`${embed}?autoplay=1`}
            title="Trailer"
            allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-sm text-bone/50">
            Trailer unavailable
          </div>
        )}
      </div>
    </div>
  );
}
