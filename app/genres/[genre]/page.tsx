import { connectToDatabase } from "@/lib/mongodb";
import { Movie } from "@/models/Movie";
import { Series } from "@/models/Series";
import MovieRow from "@/components/MovieRow";
import PageTransition from "@/components/PageTransition";

export async function generateMetadata({ params }: { params: { genre: string } }) {
  return { title: `${capitalize(params.genre)} Movies & Series` };
}

function capitalize(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export default async function GenrePage({ params }: { params: { genre: string } }) {
  await connectToDatabase();
  const genreRegex = new RegExp(`^${params.genre}$`, "i");

  const [movies, series] = await Promise.all([
    Movie.find({ genres: genreRegex }).sort({ popularity: -1 }).limit(24).lean(),
    Series.find({ genres: genreRegex }).sort({ popularity: -1 }).limit(24).lean(),
  ]);

  const toCard = (items: any[]) =>
    items.map((i) => ({ _id: String(i._id), title: i.title, year: i.year, rating: i.rating, posterUrl: i.posterUrl }));

  return (
    <PageTransition>
      <div className="px-6 pb-16 pt-32 md:px-10">
        <h1 className="font-display text-4xl">{capitalize(params.genre)}</h1>
        <p className="mt-2 text-sm text-bone/50">{movies.length + series.length} titles found</p>
      </div>
      <MovieRow title="Movies" items={toCard(movies)} />
      <MovieRow title="Series" items={toCard(series)} type="series" />
    </PageTransition>
  );
}
