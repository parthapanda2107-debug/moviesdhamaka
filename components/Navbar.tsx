"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Search, Bookmark, User, Menu, X } from "lucide-react";
import { BRAND } from "@/lib/brand";

const LINKS = [
  { href: "/movies", label: "Movies" },
  { href: "/series", label: "Series" },
  { href: "/trending", label: "Discover" },
  { href: "/genres/action", label: "Genres" },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div
        className={`mx-auto mt-0 flex max-w-7xl items-center justify-between px-6 py-4 transition-all duration-500 md:mt-3 md:rounded-full md:px-6 md:py-3 ${
          scrolled
            ? "md:border md:border-ink-600/80 md:bg-ink-950/70 md:shadow-xl md:shadow-black/40 md:backdrop-blur-xl"
            : "bg-gradient-to-b from-ink-950/90 to-transparent md:bg-transparent"
        }`}
      >
        <Link href="/" className="focus-ring flex items-center gap-2 rounded-md">
          <span className="reel-rail h-6 w-6 rounded-sm border border-marigold-500/60" aria-hidden />
          <span className="font-display text-xl font-semibold tracking-tight">
            {BRAND.name.replace("Dhamaka", "")}
            <span className="text-marigold-500">Dhamaka</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-8 md:flex">
          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="focus-ring rounded-md text-sm font-medium text-bone/80 transition hover:text-marigold-400"
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-1">
          <Link href="/search" aria-label="Search" className="focus-ring rounded-full p-2 hover:bg-ink-800">
            <Search size={19} />
          </Link>
          <Link href="/watchlist" aria-label="Watchlist" className="focus-ring hidden rounded-full p-2 hover:bg-ink-800 md:inline-flex">
            <Bookmark size={19} />
          </Link>
          <Link href="/profile" aria-label="Profile" className="focus-ring hidden rounded-full p-2 hover:bg-ink-800 md:inline-flex">
            <User size={19} />
          </Link>
          <button
            aria-label="Menu"
            onClick={() => setMobileOpen((v) => !v)}
            className="focus-ring rounded-full p-2 hover:bg-ink-800 md:hidden"
          >
            {mobileOpen ? <X size={19} /> : <Menu size={19} />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="mx-4 mt-2 rounded-2xl border border-ink-600 bg-ink-900/95 p-4 backdrop-blur-xl md:hidden">
          <nav className="flex flex-col gap-1">
            {LINKS.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setMobileOpen(false)}
                className="focus-ring rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-ink-800"
              >
                {l.label}
              </Link>
            ))}
            <Link href="/watchlist" className="focus-ring rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-ink-800">
              Watchlist
            </Link>
            <Link href="/profile" className="focus-ring rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-ink-800">
              Profile
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
