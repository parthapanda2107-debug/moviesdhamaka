"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Search, Loader2 } from "lucide-react";

interface Results {
  movies: any[];
  series: any[];
  genres: string[];
  people: { name: string; role: string }[];
}

export default function SearchBar({ autoFocus = false }: { autoFocus?: boolean }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Results | null>(null);
  const [loading, setLoading] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    if (!query.trim()) {
      setResults(null);
      return;
    }
    setLoading(true);
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(async () => {
      const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
      setResults(await res.json());
      setLoading(false);
    }, 300);
    return () => clearTimeout(debounceRef.current);
  }, [query]);

  return (
    <div>
      <div className="flex items-center gap-3 rounded-full border border-ink-600 bg-ink-900 px-5 py-3.5 focus-within:border-marigold-500">
        {loading ? <Loader2 size={18} className="animate-spin text-marigold-500" /> : <Search size={18} className="text-bone/50" />}
        <input
          autoFocus={autoFocus}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search movies, series, cast, directors…"
          className="w-full bg-transparent text-sm text-bone placeholder:text-bone/40 focus:outline-none md:text-base"
        />
      </div>

      {results && (
        <div className="mt-6 space-y-8">
          {results.genres.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {results.genres.map((g) => (
                <Link key={g} href={`/genres/${g.toLowerCase()}`} className="focus-ring rounded-full border border-ink-600 px-3 py-1 text-xs hover:border-marigold-500">
                  {g}
                </Link>
              ))}
            </div>
          )}

          {results.movies.length > 0 && (
            <ResultGroup title="Movies" items={results.movies} type="movies" />
          )}
          {results.series.length > 0 && (
            <ResultGroup title="Series" items={results.series} type="series" />
          )}
          {results.people.length > 0 && (
            <div>
              <p className="mb-2 font-mono text-xs uppercase tracking-widest text-bone/40">People</p>
              <div className="flex flex-wrap gap-3">
                {results.people.map((p) => (
                  <span key={p.name} className="rounded-full bg-ink-800 px-3 py-1.5 text-xs">
                    {p.name} <span className="text-bone/40">· {p.role}</span>
                  </span>
                ))}
              </div>
            </div>
          )}

          {!results.movies.length && !results.series.length && !results.people.length && (
            <p className="text-sm text-bone/50">No results for "{query}".</p>
          )}
        </div>
      )}
    </div>
  );
}

function ResultGroup({ title, items, type }: { title: string; items: any[]; type: "movies" | "series" }) {
  return (
    <div>
      <p className="mb-2 font-mono text-xs uppercase tracking-widest text-bone/40">{title}</p>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
        {items.map((item) => (
          <Link key={item._id} href={`/${type}/${item._id}`} className="focus-ring flex items-center gap-3 rounded-xl border border-ink-700 p-2 hover:border-marigold-500">
            <div className="relative h-16 w-11 shrink-0 overflow-hidden rounded-md bg-ink-800">
              {item.posterUrl && <Image src={item.posterUrl} alt={item.title} fill className="object-cover" />}
            </div>
            <div className="min-w-0">
              <p className="line-clamp-1 text-sm font-medium">{item.title}</p>
              <p className="font-mono text-[11px] text-bone/40">{item.year}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
