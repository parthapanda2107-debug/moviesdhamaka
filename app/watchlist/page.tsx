import { redirect } from "next/navigation";
import { getCurrentUserId } from "@/lib/session";
import { connectToDatabase } from "@/lib/mongodb";
import { Watchlist } from "@/models/Interactions";
import { Movie } from "@/models/Movie";
import { Series } from "@/models/Series";
import MovieCard from "@/components/MovieCard";
import EmptyState from "@/components/EmptyState";
import PageTransition from "@/components/PageTransition";

export const metadata = { title: "Watchlist" };

export default async function WatchlistPage() {
  const userId = await getCurrentUserId();
  if (!userId) redirect("/login?next=/watchlist");

  await connectToDatabase();
  const entries = await Watchlist.find({ userId }).sort({ createdAt: -1 }).lean();

  const items = await Promise.all(
    entries.map(async (e) => {
      const Model = e.contentType === "series" ? Series : Movie;
      const doc = await Model.findById(e.contentId, { title: 1, year: 1, rating: 1, posterUrl: 1 }).lean();
      return doc ? { ...doc, _id: String(doc._id), contentType: e.contentType } : null;
    })
  );
  const valid = items.filter(Boolean) as any[];

  return (
    <PageTransition>
      <div className="mx-auto max-w-7xl px-6 pb-24 pt-32 md:px-10">
        <h1 className="font-display text-4xl">Your Watchlist</h1>
        <p className="mt-2 text-sm text-bone/50">{valid.length} saved</p>

        {valid.length === 0 ? (
          <div className="mt-10">
            <EmptyState title="Your watchlist is empty" description="Save titles from any details page to find them here." />
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-6">
            {valid.map((item) => (
              <MovieCard key={item._id} type={item.contentType} item={item} />
            ))}
          </div>
        )}
      </div>
    </PageTransition>
  );
}
