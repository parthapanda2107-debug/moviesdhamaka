import Link from "next/link";
import { PlayCircle } from "lucide-react";
import { isSafeNetflixUrl } from "@/lib/safeRedirect";

interface Props {
  netflixAvailable: boolean;
  netflixUrl?: string;
  className?: string;
}

/**
 * Never fabricates a URL. Only renders a working redirect when the source
 * data actually verifies availability + a legitimate netflix.com URL.
 */
export default function NetflixButton({ netflixAvailable, netflixUrl, className = "" }: Props) {
  const safe = netflixAvailable && isSafeNetflixUrl(netflixUrl);

  if (!netflixAvailable) {
    return (
      <span className={`inline-flex items-center gap-2 rounded-full border border-ink-600 px-4 py-2 text-sm text-bone/40 ${className}`}>
        Netflix availability unavailable
      </span>
    );
  }

  if (!safe) {
    return (
      <span className={`inline-flex items-center gap-2 rounded-full border border-ink-600 px-4 py-2 text-sm text-bone/50 ${className}`}>
        On Netflix — link unverified
      </span>
    );
  }

  return (
    <Link
      href={netflixUrl!}
      target="_blank"
      rel="noopener noreferrer"
      className={`focus-ring inline-flex items-center gap-2 rounded-full bg-bone px-4 py-2 text-sm font-semibold text-ink-950 transition hover:bg-marigold-500 hover:text-ink-950 ${className}`}
    >
      <PlayCircle size={16} strokeWidth={2.5} />
      Watch on Netflix
    </Link>
  );
}
