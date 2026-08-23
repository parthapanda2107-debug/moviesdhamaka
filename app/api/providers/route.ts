import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { Movie } from "@/models/Movie";
import { Series } from "@/models/Series";

export async function GET() {
  await connectToDatabase();
  const [netflixMovies, netflixSeries] = await Promise.all([
    Movie.countDocuments({ netflixAvailable: true }),
    Series.countDocuments({ netflixAvailable: true }),
  ]);
  return NextResponse.json({
    providers: [{ name: "Netflix", region: "IN", movieCount: netflixMovies, seriesCount: netflixSeries }],
  });
}
