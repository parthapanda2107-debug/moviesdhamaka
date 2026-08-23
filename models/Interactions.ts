import mongoose, { Schema, model, models } from "mongoose";

// Shared shape for watchlist / favorites / history entries.
interface ContentRef {
  userId: mongoose.Types.ObjectId;
  contentId: mongoose.Types.ObjectId;
  contentType: "movie" | "series";
}

const baseFields = {
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
  contentId: { type: Schema.Types.ObjectId, required: true },
  contentType: { type: String, enum: ["movie", "series"], required: true },
};

export interface WatchlistDoc extends ContentRef {
  _id: mongoose.Types.ObjectId;
  createdAt: Date;
}
const WatchlistSchema = new Schema<WatchlistDoc>(
  { ...baseFields },
  { timestamps: { createdAt: true, updatedAt: false } }
);
WatchlistSchema.index({ userId: 1, contentId: 1, contentType: 1 }, { unique: true });
export const Watchlist = models.Watchlist || model<WatchlistDoc>("Watchlist", WatchlistSchema);

export interface FavoriteDoc extends ContentRef {
  _id: mongoose.Types.ObjectId;
  createdAt: Date;
}
const FavoriteSchema = new Schema<FavoriteDoc>(
  { ...baseFields },
  { timestamps: { createdAt: true, updatedAt: false } }
);
FavoriteSchema.index({ userId: 1, contentId: 1, contentType: 1 }, { unique: true });
export const Favorite = models.Favorite || model<FavoriteDoc>("Favorite", FavoriteSchema);

export interface WatchHistoryDoc extends ContentRef {
  _id: mongoose.Types.ObjectId;
  viewedAt: Date;
}
const WatchHistorySchema = new Schema<WatchHistoryDoc>({
  ...baseFields,
  viewedAt: { type: Date, default: Date.now },
});
WatchHistorySchema.index({ userId: 1, viewedAt: -1 });
export const WatchHistory =
  models.WatchHistory || model<WatchHistoryDoc>("WatchHistory", WatchHistorySchema);

export interface RatingDoc extends ContentRef {
  _id: mongoose.Types.ObjectId;
  rating: number;
  createdAt: Date;
  updatedAt: Date;
}
const RatingSchema = new Schema<RatingDoc>(
  {
    ...baseFields,
    rating: { type: Number, min: 1, max: 10, required: true },
  },
  { timestamps: true }
);
RatingSchema.index({ userId: 1, contentId: 1, contentType: 1 }, { unique: true }); // no duplicate ratings
export const Rating = models.Rating || model<RatingDoc>("Rating", RatingSchema);
