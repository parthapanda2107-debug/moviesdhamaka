import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { Watchlist } from "@/models/Interactions";
import { requireUserId } from "@/lib/session";
import { z } from "zod";

const AddSchema = z.object({
  contentId: z.string(),
  contentType: z.enum(["movie", "series"]),
});

export async function GET() {
  try {
    const userId = await requireUserId();
    await connectToDatabase();
    const items = await Watchlist.find({ userId }).sort({ createdAt: -1 }).lean();
    return NextResponse.json({ items });
  } catch {
    return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const userId = await requireUserId();
    const body = AddSchema.parse(await req.json());
    await connectToDatabase();
    const entry = await Watchlist.findOneAndUpdate(
      { userId, contentId: body.contentId, contentType: body.contentType },
      { userId, contentId: body.contentId, contentType: body.contentType },
      { upsert: true, new: true }
    );
    return NextResponse.json({ item: entry }, { status: 201 });
  } catch (err: any) {
    if (err.message === "UNAUTHENTICATED") return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
