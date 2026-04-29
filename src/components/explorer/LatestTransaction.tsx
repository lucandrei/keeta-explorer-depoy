"use client";

import { useState, useTransition } from "react";
import { fetchLatestTransaction } from "@/app/actions";
import type { FetchResult, LatestTxData, Network } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { truncateHash, timeAgo } from "@/lib/format";

interface Props {
  initialResult: FetchResult;
}

export function LatestTransaction({ initialResult }: Props) {
  const [result, setResult] = useState<FetchResult>(initialResult);
  const [network, setNetwork] = useState<Network>("test");
  const [isPending, startTransition] = useTransition();

  function fetch(net: Network) {
    startTransition(async () => {
      const fresh = await fetchLatestTransaction(net);
      setResult(fresh);
    });
  }

  function switchNetwork(net: Network) {
    setNetwork(net);
    fetch(net);
  }

  return (
    <div className="rounded-xl border bg-card text-card-foreground shadow-sm w-full max-w-2xl">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b">
        <h2 className="text-sm font-semibold tracking-wide uppercase text-muted-foreground">
          Latest Transaction
        </h2>

        <div className="flex items-center gap-2">
          {/* Network toggle */}
          <div className="flex rounded-md border text-xs font-medium overflow-hidden">
            <button
              onClick={() => switchNetwork("test")}
              disabled={isPending}
              className={`px-3 py-1.5 transition-colors ${
                network === "test"
                  ? "bg-foreground text-background"
                  : "text-muted-foreground hover:bg-muted"
              }`}
            >
              Testnet
            </button>
            <button
              onClick={() => switchNetwork("main")}
              disabled={isPending}
              className={`px-3 py-1.5 transition-colors border-l ${
                network === "main"
                  ? "bg-foreground text-background"
                  : "text-muted-foreground hover:bg-muted"
              }`}
            >
              Mainnet
            </button>
          </div>

          {/* Refresh */}
          <Button
            size="sm"
            variant="outline"
            onClick={() => fetch(network)}
            disabled={isPending}
          >
            {isPending ? (
              <span className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-full border-2 border-current border-t-transparent animate-spin" />
                Fetching…
              </span>
            ) : (
              "Refresh"
            )}
          </Button>
        </div>
      </div>

      {/* Body */}
      <div className="px-6 py-5">
        {result.ok ? (
          <TxDetail data={result.data} />
        ) : (
          <p className="text-sm text-destructive">{result.error}</p>
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Detail rows
// ---------------------------------------------------------------------------

function TxDetail({ data }: { data: LatestTxData }) {
  return (
    <dl className="grid gap-3 text-sm">
      <Row label="Block ID">
        <span className="font-mono">{truncateHash(data.blockHash, 12, 8)}</span>
        <span className="ml-2 text-xs text-muted-foreground">
          {data.blockHash}
        </span>
      </Row>

      <Row label="Age">
        {timeAgo(data.date)}
        <span className="ml-2 text-xs text-muted-foreground">
          {new Date(data.date).toLocaleString()}
        </span>
      </Row>

      <Row label="Type">
        <span className="inline-flex items-center rounded-full bg-muted px-2 py-0.5 text-xs font-medium">
          {data.operationType}
        </span>
      </Row>

      <Row label="Sender">
        <span className="font-mono text-xs break-all">{data.sender}</span>
      </Row>

      {data.receiver && (
        <Row label="Receiver">
          <span className="font-mono text-xs break-all">{data.receiver}</span>
        </Row>
      )}

      {data.amount && (
        <Row label="Amount">
          <span className="font-mono">{data.amount}</span>
          {data.token && (
            <span className="ml-2 text-xs text-muted-foreground font-mono">
              {truncateHash(data.token, 10, 6)}
            </span>
          )}
          {/* TODO: format with proper decimal places once token decimals are known */}
        </Row>
      )}

      <div className="pt-2 border-t">
        <p className="text-xs text-muted-foreground">
          Fetched {timeAgo(data.fetchedAt)} · Staple:{" "}
          <span className="font-mono">
            {truncateHash(data.stapleHash, 10, 6)}
          </span>
        </p>
      </div>
    </dl>
  );
}

function Row({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-0.5 sm:flex-row sm:items-start sm:gap-4">
      <dt className="w-24 shrink-0 text-muted-foreground">{label}</dt>
      <dd className="flex flex-wrap items-center gap-1">{children}</dd>
    </div>
  );
}
