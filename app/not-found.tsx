import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-6 pt-24 text-center">
      <p className="font-mono text-xs uppercase tracking-widest text-marigold-500">404</p>
      <h1 className="mt-3 font-display text-4xl">Scene not found</h1>
      <p className="mt-3 max-w-sm text-sm text-bone/60">
        This title reel doesn't exist, or it's been retired from the catalog.
      </p>
      <Link href="/" className="focus-ring mt-8 rounded-full bg-marigold-500 px-6 py-3 text-sm font-semibold text-ink-950 hover:bg-marigold-400">
        Back to MovieDhamaka
      </Link>
    </div>
  );
}
