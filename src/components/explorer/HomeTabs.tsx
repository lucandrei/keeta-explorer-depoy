"use client";

import { useState, useTransition } from "react";
import { Copy, ChevronRight, ChevronLeft } from "lucide-react";
import { fetchLatestBlocks } from "@/app/actions";
import type { BlockRow, FetchBlocksResult, Network } from "@/app/actions";
import { truncateHash, timeAgo } from "@/lib/format";

type Tab = "blocks" | "accounts" | "tokens";

interface Props {
  initialBlocks: FetchBlocksResult;
  network: Network;
}

// ---------------------------------------------------------------------------
// Root component
// ---------------------------------------------------------------------------

export function HomeTabs({ initialBlocks, network }: Props) {
  const [activeTab, setActiveTab] = useState<Tab>("blocks");
  const [blocksResult, setBlocksResult] =
    useState<FetchBlocksResult>(initialBlocks);
  const [isPending, startTransition] = useTransition();

  function refreshBlocks() {
    startTransition(async () => {
      const fresh = await fetchLatestBlocks(network);
      setBlocksResult(fresh);
    });
  }

  return (
    <div className="w-full" style={{ background: "var(--keeta-slate-50)" }}>
      <div
        className="mx-auto w-full max-w-300 p-1.5"
        style={{
          borderLeft: "1px solid var(--keeta-slate-100)",
          borderRight: "1px solid var(--keeta-slate-100)",
        }}
      >
        <div className="flex flex-col gap-1.5">
          {/* Tab bar */}
          <div className="flex gap-1.5">
            <TabButton
              active={activeTab === "blocks"}
              onClick={() => setActiveTab("blocks")}
            >
              Latest Transaction Blocks
            </TabButton>
            <TabButton
              active={activeTab === "accounts"}
              onClick={() => setActiveTab("accounts")}
            >
              Top Accounts
            </TabButton>
            <TabButton
              active={activeTab === "tokens"}
              onClick={() => setActiveTab("tokens")}
            >
              Most Transacted Tokens
            </TabButton>
          </div>

          {/* Panel */}
          {activeTab === "blocks" && (
            <BlocksPanel
              result={blocksResult}
              isPending={isPending}
              onRefresh={refreshBlocks}
            />
          )}
          {activeTab === "accounts" && <ComingSoon label="Top Accounts" />}
          {activeTab === "tokens" && (
            <ComingSoon label="Most Transacted Tokens" />
          )}
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Tab button
// ---------------------------------------------------------------------------

function TabButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className="flex items-center px-4 py-2 rounded-xl text-base font-medium leading-6 transition-colors"
      style={
        active
          ? { background: "var(--keeta-slate-900)", color: "var(--keeta-white)" }
          : {
              background: "var(--keeta-white)",
              color: "var(--keeta-slate-1000)",
              border: "1px solid var(--keeta-slate-100)",
            }
      }
    >
      {children}
    </button>
  );
}

// ---------------------------------------------------------------------------
// Blocks panel
// ---------------------------------------------------------------------------

function BlocksPanel({
  result,
  isPending,
  onRefresh,
}: {
  result: FetchBlocksResult;
  isPending: boolean;
  onRefresh: () => void;
}) {
  return (
    <div
      className="flex flex-col overflow-hidden rounded-xl"
      style={{ background: "var(--keeta-white)" }}
    >
      {/* Panel header */}
      <div
        className="flex items-center gap-1.5 p-4.5"
        style={{ borderBottom: "1px solid var(--keeta-slate-100)" }}
      >
        <h2
          className="flex-1 text-xl font-medium leading-6"
          style={{ color: "var(--keeta-slate-1000)" }}
        >
          Latest Blocks
        </h2>
        <button
          onClick={onRefresh}
          disabled={isPending}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-base font-medium leading-6 transition-opacity disabled:opacity-50"
          style={{ color: "var(--keeta-slate-1000)" }}
        >
          {isPending ? (
            <span className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-full border-2 border-current border-t-transparent animate-spin" />
              Loading…
            </span>
          ) : (
            <>
              View More
              <ChevronRight size={15} strokeWidth={1.5} />
            </>
          )}
        </button>
      </div>

      {/* Column headers */}
      <div
        className="flex flex-col p-1.5"
        style={{ borderBottom: "1px solid var(--keeta-slate-100)" }}
      >
        <div
          className="grid grid-cols-6 gap-3 px-3 py-1.5 rounded-xl font-mono text-xs font-medium uppercase"
          style={{
            background: "var(--keeta-slate-50)",
            color: "var(--keeta-slate-600)",
          }}
        >
          <span>Block</span>
          <span>Age</span>
          <span>Type</span>
          <span>From</span>
          <span>To</span>
          <span className="text-right">Amount</span>
        </div>
      </div>

      {/* Rows */}
      {result.ok ? (
        result.rows.map((row, i) => (
          <BlockRow
            key={row.blockHash + i}
            row={row}
            isLast={i === result.rows.length - 1}
          />
        ))
      ) : (
        <div className="p-6 text-sm" style={{ color: "var(--keeta-slate-600)" }}>
          {result.error}
        </div>
      )}

      {/* Footer */}
      <div
        className="flex items-center p-1.5"
        style={{ borderTop: "1px solid var(--keeta-slate-100)" }}
      >
        <div className="flex flex-1 items-center p-3">
          <span
            className="text-base font-medium leading-6"
            style={{ color: "var(--keeta-slate-600)" }}
          >
            Latest {result.ok ? result.rows.length : 0} transactions
          </span>
        </div>
        <div className="flex items-center gap-2 p-3">
          <PaginationButton direction="left" />
          <PaginationButton direction="right" />
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Single block row
// ---------------------------------------------------------------------------

function BlockRow({ row, isLast }: { row: BlockRow; isLast: boolean }) {
  return (
    <div
      className="flex flex-col p-1.5"
      style={!isLast ? { borderBottom: "1px solid var(--keeta-slate-100)" } : {}}
    >
      <div className="grid grid-cols-6 gap-3 items-center p-3 rounded-xl hover:bg-(--keeta-slate-50) transition-colors">
        {/* Block hash */}
        <div className="flex items-center gap-1.5 min-w-0">
          <span
            className="text-base font-medium leading-6 truncate"
            style={{ color: "var(--keeta-slate-1000)" }}
          >
            {truncateHash(row.blockHash, 4, 4)}
          </span>
          <CopyButton value={row.blockHash} />
        </div>

        {/* Age — suppressHydrationWarning because timeAgo drifts between SSR and mount */}
        <span
          className="text-base font-medium leading-6 truncate"
          style={{ color: "var(--keeta-slate-600)" }}
          suppressHydrationWarning
        >
          {timeAgo(row.date)}
        </span>

        {/* Type */}
        <span
          className="font-mono text-sm font-medium uppercase"
          style={{ color: "var(--keeta-slate-600)" }}
        >
          {row.operationType}
        </span>

        {/* From */}
        <div className="flex items-center gap-1.5 min-w-0">
          <span
            className="text-base font-medium leading-6 truncate"
            style={{ color: "var(--keeta-slate-1000)" }}
          >
            {truncateHash(row.from, 4, 4)}
          </span>
          <CopyButton value={row.from} />
        </div>

        {/* To */}
        <div className="flex items-center gap-1.5 min-w-0">
          {row.to ? (
            <>
              <span
                className="text-base font-medium leading-6 truncate"
                style={{ color: "var(--keeta-slate-1000)" }}
              >
                {truncateHash(row.to, 4, 4)}
              </span>
              <CopyButton value={row.to} />
            </>
          ) : (
            <span style={{ color: "var(--keeta-slate-600)" }}>—</span>
          )}
        </div>

        {/* Amount */}
        <div
          className="flex items-center justify-end gap-2 font-mono text-base font-medium uppercase"
          style={{ color: "var(--keeta-slate-600)" }}
        >
          {row.amount != null ? (
            <>
              <span className="flex-1 text-right truncate">{row.amount}</span>
              <span className="shrink-0">{row.tokenSymbol}</span>
            </>
          ) : (
            <span className="w-full text-right">—</span>
          )}
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Copy button
// ---------------------------------------------------------------------------

function CopyButton({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);

  function copy() {
    navigator.clipboard.writeText(value).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    });
  }

  return (
    <button
      onClick={copy}
      className="shrink-0 transition-opacity hover:opacity-60"
      title={copied ? "Copied!" : "Copy"}
    >
      <Copy
        size={15}
        strokeWidth={1.5}
        style={{
          color: copied ? "var(--keeta-slate-900)" : "var(--keeta-slate-600)",
        }}
      />
    </button>
  );
}

// ---------------------------------------------------------------------------
// Pagination button
// ---------------------------------------------------------------------------

function PaginationButton({ direction }: { direction: "left" | "right" }) {
  const Icon = direction === "left" ? ChevronLeft : ChevronRight;
  const isActive = direction === "right";
  return (
    <button
      className="flex items-center justify-center p-1 rounded-sm"
      style={{
        background: isActive ? "var(--keeta-slate-100)" : "var(--keeta-slate-50)",
      }}
    >
      <Icon size={16} strokeWidth={1.5} style={{ color: "var(--keeta-slate-600)" }} />
    </button>
  );
}

// ---------------------------------------------------------------------------
// Stub panels
// ---------------------------------------------------------------------------

function ComingSoon({ label }: { label: string }) {
  return (
    <div
      className="flex flex-col overflow-hidden rounded-xl"
      style={{ background: "var(--keeta-white)" }}
    >
      <div
        className="p-4.5"
        style={{ borderBottom: "1px solid var(--keeta-slate-100)" }}
      >
        <h2
          className="text-xl font-medium leading-6"
          style={{ color: "var(--keeta-slate-1000)" }}
        >
          {label}
        </h2>
      </div>
      <div className="p-8 text-sm" style={{ color: "var(--keeta-slate-600)" }}>
        Coming soon
      </div>
    </div>
  );
}
