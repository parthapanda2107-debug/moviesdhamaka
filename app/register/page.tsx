"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import PageTransition from "@/components/PageTransition";
import { BRAND } from "@/lib/brand";

export default function RegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const router = useRouter();

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const res = await fetch("/api/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password }),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? "Something went wrong.");
      return;
    }
    router.push("/login");
  }

  return (
    <PageTransition>
      <div className="mx-auto flex min-h-[80vh] max-w-md flex-col justify-center px-6 pt-32">
        <h1 className="font-display text-3xl">Join {BRAND.name}</h1>
        <form onSubmit={onSubmit} className="mt-8 space-y-4">
          <input required placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} className="focus-ring w-full rounded-xl border border-ink-600 bg-ink-900 px-4 py-3 text-sm" />
          <input required type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} className="focus-ring w-full rounded-xl border border-ink-600 bg-ink-900 px-4 py-3 text-sm" />
          <input required type="password" minLength={8} placeholder="Password (min 8 characters)" value={password} onChange={(e) => setPassword(e.target.value)} className="focus-ring w-full rounded-xl border border-ink-600 bg-ink-900 px-4 py-3 text-sm" />
          {error && <p className="text-sm text-red-400">{error}</p>}
          <button type="submit" className="focus-ring w-full rounded-full bg-marigold-500 py-3 text-sm font-semibold text-ink-950 hover:bg-marigold-400">
            Create account
          </button>
        </form>
        <p className="mt-6 text-sm text-bone/50">
          Already have an account? <Link href="/login" className="text-marigold-400 hover:underline">Log in</Link>
        </p>
      </div>
    </PageTransition>
  );
}
