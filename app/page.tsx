import { connectToDatabase } from "@/lib/mongodb";
import { Movie } from "@/models/Movie";
import { Series } from "@/models/Series";
import Hero, { FeaturedTitle } from "@/components/Hero";
import MovieRow from "@/components/MovieRow";
import GenreExplorer from "@/components/GenreExplorer";
import EmptyState from "@/components/EmptyState";

export const revalidate = 300;

async function getHomeData() {
  await connectToDatabase();

  const [featuredMovies, trending, popularMovies, popularSeries, netflixIndia, topRated, newReleases, indianCinema] =
    await Promise.all([
      Movie.find({ backdropUrl: { $exists: true } }).sort({ popularity: -1 }).limit(5).lean(),
      Movie.find().sort({ popularity: -1 }).limit(16).lean(),
      Movie.find().sort({ popularity: -1 }).limit(16).lean(),
      Series.find().sort({ popularity: -1 }).limit(16).lean(),
      Movie.find({ netflixAvailable: true }).sort({ popularity: -1 }).limit(16).lean(),
      Movie.find({ voteCount: { $gte: 50 } }).sort({ rating: -1 }).limit(16).lean(),
      Movie.find().sort({ year: -1 }).limit(16).lean(),
      Movie.find({ countries: "India" }).sort({ popularity: -1 }).limit(16).lean(),
    ]);

  return { featuredMovies, trending, popularMovies, popularSeries, netflixIndia, topRated, newReleases, indianCinema };
}

function toCard(items: any[]) {
  return items.map((i) => ({
    _id: String(i._id),
    title: i.title,
    year: i.year,
    rating: i.rating,
    posterUrl: i.posterUrl,
    netflixAvailable: i.netflixAvailable,
  }));
}

export default async function HomePage() {
  let data;
  try {
    data = await getHomeData();
  } catch {
    // Never let a DB/API hiccup crash the homepage.
    data = null;
  }

  if (!data || data.featuredMovies.length === 0) {
    return (
      <div className="px-6 pt-32 md:px-10">
        <EmptyState
          title="MovieDhamaka is warming up"
          description="Run the admin sync (Movies & Series) to populate the catalog, then refresh this page."
        />
      </div>
    );
  }

  const featured: FeaturedTitle[] = data.featuredMovies.map((m: any) => ({
    _id: String(m._id),
    title: m.title,
    year: m.year,
    rating: m.rating,
    genres: m.genres,
    runtime: m.runtime,
    overview: m.overview,
    backdropUrl: m.backdropUrl,
    trailerUrl: m.trailerUrl,
    netflixAvailable: m.netflixAvailable,
    netflixUrl: m.netflixUrl,
    type: "movie",
  }));

  return (
    <div>
      <Hero titles={featured} />

      <div className="mx-auto max-w-[1600px]">
        <MovieRow title="Trending This Week" items={toCard(data.trending)} emphasis="large" />
        <MovieRow title="Popular Movies" items={toCard(data.popularMovies)} />
        <MovieRow title="Popular Series" items={toCard(data.popularSeries)} type="series" />

        <GenreExplorer />

        <MovieRow title="Netflix India Collection" items={toCard(data.netflixIndia)} />
        <MovieRow title="Top Rated" items={toCard(data.topRated)} />
        <MovieRow title="New Releases" items={toCard(data.newReleases)} />
        <MovieRow title="Indian Cinema" items={toCard(data.indianCinema)} />
      </div>
    </div>
  );
}
