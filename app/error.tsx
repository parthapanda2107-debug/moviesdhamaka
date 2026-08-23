"use client";

export default function ErrorBoundary({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-6 pt-24 text-center">
      <p className="font-mono text-xs uppercase tracking-widest text-marigold-500">Error</p>
      <h1 className="mt-3 font-display text-4xl">Something cut the reel</h1>
      <p className="mt-3 max-w-sm text-sm text-bone/60">
        An unexpected error occurred loading this page. Try again in a moment.
      </p>
      <button
        onClick={reset}
        className="focus-ring mt-8 rounded-full bg-marigold-500 px-6 py-3 text-sm font-semibold text-ink-950 hover:bg-marigold-400"
      >
        Try again
      </button>
    </div>
  );
}
