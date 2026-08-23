import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin";
import { syncMovies } from "@/services/sync";

export async function POST() {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const result = await syncMovies(2);
  return NextResponse.json(result);
}
