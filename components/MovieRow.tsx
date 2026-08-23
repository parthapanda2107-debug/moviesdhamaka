"use client";

import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import MovieCard, { CardItem } from "./MovieCard";
import EmptyState from "./EmptyState";

export default function MovieRow({
  title,
  items,
  type = "movie",
  emphasis = "default",
}: {
  title: string;
  items: CardItem[];
  type?: "movie" | "series";
  emphasis?: "default" | "large";
}) {
  const scrollerRef = useRef<HTMLDivElement>(null);

  function scrollBy(dx: number) {
    scrollerRef.current?.scrollBy({ left: dx, behavior: "smooth" });
  }

  return (
    <section aria-label={title} className="relative py-6">
      <div className="mb-3 flex items-baseline justify-between px-6 md:px-10">
        <h2 className={`font-display ${emphasis === "large" ? "text-2xl md:text-3xl" : "text-xl"}`}>{title}</h2>
        <div className="hidden gap-1 md:flex">
          <button
            aria-label={`Scroll ${title} left`}
            onClick={() => scrollBy(-600)}
            className="focus-ring rounded-full border border-ink-600 p-1.5 hover:border-marigold-500"
          >
            <ChevronLeft size={16} />
          </button>
          <button
            aria-label={`Scroll ${title} right`}
            onClick={() => scrollBy(600)}
            className="focus-ring rounded-full border border-ink-600 p-1.5 hover:border-marigold-500"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      {items.length === 0 ? (
        <div className="px-6 md:px-10">
          <EmptyState title={`No titles in "${title}" yet`} />
        </div>
      ) : (
        <div
          ref={scrollerRef}
          tabIndex={0}
          role="list"
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") scrollBy(300);
            if (e.key === "ArrowLeft") scrollBy(-300);
          }}
          className="no-scrollbar focus-ring flex gap-4 overflow-x-auto scroll-smooth px-6 pb-2 md:px-10"
        >
          {items.map((item) => (
            <div role="listitem" key={item._id}>
              <MovieCard item={item} type={type} />
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
