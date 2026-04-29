/**
 * Singleton wrapper around the Keeta SDK's low-level Client.
 *
 * We use `Client` (not `UserClient`) because the explorer is purely read-only
 * and needs to fetch arbitrary accounts, blocks, and transactions by address
 * or hash. `Client` owns all those methods. `UserClient` is account-centric
 * (designed for signing transactions) and its read helpers delegate to Client
 * anyway.
 *
 * Only call these helpers from Server Components or Route Handlers.
 * The SDK depends on Node.js internals and is not browser-safe.
 */
import { Client } from "@keetanetwork/keetanet-client";

// "test" | "staging" | "main" | "dev"  — verified from Config.Networks
const NETWORK = (process.env.KEETA_NETWORK ?? "test") as
  | "test"
  | "staging"
  | "main"
  | "dev";

let _client: Client | null = null;

function getClient(): Client {
  if (!_client) {
    _client = Client.fromNetwork(NETWORK);
  }
  return _client;
}

// ---------------------------------------------------------------------------
// Typed helpers
//
// Return types are inferred from the SDK so we stay in sync automatically
// without having to re-declare types that aren't exported from the package.
// ---------------------------------------------------------------------------

/** Fetch the block chain for a given account address (most recent first). */
export async function getChain(
  address: string,
  options?: { startBlock?: string; endBlock?: string; depth?: number }
): ReturnType<Client["getChain"]> {
  return getClient().getChain(address, options);
}

/** Fetch a single block by its hash. Returns null if not found. */
export async function getBlock(
  hash: string
): ReturnType<Client["getBlock"]> {
  return getClient().getBlock(hash);
}

/**
 * Fetch account info: balances, head block hash + height, representative.
 * Returns the SDK's GetAccountStateAPIResponseFormatted shape.
 */
export async function getAccountInfo(
  address: string
): ReturnType<Client["getAccountInfo"]> {
  return getClient().getAccountInfo(address);
}

/**
 * Fetch a vote staple (transaction bundle) by its blocks hash.
 *
 * In Keeta, what users call a "transaction" is a VoteStaple — a group of
 * blocks that were voted on and confirmed together.
 */
export async function getVoteStaple(
  hash: string
): ReturnType<Client["getVoteStaple"]> {
  return getClient().getVoteStaple(hash);
}

/**
 * Fetch recent vote staples for an account.
 * Pass null to get network-wide history.
 */
export async function getHistory(
  address: string | null,
  options?: { depth?: number; pageSize?: number }
): ReturnType<Client["getHistory"]> {
  return getClient().getHistory(address, options);
}

/** Fetch node statistics (block count, settlement times, etc.) */
export async function getNodeStats(): ReturnType<Client["getNodeStats"]> {
  return getClient().getNodeStats();
}

// Convenience re-export so callers can type locals without reaching into SDK
export type KeetaClient = Client;
