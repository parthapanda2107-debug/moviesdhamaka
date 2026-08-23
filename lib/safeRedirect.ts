/**
 * Validate that a URL is a legitimate, safe Netflix destination before
 * ever rendering it as a redirect target. Never trust a stored/user URL blindly.
 */
const ALLOWED_HOSTS = [/^(www\.)?netflix\.com$/i, /^netflix\.com$/i];

export function isSafeNetflixUrl(url?: string | null): boolean {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:") return false;
    return ALLOWED_HOSTS.some((re) => re.test(parsed.hostname));
  } catch {
    return false;
  }
}
