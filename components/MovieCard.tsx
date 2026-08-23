"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { PlayCircle, Info, Plus } from "lucide-react";
import Rating from "./Rating";

export interface CardItem {
  _id: string;
  title: string;
  year?: number;
  rating: number;
  posterUrl?: string;
  netflixAvailable?: boolean;
}

/**
 * MovieDhamaka's card: a tall poster with a torn-edge "ticket stub" metadata
 * strip that slides up on hover — distinct from the flat-overlay pattern
 * used elsewhere.
 */
export default function MovieCard({ item, type = "movie" }: { item: CardItem; type?: "movie" | "series" }) {
  const [hovered, setHovered] = useState(false);
  const href = `/${type === "series" ? "series" : "movies"}/${item._id}`;

  return (
    <Link
      href={href}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="focus-ring group relative block w-[168px] shrink-0 overflow-hidden rounded-xl md:w-[188px]"
    >
      <div className="relative aspect-[2/3] overflow-hidden rounded-xl bg-ink-800">
        {item.posterUrl ? (
          <Image
            src={item.posterUrl}
            alt={item.title}
            fill
            sizes="(min-width: 768px) 188px, 168px"
            className={`object-cover transition-transform duration-500 ${hovered ? "scale-[1.06]" : "scale-100"}`}
          />
        ) : (
          <div className="flex h-full items-center justify-center text-xs text-bone/40">No artwork</div>
        )}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/85 to-transparent" />

        <div
          className={`absolute inset-x-2 bottom-2 rounded-lg bg-ink-950/90 p-2.5 backdrop-blur transition-all duration-300 ${
            hovered ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"
          }`}
        >
          <p className="line-clamp-1 text-sm font-semibold">{item.title}</p>
          <div className="mt-1 flex items-center justify-between">
            <span className="font-mono text-[11px] text-bone/50">{item.year ?? "—"}</span>
            <Rating value={item.rating} size={11} />
          </div>
          <div className="mt-2 flex items-center gap-1.5">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-marigold-500 text-ink-950">
              <PlayCircle size={14} />
            </span>
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-ink-600">
              <Plus size={13} />
            </span>
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-ink-600">
              <Info size={13} />
            </span>
          </div>
        </div>
      </div>

      <div className="mt-2 px-0.5 group-hover:opacity-0 transition-opacity">
        <p className="line-clamp-1 text-sm font-medium">{item.title}</p>
        <p className="font-mono text-[11px] text-bone/50">{item.year ?? "—"}</p>
      </div>
    </Link>
  );
}
