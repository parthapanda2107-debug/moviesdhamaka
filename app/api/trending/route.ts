import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { Movie } from "@/models/Movie";
import { Series } from "@/models/Series";

export async function GET() {
  await connectToDatabase();
  const projection = { title: 1, year: 1, rating: 1, posterUrl: 1, backdropUrl: 1, popularity: 1 };
  const [movies, series] = await Promise.all([
    Movie.find({}, projection).sort({ popularity: -1 }).limit(20).lean(),
    Series.find({}, projection).sort({ popularity: -1 }).limit(20).lean(),
  ]);
  return NextResponse.json({ movies, series });
}
