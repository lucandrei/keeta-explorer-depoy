import type { BlockSummary } from "@/types";
import { truncateHash, timeAgo } from "@/lib/format";

interface Props {
  block: BlockSummary;
}

/**
 * Compact card summarising a single block for use in list views.
 * TODO: wire up with real data from getChain() / getHistory()
 */
export function BlockCard({ block }: Props) {
  return (
    <div className="rounded-lg border p-4 flex flex-col gap-1">
      <div className="flex items-center justify-between">
        <span className="font-mono text-sm font-medium">
          {truncateHash(block.hash)}
        </span>
        <span className="text-xs text-muted-foreground">
          {timeAgo(block.date)}
        </span>
      </div>
      <p className="text-xs text-muted-foreground">
        Account:{" "}
        <span className="font-mono">{truncateHash(block.account)}</span>
      </p>
      <p className="text-xs text-muted-foreground">
        Operations: {block.operationCount}
      </p>
    </div>
  );
}
