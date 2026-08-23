import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { Rating } from "@/models/Interactions";
import { requireUserId } from "@/lib/session";
import { z } from "zod";

const RateSchema = z.object({
  contentId: z.string(),
  contentType: z.enum(["movie", "series"]),
  rating: z.number().min(1).max(10),
});

export async function GET() {
  try {
    const userId = await requireUserId();
    await connectToDatabase();
    const items = await Rating.find({ userId }).lean();
    return NextResponse.json({ items });
  } catch {
    return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const userId = await requireUserId();
    const body = RateSchema.parse(await req.json());
    await connectToDatabase();
    // Upsert prevents duplicate ratings from the same user for the same title.
    const entry = await Rating.findOneAndUpdate(
      { userId, contentId: body.contentId, contentType: body.contentType },
      { rating: body.rating },
      { upsert: true, new: true }
    );
    return NextResponse.json({ item: entry }, { status: 201 });
  } catch (err: any) {
    if (err.message === "UNAUTHENTICATED") return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
