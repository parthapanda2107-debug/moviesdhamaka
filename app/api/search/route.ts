import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { Movie } from "@/models/Movie";
import { Series } from "@/models/Series";

/**
 * Debounced on the client. Uses MongoDB text indexes rather than shipping
 * the catalog to the browser. Splits results into movies / series / genres / people.
 */
export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q")?.trim();
  if (!q) return NextResponse.json({ movies: [], series: [], genres: [], people: [] });

  await connectToDatabase();
  const projection = { title: 1, year: 1, rating: 1, posterUrl: 1, genres: 1, cast: 1, directors: 1 };

  const [movies, series] = await Promise.all([
    Movie.find({ $text: { $search: q } }, { score: { $meta: "textScore" }, ...projection })
      .sort({ score: { $meta: "textScore" } })
      .limit(10)
      .lean(),
    Series.find({ $text: { $search: q } }, { score: { $meta: "textScore" }, ...projection })
      .sort({ score: { $meta: "textScore" } })
      .limit(10)
      .lean(),
  ]);

  // Genres: distinct matches across both collections.
  const genreRegex = new RegExp(q, "i");
  const [movieGenres, seriesGenres] = await Promise.all([
    Movie.distinct("genres", { genres: genreRegex }),
    Series.distinct("genres", { genres: genreRegex }),
  ]);
  const genres = Array.from(new Set([...movieGenres, ...seriesGenres])).slice(0, 8);

  // People: derived from cast/director/creator name matches already fetched above,
  // deduped by name (kept lightweight — no separate People collection yet).
  const peopleSet = new Map<string, { name: string; role: string }>();
  for (const m of movies as any[]) {
    for (const c of m.cast ?? []) if (genreRegex.test(c.name)) peopleSet.set(c.name, { name: c.name, role: "Actor" });
    for (const d of m.directors ?? []) if (genreRegex.test(d)) peopleSet.set(d, { name: d, role: "Director" });
  }

  return NextResponse.json({
    movies,
    series,
    genres,
    people: Array.from(peopleSet.values()).slice(0, 8),
  });
}
