/**
 * Centralized branding configuration.
 * Change the site name/tagline/accent here and it propagates everywhere
 * (metadata, navbar, footer, emails) without touching component code.
 */
export const BRAND = {
  name: "MovieDhamaka",
  shortName: "Dhamaka",
  tagline: "Discover. Dhamaka. Watch.",
  description:
    "A cinematic discovery magazine for movies and series — trailers, ratings, and where to watch, without the noise.",
  accent: "#FF8A3D",
  accentSecondary: "#7C5CFF",
  url: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
  ogImage: "/og-cover.jpg",
} as const;
