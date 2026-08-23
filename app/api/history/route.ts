import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { WatchHistory } from "@/models/Interactions";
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
    const items = await WatchHistory.find({ userId }).sort({ viewedAt: -1 }).limit(100).lean();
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
    const entry = await WatchHistory.create({ userId, ...body, viewedAt: new Date() });
    return NextResponse.json({ item: entry }, { status: 201 });
  } catch (err: any) {
    if (err.message === "UNAUTHENTICATED") return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
