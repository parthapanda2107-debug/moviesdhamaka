import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { Watchlist } from "@/models/Interactions";
import { requireUserId } from "@/lib/session";

export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  try {
    const userId = await requireUserId();
    await connectToDatabase();
    // `id` is the watchlist document's own _id — scoped to the authenticated user only.
    await Watchlist.deleteOne({ _id: params.id, userId });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });
  }
}
