import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { Movie } from "@/models/Movie";
import { Series } from "@/models/Series";
import { WatchHistory, Favorite, Watchlist } from "@/models/Interactions";
import { rankBySimilarity } from "@/lib/similarity";
import { getCurrentUserId } from "@/lib/session";

/**
 * Returns several personalized rails. Falls back to popularity-based
 * sections for signed-out users (cold start).
 */
export async function GET(_req: NextRequest) {
  await connectToDatabase();
  const userId = await getCurrentUserId();

  if (!userId) {
    const [topPicks, trendingForYou] = await Promise.all([
      Movie.find({}, { title: 1, year: 1, rating: 1, posterUrl: 1 }).sort({ rating: -1 }).limit(12).lean(),
      Movie.find({}, { title: 1, year: 1, rating: 1, posterUrl: 1 }).sort({ popularity: -1 }).limit(12).lean(),
    ]);
    return NextResponse.json({
      becauseYouWatched: null,
      recommendedForYou: [],
      moreLikeThis: [],
      trendingForYou,
      topPicks,
    });
  }

  const [history, favorites, watchlist] = await Promise.all([
    WatchHistory.find({ userId }).sort({ viewedAt: -1 }).limit(5).lean(),
    Favorite.find({ userId }).lean(),
    Watchlist.find({ userId }).lean(),
  ]);

  const seedRefs = [...history, ...favorites, ...watchlist].slice(0, 8);
  if (!seedRefs.length) {
    const topPicks = await Movie.find({}, { title: 1, year: 1, rating: 1, posterUrl: 1 })
      .sort({ rating: -1 })
      .limit(12)
      .lean();
    return NextResponse.json({ becauseYouWatched: null, recommendedForYou: [], moreLikeThis: [], trendingForYou: [], topPicks });
  }

  const mostRecentSeed = seedRefs[0];
  const seedModel = mostRecentSeed.contentType === "series" ? Series : Movie;
  const seedDoc = await seedModel.findById(mostRecentSeed.contentId).lean();

  let becauseYouWatched: any = null;
  if (seedDoc) {
    const candidates = await seedModel
      .find({ _id: { $ne: seedDoc._id }, genres: { $in: (seedDoc as any).genres } })
      .limit(60)
      .lean();
    becauseYouWatched = {
      seedTitle: (seedDoc as any).title,
      items: rankBySimilarity(seedDoc as any, candidates as any, 12),
    };
  }

  // Aggregate genre affinity across all seeds for a broader "Recommended For You" rail.
  const genreCounts = new Map<string, number>();
  for (const ref of seedRefs) {
    const model = ref.contentType === "series" ? Series : Movie;
    const doc = await model.findById(ref.contentId, { genres: 1 }).lean();
    for (const g of (doc as any)?.genres ?? []) genreCounts.set(g, (genreCounts.get(g) ?? 0) + 1);
  }
  const topGenres = [...genreCounts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([g]) => g);
  const recommendedForYou = topGenres.length
    ? await Movie.find({ genres: { $in: topGenres } }, { title: 1, year: 1, rating: 1, posterUrl: 1 })
        .sort({ rating: -1 })
        .limit(12)
        .lean()
    : [];

  const trendingForYou = await Movie.find(
    { genres: { $in: topGenres.length ? topGenres : undefined } },
    { title: 1, year: 1, rating: 1, posterUrl: 1 }
  )
    .sort({ popularity: -1 })
    .limit(12)
    .lean();

  return NextResponse.json({
    becauseYouWatched,
    recommendedForYou,
    moreLikeThis: becauseYouWatched?.items ?? [],
    trendingForYou,
    topPicks: recommendedForYou,
  });
}
