"use client";

import { useState } from "react";
import { PlayCircle } from "lucide-react";
import TrailerModal from "./TrailerModal";

export default function TrailerButton({ trailerUrl }: { trailerUrl?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        onClick={() => setOpen(true)}
        disabled={!trailerUrl}
        className="focus-ring inline-flex items-center gap-2 rounded-full bg-marigold-500 px-5 py-2.5 text-sm font-semibold text-ink-950 transition hover:bg-marigold-400 disabled:opacity-40"
      >
        <PlayCircle size={17} /> Watch Trailer
      </button>
      <TrailerModal trailerUrl={trailerUrl} open={open} onClose={() => setOpen(false)} />
    </>
  );
}
