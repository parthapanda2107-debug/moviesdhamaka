"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";

const SORTS = [
  ["popular", "Popular"],
  ["top-rated", "Top Rated"],
  ["newest", "Newest"],
  ["oldest", "Oldest"],
  ["az", "A–Z"],
] as const;

const GENRES = ["Action", "Thriller", "Sci-Fi", "Drama", "Horror", "Comedy", "Romance", "Animation"];

export default function FilterBar() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  function setParam(key: string, value: string | null) {
    const next = new URLSearchParams(params.toString());
    if (value) next.set(key, value);
    else next.delete(key);
    next.delete("page");
    router.push(`${pathname}?${next.toString()}`);
  }

  return (
    <div className="flex flex-wrap items-center gap-3 border-b border-ink-700 pb-6">
      <select
        aria-label="Genre"
        value={params.get("genre") ?? ""}
        onChange={(e) => setParam("genre", e.target.value || null)}
        className="focus-ring rounded-full border border-ink-600 bg-ink-900 px-3 py-1.5 text-sm"
      >
        <option value="">All genres</option>
        {GENRES.map((g) => (
          <option key={g} value={g}>{g}</option>
        ))}
      </select>

      <select
        aria-label="Provider"
        value={params.get("provider") ?? ""}
        onChange={(e) => setParam("provider", e.target.value || null)}
        className="focus-ring rounded-full border border-ink-600 bg-ink-900 px-3 py-1.5 text-sm"
      >
        <option value="">Any provider</option>
        <option value="netflix">Netflix India</option>
      </select>

      <input
        aria-label="Minimum rating"
        type="number"
        min={0}
        max={10}
        placeholder="Min rating"
        value={params.get("rating") ?? ""}
        onChange={(e) => setParam("rating", e.target.value || null)}
        className="focus-ring w-28 rounded-full border border-ink-600 bg-ink-900 px-3 py-1.5 text-sm"
      />

      <div className="ml-auto flex gap-1">
        {SORTS.map(([value, label]) => (
          <button
            key={value}
            onClick={() => setParam("sort", value)}
            className={`focus-ring rounded-full px-3 py-1.5 text-sm transition ${
              (params.get("sort") ?? "popular") === value
                ? "bg-marigold-500 text-ink-950"
                : "border border-ink-600 hover:border-marigold-500"
            }`}
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}
