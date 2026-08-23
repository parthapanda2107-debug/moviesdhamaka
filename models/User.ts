import mongoose, { Schema, model, models } from "mongoose";

export interface UserDoc {
  _id: mongoose.Types.ObjectId;
  name: string;
  email: string;
  passwordHash?: string;
  avatar?: string;
  preferences: { favoriteGenres: string[] };
  isAdmin: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<UserDoc>(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    passwordHash: String,
    avatar: String,
    preferences: {
      favoriteGenres: { type: [String], default: [] },
    },
    isAdmin: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const User = models.User || model<UserDoc>("User", UserSchema);
