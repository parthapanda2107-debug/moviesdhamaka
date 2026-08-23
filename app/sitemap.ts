import { MetadataRoute } from "next";
import { connectToDatabase } from "@/lib/mongodb";
import { Movie } from "@/models/Movie";
import { Series } from "@/models/Series";
import { BRAND } from "@/lib/brand";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connectToDatabase();
  const [movies, series] = await Promise.all([
    Movie.find({}, { _id: 1, updatedAt: 1 }).limit(5000).lean(),
    Series.find({}, { _id: 1, updatedAt: 1 }).limit(5000).lean(),
  ]);

  const staticRoutes = ["", "/movies", "/series", "/trending", "/search"].map((path) => ({
    url: `${BRAND.url}${path}`,
    lastModified: new Date(),
  }));

  const movieRoutes = movies.map((m: any) => ({
    url: `${BRAND.url}/movies/${m._id}`,
    lastModified: m.updatedAt ?? new Date(),
  }));
  const seriesRoutes = series.map((s: any) => ({
    url: `${BRAND.url}/series/${s._id}`,
    lastModified: s.updatedAt ?? new Date(),
  }));

  return [...staticRoutes, ...movieRoutes, ...seriesRoutes];
}
