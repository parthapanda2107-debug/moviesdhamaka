import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import PageTransition from "@/components/PageTransition";

export const metadata = { title: "Profile" };

export default async function ProfilePage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/login?next=/profile");

  return (
    <PageTransition>
      <div className="mx-auto max-w-2xl px-6 pb-24 pt-32 md:px-10">
        <h1 className="font-display text-4xl">Profile</h1>
        <div className="mt-8 rounded-2xl border border-ink-700 p-6">
          <p className="text-sm text-bone/50">Name</p>
          <p className="mt-1 text-lg">{session.user.name}</p>
          <p className="mt-4 text-sm text-bone/50">Email</p>
          <p className="mt-1 text-lg">{session.user.email}</p>
        </div>
      </div>
    </PageTransition>
  );
}
