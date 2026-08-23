import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { Series } from "@/models/Series";
import { rankBySimilarity } from "@/lib/similarity";

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  await connectToDatabase();
  const series = await Series.findById(params.id).lean();
  if (!series) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const candidates = await Series.find({
    _id: { $ne: series._id },
    genres: { $in: series.genres },
  })
    .limit(60)
    .lean();

  const similar = rankBySimilarity(series as any, candidates as any, 12).map((s: any) => ({
    _id: s._id,
    title: s.title,
    year: s.year,
    rating: s.rating,
    posterUrl: s.posterUrl,
  }));

  return NextResponse.json({ series, similar });
}
