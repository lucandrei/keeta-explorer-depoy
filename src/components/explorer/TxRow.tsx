import type { TransactionSummary } from "@/types";
import { truncateHash, timeAgo } from "@/lib/format";

interface Props {
  tx: TransactionSummary;
}

/**
 * Single row in a transaction list table.
 * TODO: wire up with real data from getHistory()
 */
export function TxRow({ tx }: Props) {
  return (
    <tr className="border-b last:border-0">
      <td className="py-2 pr-4 font-mono text-sm">
        {truncateHash(tx.hash)}
      </td>
      <td className="py-2 pr-4 text-xs text-muted-foreground">
        {tx.type}
      </td>
      <td className="py-2 pr-4 font-mono text-xs text-muted-foreground">
        {truncateHash(tx.account)}
      </td>
      <td className="py-2 text-xs text-muted-foreground text-right">
        {timeAgo(tx.date)}
      </td>
    </tr>
  );
}
