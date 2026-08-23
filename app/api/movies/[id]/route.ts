import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { Movie } from "@/models/Movie";
import { rankBySimilarity } from "@/lib/similarity";

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  await connectToDatabase();
  const movie = await Movie.findById(params.id).lean();
  if (!movie) return NextResponse.json({ error: "Not found" }, { status: 404 });

  // Similar titles: candidate pool from shared genres, ranked by content similarity.
  const candidates = await Movie.find({
    _id: { $ne: movie._id },
    genres: { $in: movie.genres },
  })
    .limit(60)
    .lean();

  const similar = rankBySimilarity(movie as any, candidates as any, 12).map((m: any) => ({
    _id: m._id,
    title: m.title,
    year: m.year,
    rating: m.rating,
    posterUrl: m.posterUrl,
  }));

  return NextResponse.json({ movie, similar });
}
