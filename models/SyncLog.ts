import mongoose, { Schema, model, models } from "mongoose";

export interface SyncLogDoc {
  _id: mongoose.Types.ObjectId;
  job: "movies" | "series" | "providers";
  startedAt: Date;
  completedAt?: Date;
  recordsFetched: number;
  recordsCreated: number;
  recordsUpdated: number;
  errors: string[];
  status: "running" | "success" | "failed";
}

const SyncLogSchema = new Schema<SyncLogDoc>({
  job: { type: String, enum: ["movies", "series", "providers"], required: true },
  startedAt: { type: Date, default: Date.now },
  completedAt: Date,
  recordsFetched: { type: Number, default: 0 },
  recordsCreated: { type: Number, default: 0 },
  recordsUpdated: { type: Number, default: 0 },
  errors: { type: [String], default: [] },
  status: { type: String, enum: ["running", "success", "failed"], default: "running" },
});

export const SyncLog = models.SyncLog || model<SyncLogDoc>("SyncLog", SyncLogSchema);
