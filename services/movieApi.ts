/**
 * Thin adapter around a legitimate movie metadata provider (e.g. TMDB).
 * Server-side only — the API key never reaches the client.
 * Swap the base URL / mapping here if you change providers.
 */
const API_BASE = "https://api.themoviedb.org/3";
const API_KEY = process.env.MOVIE_API_KEY;

async function tmdbFetch(path: string, params: Record<string, string> = {}) {
  if (!API_KEY) throw new Error("MOVIE_API_KEY is not configured");
  const url = new URL(`${API_BASE}${path}`);
  url.searchParams.set("api_key", API_KEY);
  Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));

  const res = await fetch(url.toString(), { next: { revalidate: 60 * 60 } });
  if (!res.ok) throw new Error(`Provider API error ${res.status}: ${path}`);
  return res.json();
}

export async function fetchPopularMovies(page = 1) {
  return tmdbFetch("/movie/popular", { page: String(page) });
}

export async function fetchPopularSeries(page = 1) {
  return tmdbFetch("/tv/popular", { page: String(page) });
}

export async function fetchMovieDetails(externalId: string) {
  return tmdbFetch(`/movie/${externalId}`, {
    append_to_response: "credits,videos,keywords,watch/providers",
  });
}

export async function fetchSeriesDetails(externalId: string) {
  return tmdbFetch(`/tv/${externalId}`, {
    append_to_response: "credits,videos,keywords,watch/providers",
  });
}

/** Restrict Netflix provider data to the India (IN) region per product spec. */
export function extractNetflixIndiaAvailability(watchProvidersResponse: any) {
  const inRegion = watchProvidersResponse?.results?.IN;
  if (!inRegion) return { netflixAvailable: false, netflixUrl: undefined };
  const flatrate: any[] = inRegion.flatrate ?? [];
  const netflix = flatrate.find((p) => /netflix/i.test(p.provider_name));
  return {
    netflixAvailable: Boolean(netflix),
    netflixUrl: netflix ? inRegion.link : undefined, // TMDB's provider link, not a fabricated URL
  };
}

export function extractYoutubeTrailer(videosResponse: any): string | undefined {
  const results: any[] = videosResponse?.results ?? [];
  const trailer = results.find((v) => v.site === "YouTube" && v.type === "Trailer") ?? results[0];
  return trailer ? `https://www.youtube.com/watch?v=${trailer.key}` : undefined;
}
