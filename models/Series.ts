import mongoose, { Schema, model, models } from "mongoose";
import type { Provider } from "./Movie";

export interface SeriesDoc {
  _id: mongoose.Types.ObjectId;
  externalId: string;
  title: string;
  originalTitle?: string;
  type: "series";
  overview: string;
  firstAirDate?: string;
  year?: number;
  seasons: number;
  episodes: number;
  genres: string[];
  languages: string[];
  countries: string[];
  rating: number;
  voteCount: number;
  popularity: number;
  posterUrl?: string;
  backdropUrl?: string;
  trailerUrl?: string;
  cast: { name: string; character?: string; profileUrl?: string }[];
  creators: string[];
  keywords: string[];
  providers: Provider[];
  netflixAvailable: boolean;
  netflixUrl?: string;
  createdAt: Date;
  updatedAt: Date;
}

const ProviderSchema = new Schema<Provider>(
  {
    name: { type: String, required: true },
    region: { type: String, required: true },
    available: { type: Boolean, default: false },
    url: { type: String },
  },
  { _id: false }
);

const SeriesSchema = new Schema<SeriesDoc>(
  {
    externalId: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    originalTitle: String,
    type: { type: String, default: "series", enum: ["series"] },
    overview: String,
    firstAirDate: String,
    year: Number,
    seasons: { type: Number, default: 0 },
    episodes: { type: Number, default: 0 },
    genres: { type: [String], default: [] },
    languages: { type: [String], default: [] },
    countries: { type: [String], default: [] },
    rating: { type: Number, default: 0 },
    voteCount: { type: Number, default: 0 },
    popularity: { type: Number, default: 0 },
    posterUrl: String,
    backdropUrl: String,
    trailerUrl: String,
    cast: { type: [{ name: String, character: String, profileUrl: String }], default: [] },
    creators: { type: [String], default: [] },
    keywords: { type: [String], default: [] },
    providers: { type: [ProviderSchema], default: [] },
    netflixAvailable: { type: Boolean, default: false },
    netflixUrl: String,
  },
  { timestamps: true }
);

SeriesSchema.index({ title: "text", originalTitle: "text", keywords: "text" });
SeriesSchema.index({ genres: 1 });
SeriesSchema.index({ year: 1 });
SeriesSchema.index({ rating: -1 });
SeriesSchema.index({ popularity: -1 });
SeriesSchema.index({ netflixAvailable: 1 });
SeriesSchema.index({ genres: 1, year: 1, rating: -1 });

export const Series = models.Series || model<SeriesDoc>("Series", SeriesSchema);
