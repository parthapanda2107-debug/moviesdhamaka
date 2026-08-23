import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { Movie } from "@/models/Movie";
import { Series } from "@/models/Series";
import { User } from "@/models/User";
import { Watchlist, Favorite } from "@/models/Interactions";
import { SyncLog } from "@/models/SyncLog";
import PageTransition from "@/components/PageTransition";
import AdminSyncPanel from "@/components/AdminSyncPanel";

export const metadata = { title: "Admin" };

const ADMIN_EMAILS = (process.env.ADMIN_EMAILS ?? "").split(",").map((e) => e.trim().toLowerCase());

export default async function AdminPage() {
  const session = await getServerSession(authOptions);
  const email = session?.user?.email?.toLowerCase();
  if (!email || !ADMIN_EMAILS.includes(email)) redirect("/");

  await connectToDatabase();
  const [
    totalMovies,
    totalSeries,
    netflixMovies,
    netflixSeries,
    users,
    watchlists,
    favorites,
    lastSync,
  ] = await Promise.all([
    Movie.countDocuments(),
    Series.countDocuments(),
    Movie.countDocuments({ netflixAvailable: true }),
    Series.countDocuments({ netflixAvailable: true }),
    User.countDocuments(),
    Watchlist.countDocuments(),
    Favorite.countDocuments(),
    SyncLog.findOne().sort({ startedAt: -1 }).lean(),
  ]);

  const stats = [
    ["Total Movies", totalMovies],
    ["Total Series", totalSeries],
    ["Netflix Movies", netflixMovies],
    ["Netflix Series", netflixSeries],
    ["Users", users],
    ["Watchlists", watchlists],
    ["Favorites", favorites],
    ["Sync Errors (last run)", (lastSync as any)?.errors?.length ?? 0],
  ] as const;

  return (
    <PageTransition>
      <div className="mx-auto max-w-6xl px-6 pb-24 pt-32 md:px-10">
        <h1 className="font-display text-4xl">Admin Dashboard</h1>
        <p className="mt-2 text-sm text-bone/50">
          Last sync: {(lastSync as any)?.startedAt ? new Date((lastSync as any).startedAt).toLocaleString() : "never"}
        </p>

        <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4">
          {stats.map(([label, value]) => (
            <div key={label} className="rounded-2xl border border-ink-700 p-5">
              <p className="font-mono text-2xl text-marigold-500">{value}</p>
              <p className="mt-1 text-xs text-bone/50">{label}</p>
            </div>
          ))}
        </div>

        <div className="mt-10">
          <AdminSyncPanel />
        </div>
      </div>
    </PageTransition>
  );
}
