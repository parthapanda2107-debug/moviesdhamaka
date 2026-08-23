import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

/** Always resolve the authenticated user from the session — never trust a client-sent userId. */
export async function getCurrentUserId(): Promise<string | null> {
  const session = await getServerSession(authOptions);
  return (session?.user as any)?.id ?? null;
}

export async function requireUserId(): Promise<string> {
  const id = await getCurrentUserId();
  if (!id) throw new Error("UNAUTHENTICATED");
  return id;
}
