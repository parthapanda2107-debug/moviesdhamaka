import { connectToDatabase } from "@/lib/mongodb";
import { Movie } from "@/models/Movie";
import { Series } from "@/models/Series";
import MovieRow from "@/components/MovieRow";
import GenreExplorer from "@/components/GenreExplorer";
import PageTransition from "@/components/PageTransition";

export const metadata = { title: "Discover" };
export const revalidate = 300;

export default async function TrendingPage() {
  await connectToDatabase();
  const [trendingMovies, trendingSeries, topRatedMovies, netflixIndia] = await Promise.all([
    Movie.find().sort({ popularity: -1 }).limit(20).lean(),
    Series.find().sort({ popularity: -1 }).limit(20).lean(),
    Movie.find({ voteCount: { $gte: 50 } }).sort({ rating: -1 }).limit(20).lean(),
    Movie.find({ netflixAvailable: true }).sort({ popularity: -1 }).limit(20).lean(),
  ]);

  const toCard = (items: any[]) =>
    items.map((i) => ({ _id: String(i._id), title: i.title, year: i.year, rating: i.rating, posterUrl: i.posterUrl }));

  return (
    <PageTransition>
      <div className="px-6 pb-4 pt-32 md:px-10">
        <h1 className="font-display text-4xl">Discover</h1>
        <p className="mt-2 max-w-xl text-sm text-bone/50">
          What's trending across MovieDhamaka right now, refreshed after every catalog sync.
        </p>
      </div>
      <MovieRow title="Trending Movies" items={toCard(trendingMovies)} emphasis="large" />
      <MovieRow title="Trending Series" items={toCard(trendingSeries)} type="series" />
      <GenreExplorer />
      <MovieRow title="Top Rated" items={toCard(topRatedMovies)} />
      <MovieRow title="Netflix India" items={toCard(netflixIndia)} />
    </PageTransition>
  );
}
