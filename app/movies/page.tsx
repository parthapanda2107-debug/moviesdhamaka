import { Suspense } from "react";
import { connectToDatabase } from "@/lib/mongodb";
import { Movie } from "@/models/Movie";
import MovieCard from "@/components/MovieCard";
import FilterBar from "@/components/FilterBar";
import EmptyState from "@/components/EmptyState";
import PageTransition from "@/components/PageTransition";

export const metadata = { title: "Movies" };

const SORTS: Record<string, Record<string, 1 | -1>> = {
  popular: { popularity: -1 },
  "top-rated": { rating: -1 },
  newest: { year: -1 },
  oldest: { year: 1 },
  az: { title: 1 },
};

export default async function MoviesPage({
  searchParams,
}: {
  searchParams: { genre?: string; year?: string; rating?: string; provider?: string; sort?: string; page?: string };
}) {
  await connectToDatabase();
  const page = Math.max(1, Number(searchParams.page ?? 1));
  const limit = 24;

  const query: Record<string, any> = {};
  if (searchParams.genre) query.genres = searchParams.genre;
  if (searchParams.year) query.year = Number(searchParams.year);
  if (searchParams.rating) query.rating = { $gte: Number(searchParams.rating) };
  if (searchParams.provider === "netflix") query.netflixAvailable = true;

  const [items, total] = await Promise.all([
    Movie.find(query).sort(SORTS[searchParams.sort ?? "popular"] ?? SORTS.popular).skip((page - 1) * limit).limit(limit).lean(),
    Movie.countDocuments(query),
  ]);
  const totalPages = Math.ceil(total / limit) || 1;

  return (
    <PageTransition>
      <div className="mx-auto max-w-7xl px-6 pb-24 pt-32 md:px-10">
        <h1 className="font-display text-4xl">Movies</h1>
        <p className="mt-2 text-sm text-bone/50">{total.toLocaleString()} titles</p>

        <div className="mt-6">
          <Suspense>
            <FilterBar />
          </Suspense>
        </div>

        {items.length === 0 ? (
          <div className="mt-10">
            <EmptyState />
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-6">
            {items.map((m: any) => (
              <MovieCard
                key={m._id}
                item={{ _id: String(m._id), title: m.title, year: m.year, rating: m.rating, posterUrl: m.posterUrl }}
              />
            ))}
          </div>
        )}

        {totalPages > 1 && (
          <div className="mt-10 flex justify-center gap-2 font-mono text-xs">
            {Array.from({ length: totalPages }).slice(0, 10).map((_, i) => (
              <a
                key={i}
                href={`?${new URLSearchParams({ ...searchParams, page: String(i + 1) } as any).toString()}`}
                className={`focus-ring rounded-full px-3 py-1.5 ${page === i + 1 ? "bg-marigold-500 text-ink-950" : "border border-ink-600"}`}
              >
                {i + 1}
              </a>
            ))}
          </div>
        )}
      </div>
    </PageTransition>
  );
}
