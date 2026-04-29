import { truncateHash } from "@/lib/format";

interface Props {
  address: string;
  /** Show the full address instead of truncating */
  full?: boolean;
}

/**
 * Inline badge that displays an account address.
 * Truncates by default; set full={true} for detail pages.
 */
export function AddressBadge({ address, full = false }: Props) {
  return (
    <span
      className="inline-block rounded bg-muted px-2 py-0.5 font-mono text-xs"
      title={address}
    >
      {full ? address : truncateHash(address)}
    </span>
  );
}
