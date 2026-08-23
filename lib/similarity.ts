/**
 * Lightweight content-based similarity scoring used by the recommendation
 * engine. No hardcoded title-to-title mappings — scores are computed from
 * shared genres/keywords/cast/directors and normalized rating & popularity.
 */
export interface Scorable {
  genres: string[];
  keywords: string[];
  cast: { name: string }[];
  directors?: string[];
  creators?: string[];
  rating: number;
  popularity: number;
}

function jaccard(a: string[], b: string[]): number {
  if (!a.length || !b.length) return 0;
  const setA = new Set(a.map((s) => s.toLowerCase()));
  const setB = new Set(b.map((s) => s.toLowerCase()));
  const intersection = [...setA].filter((x) => setB.has(x)).length;
  const union = new Set([...setA, ...setB]).size;
  return union === 0 ? 0 : intersection / union;
}

export function similarityScore(seed: Scorable, candidate: Scorable): number {
  const genreScore = jaccard(seed.genres, candidate.genres) * 0.45;
  const keywordScore = jaccard(seed.keywords, candidate.keywords) * 0.25;
  const castScore =
    jaccard(
      seed.cast.map((c) => c.name),
      candidate.cast.map((c) => c.name)
    ) * 0.15;
  const crewScore =
    jaccard(seed.directors ?? seed.creators ?? [], candidate.directors ?? candidate.creators ?? []) *
    0.1;
  const qualityScore = ((candidate.rating / 10) * 0.7 + Math.min(candidate.popularity, 100) / 100 * 0.3) * 0.05;

  return genreScore + keywordScore + castScore + crewScore + qualityScore;
}

export function rankBySimilarity<T extends Scorable>(seed: Scorable, candidates: T[], limit = 12): T[] {
  return [...candidates]
    .map((c) => ({ item: c, score: similarityScore(seed, c) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((r) => r.item);
}
