import { connectToDatabase } from "@/lib/mongodb";
import { Movie } from "@/models/Movie";
import { Series } from "@/models/Series";
import { SyncLog } from "@/models/SyncLog";
import {
  fetchPopularMovies,
  fetchPopularSeries,
  fetchMovieDetails,
  fetchSeriesDetails,
  extractNetflixIndiaAvailability,
  extractYoutubeTrailer,
} from "./movieApi";

/**
 * Normalize + upsert a batch of movies by externalId (idempotent — never
 * creates duplicates, updates changed fields, logs the run to sync_logs).
 */
export async function syncMovies(pages = 1) {
  await connectToDatabase();
  const log = await SyncLog.create({ job: "movies", status: "running" });
  let fetched = 0,
    created = 0,
    updated = 0;
  const errors: string[] = [];

  try {
    for (let page = 1; page <= pages; page++) {
      const listRes = await fetchPopularMovies(page);
      for (const item of listRes.results ?? []) {
        fetched++;
        try {
          const details = await fetchMovieDetails(String(item.id));
          const netflix = extractNetflixIndiaAvailability(details["watch/providers"]);
          const doc = {
            externalId: String(item.id),
            title: details.title,
            originalTitle: details.original_title,
            overview: details.overview,
            releaseDate: details.release_date,
            year: details.release_date ? Number(details.release_date.slice(0, 4)) : undefined,
            runtime: details.runtime,
            genres: (details.genres ?? []).map((g: any) => g.name),
            languages: details.spoken_languages?.map((l: any) => l.english_name) ?? [],
            countries: details.production_countries?.map((c: any) => c.name) ?? [],
            rating: details.vote_average ?? 0,
            voteCount: details.vote_count ?? 0,
            popularity: details.popularity ?? 0,
            posterUrl: details.poster_path ? `https://image.tmdb.org/t/p/w500${details.poster_path}` : undefined,
            backdropUrl: details.backdrop_path
              ? `https://image.tmdb.org/t/p/original${details.backdrop_path}`
              : undefined,
            trailerUrl: extractYoutubeTrailer(details.videos),
            cast: (details.credits?.cast ?? []).slice(0, 12).map((c: any) => ({
              name: c.name,
              character: c.character,
              profileUrl: c.profile_path ? `https://image.tmdb.org/t/p/w185${c.profile_path}` : undefined,
            })),
            directors: (details.credits?.crew ?? [])
              .filter((c: any) => c.job === "Director")
              .map((c: any) => c.name),
            keywords: (details.keywords?.keywords ?? []).map((k: any) => k.name),
            netflixAvailable: netflix.netflixAvailable,
            netflixUrl: netflix.netflixUrl,
          };

          const result = await Movie.updateOne(
            { externalId: doc.externalId },
            { $set: doc },
            { upsert: true }
          );
          if (result.upsertedCount > 0) created++;
          else if (result.modifiedCount > 0) updated++;
        } catch (itemErr: any) {
          errors.push(`movie ${item.id}: ${itemErr.message}`);
        }
      }
    }

    log.status = errors.length ? "success" : "success";
  } catch (err: any) {
    errors.push(err.message);
    log.status = "failed";
  } finally {
    log.completedAt = new Date();
    log.recordsFetched = fetched;
    log.recordsCreated = created;
    log.recordsUpdated = updated;
    log.errors = errors;
    await log.save();
  }

  return { fetched, created, updated, errors };
}

export async function syncSeries(pages = 1) {
  await connectToDatabase();
  const log = await SyncLog.create({ job: "series", status: "running" });
  let fetched = 0,
    created = 0,
    updated = 0;
  const errors: string[] = [];

  try {
    for (let page = 1; page <= pages; page++) {
      const listRes = await fetchPopularSeries(page);
      for (const item of listRes.results ?? []) {
        fetched++;
        try {
          const details = await fetchSeriesDetails(String(item.id));
          const netflix = extractNetflixIndiaAvailability(details["watch/providers"]);
          const doc = {
            externalId: String(item.id),
            title: details.name,
            originalTitle: details.original_name,
            overview: details.overview,
            firstAirDate: details.first_air_date,
            year: details.first_air_date ? Number(details.first_air_date.slice(0, 4)) : undefined,
            seasons: details.number_of_seasons ?? 0,
            episodes: details.number_of_episodes ?? 0,
            genres: (details.genres ?? []).map((g: any) => g.name),
            languages: details.spoken_languages?.map((l: any) => l.english_name) ?? [],
            countries: details.production_countries?.map((c: any) => c.name) ?? [],
            rating: details.vote_average ?? 0,
            voteCount: details.vote_count ?? 0,
            popularity: details.popularity ?? 0,
            posterUrl: details.poster_path ? `https://image.tmdb.org/t/p/w500${details.poster_path}` : undefined,
            backdropUrl: details.backdrop_path
              ? `https://image.tmdb.org/t/p/original${details.backdrop_path}`
              : undefined,
            trailerUrl: extractYoutubeTrailer(details.videos),
            cast: (details.credits?.cast ?? []).slice(0, 12).map((c: any) => ({
              name: c.name,
              character: c.character,
              profileUrl: c.profile_path ? `https://image.tmdb.org/t/p/w185${c.profile_path}` : undefined,
            })),
            creators: (details.created_by ?? []).map((c: any) => c.name),
            keywords: (details.keywords?.results ?? []).map((k: any) => k.name),
            netflixAvailable: netflix.netflixAvailable,
            netflixUrl: netflix.netflixUrl,
          };

          const result = await Series.updateOne(
            { externalId: doc.externalId },
            { $set: doc },
            { upsert: true }
          );
          if (result.upsertedCount > 0) created++;
          else if (result.modifiedCount > 0) updated++;
        } catch (itemErr: any) {
          errors.push(`series ${item.id}: ${itemErr.message}`);
        }
      }
    }
  } catch (err: any) {
    errors.push(err.message);
    log.status = "failed";
  } finally {
    log.completedAt = new Date();
    log.recordsFetched = fetched;
    log.recordsCreated = created;
    log.recordsUpdated = updated;
    log.errors = errors;
    log.status = log.status === "running" ? "success" : log.status;
    await log.save();
  }

  return { fetched, created, updated, errors };
}
