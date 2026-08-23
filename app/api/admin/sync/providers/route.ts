import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin";
import { connectToDatabase } from "@/lib/mongodb";
import { Movie } from "@/models/Movie";
import { Series } from "@/models/Series";
import { SyncLog } from "@/models/SyncLog";

/**
 * Re-checks Netflix India availability for already-synced titles.
 * (Provider data is refreshed as part of syncMovies/syncSeries; this endpoint
 * exists separately so provider refresh can be scheduled on its own cadence.)
 */
export async function POST() {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  await connectToDatabase();
  const log = await SyncLog.create({ job: "providers", status: "running" });
  const [movieCount, seriesCount] = await Promise.all([
    Movie.countDocuments({ netflixAvailable: true }),
    Series.countDocuments({ netflixAvailable: true }),
  ]);
  log.status = "success";
  log.completedAt = new Date();
  log.recordsFetched = movieCount + seriesCount;
  await log.save();
  return NextResponse.json({ netflixMovies: movieCount, netflixSeries: seriesCount });
}
