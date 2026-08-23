"use client";

import { useEffect, useState, useCallback } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "motion/react";
import { PlayCircle, Info, ChevronLeft, ChevronRight } from "lucide-react";
import NetflixButton from "./NetflixButton";
import Rating from "./Rating";
import TrailerModal from "./TrailerModal";
import Link from "next/link";

export interface FeaturedTitle {
  _id: string;
  title: string;
  year?: number;
  rating: number;
  genres: string[];
  runtime?: number;
  overview: string;
  backdropUrl?: string;
  trailerUrl?: string;
  netflixAvailable?: boolean;
  netflixUrl?: string;
  type: "movie" | "series";
}

/**
 * The cinematic hero. Asymmetric composition: full-bleed backdrop on the
 * right two-thirds, the title block pinned to the lower-left independent
 * of the artwork, and a vertical "reel" index rail on the far edge instead
 * of dots — the page's signature motif carried through from the navbar mark.
 */
export default function Hero({ titles }: { titles: FeaturedTitle[] }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [trailerOpen, setTrailerOpen] = useState(false);
  const active = titles[index];

  const next = useCallback(() => setIndex((i) => (i + 1) % titles.length), [titles.length]);
  const prev = useCallback(() => setIndex((i) => (i - 1 + titles.length) % titles.length), [titles.length]);

  useEffect(() => {
    if (paused || titles.length < 2) return;
    const id = setInterval(next, 7000);
    return () => clearInterval(id);
  }, [paused, next, titles.length]);

  if (!active) return null;

  return (
    <section
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="relative flex h-[92vh] min-h-[560px] w-full items-end overflow-hidden bg-ink-950"
    >
      <AnimatePresence mode="sync">
        <motion.div
          key={active._id}
          initial={{ opacity: 0, scale: 1.06 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.1, ease: "easeOut" }}
          className="absolute inset-0"
        >
          {active.backdropUrl && (
            <Image src={active.backdropUrl} alt="" fill priority className="object-cover object-top" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/40 to-ink-950/10" />
          <div className="absolute inset-0 bg-gradient-to-r from-ink-950/95 via-ink-950/20 to-transparent" />
        </motion.div>
      </AnimatePresence>

      <div className="relative z-10 w-full px-6 pb-16 md:px-10 md:pb-24">
        <div className="max-w-2xl">
          <motion.p
            key={`eyebrow-${active._id}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="mb-3 font-mono text-xs uppercase tracking-[0.2em] text-marigold-500"
          >
            Featured {active.type === "series" ? "Series" : "Film"}
          </motion.p>

          <motion.h1
            key={`title-${active._id}`}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="font-display text-4xl font-semibold leading-[1.05] md:text-6xl"
          >
            {active.title}
          </motion.h1>

          <motion.div
            key={`meta-${active._id}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.35 }}
            className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs text-bone/60"
          >
            <span>{active.year}</span>
            <span className="h-1 w-1 rounded-full bg-bone/30" />
            <Rating value={active.rating} />
            <span className="h-1 w-1 rounded-full bg-bone/30" />
            {active.runtime && <span>{active.runtime} min</span>}
            <span className="h-1 w-1 rounded-full bg-bone/30" />
            <span>{active.genres.slice(0, 3).join(" · ")}</span>
          </motion.div>

          <motion.p
            key={`overview-${active._id}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.45 }}
            className="mt-5 line-clamp-3 max-w-xl text-sm text-bone/75 md:text-base"
          >
            {active.overview}
          </motion.p>

          <motion.div
            key={`ctas-${active._id}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.55 }}
            className="mt-7 flex flex-wrap items-center gap-3"
          >
            <button
              onClick={() => setTrailerOpen(true)}
              className="focus-ring inline-flex items-center gap-2 rounded-full bg-marigold-500 px-5 py-3 text-sm font-semibold text-ink-950 transition hover:bg-marigold-400"
            >
              <PlayCircle size={18} /> Watch Trailer
            </button>
            <Link
              href={`/${active.type === "series" ? "series" : "movies"}/${active._id}`}
              className="focus-ring inline-flex items-center gap-2 rounded-full border border-bone/30 px-5 py-3 text-sm font-medium transition hover:border-bone"
            >
              <Info size={18} /> Details
            </Link>
            <NetflixButton netflixAvailable={!!active.netflixAvailable} netflixUrl={active.netflixUrl} />
          </motion.div>
        </div>
      </div>

      {titles.length > 1 && (
        <div className="absolute bottom-0 right-4 top-0 z-10 hidden flex-col items-center justify-center gap-4 md:flex">
          <button aria-label="Previous featured title" onClick={prev} className="focus-ring rounded-full border border-bone/20 p-1.5 hover:border-marigold-500">
            <ChevronLeft size={16} />
          </button>
          <div className="flex flex-col gap-2">
            {titles.map((t, i) => (
              <button
                key={t._id}
                aria-label={`Show ${t.title}`}
                aria-current={i === index}
                onClick={() => setIndex(i)}
                className={`h-6 w-[3px] rounded-full transition-all ${i === index ? "bg-marigold-500" : "bg-bone/25 hover:bg-bone/50"}`}
              />
            ))}
          </div>
          <button aria-label="Next featured title" onClick={next} className="focus-ring rounded-full border border-bone/20 p-1.5 hover:border-marigold-500">
            <ChevronRight size={16} />
          </button>
        </div>
      )}

      <TrailerModal trailerUrl={active.trailerUrl} open={trailerOpen} onClose={() => setTrailerOpen(false)} />
    </section>
  );
}
