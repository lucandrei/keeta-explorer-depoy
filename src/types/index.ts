/**
 * Shared TypeScript types for the Keeta Explorer.
 */
import type { Client } from "@keetanetwork/keetanet-client";

// ---------------------------------------------------------------------------
// SDK-derived types
//
// Block and BlockHash are not exported from the SDK package root, so we
// derive them from the Client's method return signatures.
// ---------------------------------------------------------------------------

/** A single Keeta block, as returned by Client.getBlock(). */
export type Block = Awaited<ReturnType<Client["getBlock"]>>;

/** A Keeta VoteStaple (transaction bundle), as returned by Client.getVoteStaple(). */
export type VoteStaple = Awaited<ReturnType<Client["getVoteStaple"]>>;

/** Account state (balances, head block, representative). */
export type AccountState = Awaited<ReturnType<Client["getAccountInfo"]>>;

// ---------------------------------------------------------------------------
// Explorer-level types (not provided by the SDK)
// ---------------------------------------------------------------------------

/** A minimal summary shown in list views (e.g. recent blocks table). */
export interface BlockSummary {
  hash: string;
  account: string;
  date: string;
  operationCount: number;
}

/** A minimal summary shown in transaction list views. */
export interface TransactionSummary {
  hash: string;
  account: string;
  date: string;
  type: string;
}

/** Shape of account info returned by getAccountInfo(), flattened for UI. */
export interface AccountSummary {
  address: string;
  headBlock: string | null;
  headBlockHeight: string | null;
  representative: string | null;
  balances: Array<{ token: string; amount: bigint }>;
}
