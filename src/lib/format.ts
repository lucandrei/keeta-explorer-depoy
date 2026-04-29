/**
 * Formatting helpers used throughout the explorer UI.
 * All functions are pure and have no side-effects.
 */

// ---------------------------------------------------------------------------
// Hashes
// ---------------------------------------------------------------------------

/**
 * Truncate a long hash or address for display.
 * e.g. "keeta_abc123...xyz789"
 */
export function truncateHash(hash: string, leading = 8, trailing = 6): string {
  if (hash.length <= leading + trailing + 3) return hash;
  return `${hash.slice(0, leading)}...${hash.slice(-trailing)}`;
}

// ---------------------------------------------------------------------------
// Timestamps
// ---------------------------------------------------------------------------

/**
 * Format a Date (or ISO string) as a human-readable local datetime.
 * e.g. "Apr 28, 2026, 14:32:01"
 */
export function formatDateTime(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return d.toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

/**
 * Return a relative time string ("2 minutes ago", "just now", etc.)
 * Falls back to formatDateTime when the date is more than 7 days old.
 */
export function timeAgo(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  const seconds = Math.floor((Date.now() - d.getTime()) / 1000);

  if (seconds < 5) return "just now";
  if (seconds < 60) return `${seconds}s ago`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;
  return formatDateTime(d);
}

// ---------------------------------------------------------------------------
// Amounts
// ---------------------------------------------------------------------------

/**
 * Format a raw bigint token amount with the given number of decimal places.
 *
 * TODO: confirm decimal precision with the Keeta docs — 18 is assumed.
 */
export function formatAmount(raw: bigint, decimals = 18): string {
  const factor = BigInt(10) ** BigInt(decimals);
  const whole = raw / factor;
  const frac = raw % factor;
  const fracStr = frac.toString().padStart(decimals, "0").replace(/0+$/, "");
  return fracStr.length > 0 ? `${whole}.${fracStr}` : `${whole}`;
}
