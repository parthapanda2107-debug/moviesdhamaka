import Link from "next/link";
import { BRAND } from "@/lib/brand";

const COLUMNS = [
  { title: "Browse", links: [["Movies", "/movies"], ["Series", "/series"], ["Trending", "/trending"], ["Search", "/search"]] },
  { title: "Account", links: [["Watchlist", "/watchlist"], ["Favorites", "/favorites"], ["History", "/history"], ["Profile", "/profile"]] },
  { title: "Info", links: [["About the data", "/about"], ["Netflix redirects", "/about#netflix"], ["Privacy", "/privacy"]] },
];

export default function Footer() {
  return (
    <footer className="mt-24 border-t border-ink-700 bg-ink-900">
      <div className="reel-rail h-1 w-full opacity-30" aria-hidden />
      <div className="mx-auto max-w-7xl px-6 py-14">
        <div className="grid gap-10 md:grid-cols-[1.4fr_repeat(3,1fr)]">
          <div>
            <p className="font-display text-2xl">
              {BRAND.name.replace("Dhamaka", "")}
              <span className="text-marigold-500">Dhamaka</span>
            </p>
            <p className="mt-3 max-w-xs text-sm text-bone/60">{BRAND.tagline}</p>
            <p className="mt-6 max-w-sm text-xs leading-relaxed text-bone/40">
              {BRAND.name} is a discovery and redirect service. We don't host movies or series —
              trailers link to official sources, and "Watch on Netflix" sends you to netflix.com.
            </p>
          </div>
          {COLUMNS.map((col) => (
            <div key={col.title}>
              <p className="font-mono text-xs uppercase tracking-widest text-bone/40">{col.title}</p>
              <ul className="mt-4 space-y-2.5">
                {col.links.map(([label, href]) => (
                  <li key={href}>
                    <Link href={href} className="focus-ring rounded text-sm text-bone/70 hover:text-marigold-400">
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-12 flex flex-col-reverse items-start justify-between gap-4 border-t border-ink-700 pt-6 text-xs text-bone/40 md:flex-row md:items-center">
          <p>© {new Date().getFullYear()} {BRAND.name}. Metadata via a licensed provider.</p>
          <p>All trademarks belong to their respective owners.</p>
        </div>
      </div>
    </footer>
  );
}
