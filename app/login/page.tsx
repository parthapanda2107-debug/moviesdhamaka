"use client";

import { signIn } from "next-auth/react";
import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import PageTransition from "@/components/PageTransition";
import { BRAND } from "@/lib/brand";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const router = useRouter();
  const params = useSearchParams();

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const res = await signIn("credentials", { email, password, redirect: false });
    if (res?.error) setError("Invalid email or password.");
    else router.push(params.get("next") ?? "/");
  }

  return (
    <PageTransition>
      <div className="mx-auto flex min-h-[80vh] max-w-md flex-col justify-center px-6 pt-32">
        <h1 className="font-display text-3xl">Log in to {BRAND.name}</h1>
        <form onSubmit={onSubmit} className="mt-8 space-y-4">
          <input
            type="email"
            required
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="focus-ring w-full rounded-xl border border-ink-600 bg-ink-900 px-4 py-3 text-sm"
          />
          <input
            type="password"
            required
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="focus-ring w-full rounded-xl border border-ink-600 bg-ink-900 px-4 py-3 text-sm"
          />
          {error && <p className="text-sm text-red-400">{error}</p>}
          <button type="submit" className="focus-ring w-full rounded-full bg-marigold-500 py-3 text-sm font-semibold text-ink-950 hover:bg-marigold-400">
            Log in
          </button>
        </form>
        <p className="mt-6 text-sm text-bone/50">
          New here? <Link href="/register" className="text-marigold-400 hover:underline">Create an account</Link>
        </p>
      </div>
    </PageTransition>
  );
}
