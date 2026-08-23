import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { Movie } from "@/models/Movie";
import { Series } from "@/models/Series";

export async function GET() {
  await connectToDatabase();
  const [movieGenres, seriesGenres] = await Promise.all([
    Movie.distinct("genres"),
    Series.distinct("genres"),
  ]);
  const genres = Array.from(new Set([...movieGenres, ...seriesGenres])).sort();
  return NextResponse.json({ genres });
}
