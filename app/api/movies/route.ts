import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { Movie } from "@/models/Movie";

const SORTS: Record<string, Record<string, 1 | -1>> = {
  popular: { popularity: -1 },
  "top-rated": { rating: -1 },
  newest: { year: -1 },
  oldest: { year: 1 },
  az: { title: 1 },
};

export async function GET(req: NextRequest) {
  await connectToDatabase();
  const sp = req.nextUrl.searchParams;

  const genre = sp.get("genre");
  const year = sp.get("year");
  const rating = sp.get("rating"); // minimum rating
  const language = sp.get("language");
  const country = sp.get("country");
  const provider = sp.get("provider"); // e.g. "netflix"
  const sort = sp.get("sort") ?? "popular";
  const page = Math.max(1, Number(sp.get("page") ?? 1));
  const limit = Math.min(48, Number(sp.get("limit") ?? 24));

  const query: Record<string, any> = {};
  if (genre) query.genres = genre;
  if (year) query.year = Number(year);
  if (rating) query.rating = { $gte: Number(rating) };
  if (language) query.languages = language;
  if (country) query.countries = country;
  if (provider === "netflix") query.netflixAvailable = true;

  const [items, total] = await Promise.all([
    Movie.find(query, {
      title: 1,
      year: 1,
      rating: 1,
      posterUrl: 1,
      genres: 1,
      netflixAvailable: 1,
    })
      .sort(SORTS[sort] ?? SORTS.popular)
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Movie.countDocuments(query),
  ]);

  return NextResponse.json({
    items,
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit),
  });
}
