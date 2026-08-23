"use client";

import Link from "next/link";
import { useState } from "react";

const GENRES = [
  { name: "Action", art: "linear-gradient(135deg,#3a1f0d,#0e0d10)" },
  { name: "Thriller", art: "linear-gradient(135deg,#1c1030,#0e0d10)" },
  { name: "Sci-Fi", art: "linear-gradient(135deg,#0d2430,#0e0d10)" },
  { name: "Drama", art: "linear-gradient(135deg,#2a0d16,#0e0d10)" },
  { name: "Horror", art: "linear-gradient(135deg,#150c0c,#0e0d10)" },
  { name: "Comedy", art: "linear-gradient(135deg,#302506,#0e0d10)" },
  { name: "Romance", art: "linear-gradient(135deg,#33101f,#0e0d10)" },
  { name: "Animation", art: "linear-gradient(135deg,#0d302a,#0e0d10)" },
  { name: "Indian", art: "linear-gradient(135deg,#331a06,#0e0d10)" },
  { name: "Anime", art: "linear-gradient(135deg,#1a0d33,#0e0d10)" },
];

export default function GenreExplorer() {
  const [active, setActive] = useState(GENRES[0]);

  return (
    <section className="px-6 py-16 md:px-10">
      <div className="mb-8 flex items-end justify-between">
        <h2 className="font-display text-3xl md:text-4xl">
          Discover your next <span className="text-marigold-500">obsession</span>
        </h2>
        <span className="hidden font-mono text-xs text-bone/40 md:block">10 genres · updated live</span>
      </div>

      <div
        className="relative overflow-hidden rounded-3xl border border-ink-700 transition-[background] duration-500"
        style={{ background: active.art }}
      >
        <div className="grid grid-cols-2 gap-px sm:grid-cols-3 md:grid-cols-5">
          {GENRES.map((g) => (
            <Link
              key={g.name}
              href={`/genres/${g.name.toLowerCase()}`}
              onMouseEnter={() => setActive(g)}
              className="focus-ring group flex aspect-square items-center justify-center border border-white/5 p-4 transition-colors hover:bg-white/5"
            >
              <span className="font-display text-lg uppercase tracking-wide text-bone/80 transition-colors group-hover:text-marigold-400 md:text-xl">
                {g.name}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
