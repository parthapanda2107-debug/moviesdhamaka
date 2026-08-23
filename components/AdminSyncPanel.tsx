"use client";

import { useState } from "react";
import { RefreshCcw } from "lucide-react";

const JOBS = [
  { key: "movies", label: "Sync Movies" },
  { key: "series", label: "Sync Series" },
  { key: "providers", label: "Sync Providers" },
] as const;

export default function AdminSyncPanel() {
  const [running, setRunning] = useState<string | null>(null);
  const [log, setLog] = useState<string>("");

  async function run(job: string) {
    setRunning(job);
    setLog("");
    try {
      const res = await fetch(`/api/admin/sync/${job}`, { method: "POST" });
      const data = await res.json();
      setLog(JSON.stringify(data, null, 2));
    } catch (e: any) {
      setLog(`Error: ${e.message}`);
    } finally {
      setRunning(null);
    }
  }

  return (
    <div className="rounded-2xl border border-ink-700 p-6">
      <p className="font-mono text-xs uppercase tracking-widest text-bone/40">Synchronization</p>
      <div className="mt-4 flex flex-wrap gap-3">
        {JOBS.map((j) => (
          <button
            key={j.key}
            onClick={() => run(j.key)}
            disabled={running !== null}
            className="focus-ring inline-flex items-center gap-2 rounded-full bg-marigold-500 px-4 py-2 text-sm font-semibold text-ink-950 transition hover:bg-marigold-400 disabled:opacity-50"
          >
            <RefreshCcw size={14} className={running === j.key ? "animate-spin" : ""} />
            {running === j.key ? "Running…" : j.label}
          </button>
        ))}
      </div>
      {log && (
        <pre className="mt-5 max-h-64 overflow-auto rounded-xl bg-ink-950 p-4 text-xs text-bone/70">{log}</pre>
      )}
    </div>
  );
}
