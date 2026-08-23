import mongoose, { Schema, model, models } from "mongoose";

export interface Provider {
  name: string;
  region: string;
  available: boolean;
  url?: string;
}

export interface MovieDoc {
  _id: mongoose.Types.ObjectId;
  externalId: string;
  title: string;
  originalTitle?: string;
  type: "movie";
  overview: string;
  releaseDate?: string;
  year?: number;
  runtime?: number;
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
  directors: string[];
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

const MovieSchema = new Schema<MovieDoc>(
  {
    externalId: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    originalTitle: String,
    type: { type: String, default: "movie", enum: ["movie"] },
    overview: String,
    releaseDate: String,
    year: Number,
    runtime: Number,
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
    directors: { type: [String], default: [] },
    keywords: { type: [String], default: [] },
    providers: { type: [ProviderSchema], default: [] },
    netflixAvailable: { type: Boolean, default: false },
    netflixUrl: String,
  },
  { timestamps: true }
);

// Text index for search (title/originalTitle/keywords), plus filtering/sorting indexes.
MovieSchema.index({ title: "text", originalTitle: "text", keywords: "text" });
MovieSchema.index({ genres: 1 });
MovieSchema.index({ year: 1 });
MovieSchema.index({ rating: -1 });
MovieSchema.index({ popularity: -1 });
MovieSchema.index({ netflixAvailable: 1 });
MovieSchema.index({ genres: 1, year: 1, rating: -1 }); // compound for filtered+sorted browsing

export const Movie = models.Movie || model<MovieDoc>("Movie", MovieSchema);
