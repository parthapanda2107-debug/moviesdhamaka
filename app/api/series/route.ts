import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { Series } from "@/models/Series";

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
  const rating = sp.get("rating");
  const provider = sp.get("provider");
  const sort = sp.get("sort") ?? "popular";
  const page = Math.max(1, Number(sp.get("page") ?? 1));
  const limit = Math.min(48, Number(sp.get("limit") ?? 24));

  const query: Record<string, any> = {};
  if (genre) query.genres = genre;
  if (year) query.year = Number(year);
  if (rating) query.rating = { $gte: Number(rating) };
  if (provider === "netflix") query.netflixAvailable = true;

  const [items, total] = await Promise.all([
    Series.find(query, {
      title: 1,
      year: 1,
      rating: 1,
      posterUrl: 1,
      genres: 1,
      seasons: 1,
      netflixAvailable: 1,
    })
      .sort(SORTS[sort] ?? SORTS.popular)
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Series.countDocuments(query),
  ]);

  return NextResponse.json({ items, page, limit, total, totalPages: Math.ceil(total / limit) });
}
