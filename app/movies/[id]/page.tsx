import Image from "next/image";
import { notFound } from "next/navigation";
import { connectToDatabase } from "@/lib/mongodb";
import { Movie } from "@/models/Movie";
import { rankBySimilarity } from "@/lib/similarity";
import NetflixButton from "@/components/NetflixButton";
import WatchlistButton from "@/components/WatchlistButton";
import FavoriteButton from "@/components/FavoriteButton";
import Rating from "@/components/Rating";
import MovieRow from "@/components/MovieRow";
import PageTransition from "@/components/PageTransition";
import TrailerButton from "@/components/TrailerButton";
import { BRAND } from "@/lib/brand";

export async function generateMetadata({ params }: { params: { id: string } }) {
  await connectToDatabase();
  const movie = await Movie.findById(params.id).lean().catch(() => null);
  if (!movie) return { title: "Movie not found" };
  return {
    title: (movie as any).title,
    description: (movie as any).overview?.slice(0, 160),
    openGraph: {
      title: `${(movie as any).title} · ${BRAND.name}`,
      images: (movie as any).backdropUrl ? [(movie as any).backdropUrl] : undefined,
    },
  };
}

export default async function MovieDetailsPage({ params }: { params: { id: string } }) {
  await connectToDatabase();
  const movie = await Movie.findById(params.id).lean().catch(() => null);
  if (!movie) notFound();

  const candidates = await Movie.find({ _id: { $ne: movie._id }, genres: { $in: movie.genres } })
    .limit(60)
    .lean();
  const similar = rankBySimilarity(movie as any, candidates as any, 12).map((m: any) => ({
    _id: String(m._id),
    title: m.title,
    year: m.year,
    rating: m.rating,
    posterUrl: m.posterUrl,
  }));

  const m = movie as any;

  return (
    <PageTransition>
      <div className="relative">
        <div className="relative h-[60vh] min-h-[420px] w-full overflow-hidden">
          {m.backdropUrl && <Image src={m.backdropUrl} alt="" fill priority className="object-cover object-top" />}
          <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/60 to-ink-950/10" />
        </div>

        <div className="relative z-10 mx-auto -mt-40 flex max-w-6xl flex-col gap-8 px-6 md:flex-row md:px-10">
          <div className="relative mx-auto aspect-[2/3] w-48 shrink-0 overflow-hidden rounded-2xl border border-ink-600 shadow-2xl md:mx-0 md:w-64">
            {m.posterUrl && <Image src={m.posterUrl} alt={m.title} fill className="object-cover" />}
          </div>

          <div className="flex-1 pb-16">
            <h1 className="font-display text-3xl font-semibold md:text-5xl">{m.title}</h1>
            {m.originalTitle && m.originalTitle !== m.title && (
              <p className="mt-1 text-sm text-bone/50">{m.originalTitle}</p>
            )}

            <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs text-bone/60">
              <span>{m.year}</span>
              <span className="h-1 w-1 rounded-full bg-bone/30" />
              <Rating value={m.rating} />
              <span className="h-1 w-1 rounded-full bg-bone/30" />
              {m.runtime && <span>{m.runtime} min</span>}
              <span className="h-1 w-1 rounded-full bg-bone/30" />
              <span>{m.genres?.join(" · ")}</span>
            </div>

            <p className="mt-6 max-w-2xl text-sm leading-relaxed text-bone/80 md:text-base">{m.overview}</p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <TrailerButton trailerUrl={m.trailerUrl} />
              <WatchlistButton contentId={String(m._id)} contentType="movie" />
              <FavoriteButton contentId={String(m._id)} contentType="movie" />
              <NetflixButton netflixAvailable={m.netflixAvailable} netflixUrl={m.netflixUrl} />
            </div>

            <div className="mt-10 grid gap-6 sm:grid-cols-2">
              <div>
                <p className="font-mono text-xs uppercase tracking-widest text-bone/40">Director</p>
                <p className="mt-1 text-sm">{m.directors?.join(", ") || "—"}</p>
              </div>
              <div>
                <p className="font-mono text-xs uppercase tracking-widest text-bone/40">Languages</p>
                <p className="mt-1 text-sm">{m.languages?.join(", ") || "—"}</p>
              </div>
            </div>

            {m.cast?.length > 0 && (
              <div className="mt-8">
                <p className="mb-3 font-mono text-xs uppercase tracking-widest text-bone/40">Cast</p>
                <div className="flex flex-wrap gap-4">
                  {m.cast.slice(0, 8).map((c: any) => (
                    <div key={c.name} className="w-16 text-center">
                      <div className="relative mx-auto h-16 w-16 overflow-hidden rounded-full bg-ink-800">
                        {c.profileUrl && <Image src={c.profileUrl} alt={c.name} fill className="object-cover" />}
                      </div>
                      <p className="mt-1.5 line-clamp-1 text-[11px] text-bone/70">{c.name}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <MovieRow title="Similar Movies" items={similar} />
    </PageTransition>
  );
}
