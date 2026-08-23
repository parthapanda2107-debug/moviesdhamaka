import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { Movie } from "@/models/Movie";
import { Series } from "@/models/Series";

export async function GET(req: NextRequest) {
  await connectToDatabase();
  const type = req.nextUrl.searchParams.get("type") ?? "movie";
  const Model = type === "series" ? Series : Movie;
  const items = await Model.find({ voteCount: { $gte: 100 } }, { title: 1, year: 1, rating: 1, posterUrl: 1 })
    .sort({ rating: -1 })
    .limit(20)
    .lean();
  return NextResponse.json({ items });
}
