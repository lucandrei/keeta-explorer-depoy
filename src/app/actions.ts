"use server";

import { Client, lib } from "@keetanetwork/keetanet-client";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type Network = "test" | "main";

// ---------------------------------------------------------------------------
// Latest blocks
// ---------------------------------------------------------------------------

export interface BlockRow {
  blockHash: string;
  stapleHash: string;
  date: string;
  operationType: string;
  from: string;
  to: string | null;
  amount: string | null;
  tokenSymbol: string;
}

export type FetchBlocksResult =
  | { ok: true; rows: BlockRow[] }
  | { ok: false; error: string };

export interface LatestTxData {
  blockHash: string;
  stapleHash: string;
  date: string;
  operationType: string;
  sender: string;
  receiver: string | null;
  /** Raw integer as a decimal string — decimals unknown, shown as-is */
  amount: string | null;
  token: string | null;
  network: Network;
  fetchedAt: string;
}

export type FetchResult =
  | { ok: true; data: LatestTxData }
  | { ok: false; error: string };

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const OP_TYPE_NAMES = lib.Block.OperationType as Record<number, string>;

// One cached client per network so we don't reconnect on every call.
const _clients = new Map<Network, Client>();

// ---------------------------------------------------------------------------
// Token metadata cache
// Keeta stores decimalPlaces and token name in the token account's SET_INFO
// metadata field as base64-encoded JSON: btoa(JSON.stringify({ decimalPlaces: N }))
// ---------------------------------------------------------------------------

interface TokenMeta {
  symbol: string;
  decimals: number;
}

// Keyed by `${network}:${tokenAddress}`
const _tokenCache = new Map<string, TokenMeta>();

async function getTokenMeta(
  tokenAddress: string,
  network: Network
): Promise<TokenMeta> {
  const key = `${network}:${tokenAddress}`;
  if (_tokenCache.has(key)) return _tokenCache.get(key)!;

  try {
    const info = await getClient(network).getAccountInfo(tokenAddress);
    const metadata = info?.info?.metadata as string | undefined;
    let decimals = 0;
    try {
      const parsed = JSON.parse(atob(metadata ?? ""));
      decimals = Number(parsed?.decimalPlaces ?? 0);
    } catch {}
    const symbol = (info?.info?.name as string | undefined) ?? "?";
    const meta: TokenMeta = { symbol, decimals };
    _tokenCache.set(key, meta);
    return meta;
  } catch {
    return { symbol: "?", decimals: 0 };
  }
}

// ---------------------------------------------------------------------------
// Amount formatter (server-side, avoids shipping bigint to the client)
// ---------------------------------------------------------------------------

function formatAmount(raw: bigint, decimals: number): string {
  if (decimals === 0) return raw.toString();
  const factor = BigInt(10) ** BigInt(decimals);
  const whole = raw / factor;
  const frac = raw % factor;
  const fracStr = frac.toString().padStart(decimals, "0").replace(/0+$/, "");
  return fracStr.length > 0 ? `${whole}.${fracStr}` : `${whole}`;
}
function getClient(network: Network): Client {
  if (!_clients.has(network)) {
    _clients.set(network, Client.fromNetwork(network));
  }
  return _clients.get(network)!;
}

// ---------------------------------------------------------------------------
// Server Action
// ---------------------------------------------------------------------------

export async function fetchLatestTransaction(
  network: Network = "test"
): Promise<FetchResult> {
  try {
    const results = await getClient(network).getHistory(null, {
      depth: 1,
      pageSize: 1,
    });

    if (results.length === 0) {
      return {
        ok: false,
        error: `No transactions found on the ${network} network.`,
      };
    }

    const { voteStaple } = results[0];
    const stapleHash = voteStaple.blocksHash.toString();

    // Walk blocks in the staple to find one with a meaningful operation.
    for (const block of voteStaple.blocks) {
      for (const op of block.operations) {
        const opTypeName = OP_TYPE_NAMES[op.type] ?? String(op.type);
        const blockHash = block.hash?.toString() ?? "(unknown)";
        const blockDate =
          block.date instanceof Date
            ? block.date.toISOString()
            : String(block.date);
        const sender = block.account?.toJSON() ?? "(unknown)";

        // SEND: block.account → op.to, has amount + token
        if (op.type === 0) {
          return {
            ok: true,
            data: {
              blockHash,
              stapleHash,
              date: blockDate,
              operationType: opTypeName,
              sender,
              receiver: op.to?.toJSON() ?? null,
              amount: op.amount != null ? op.amount.toString() : null,
              token: op.token?.toJSON?.() ?? op.token?.toString() ?? null,
              network,
              fetchedAt: new Date().toISOString(),
            },
          };
        }

        // RECEIVE: op.from → block.account, has amount + token
        if (op.type === 7) {
          return {
            ok: true,
            data: {
              blockHash,
              stapleHash,
              date: blockDate,
              operationType: opTypeName,
              sender: op.from?.toJSON() ?? sender,
              receiver: sender,
              amount: op.amount != null ? op.amount.toString() : null,
              token: op.token?.toJSON?.() ?? op.token?.toString() ?? null,
              network,
              fetchedAt: new Date().toISOString(),
            },
          };
        }

        // Other operation types (SET_REP, SET_INFO, etc.) — show what we can.
        return {
          ok: true,
          data: {
            blockHash,
            stapleHash,
            date: blockDate,
            operationType: opTypeName,
            sender,
            receiver: null,
            amount: null,
            token: null,
            network,
            fetchedAt: new Date().toISOString(),
          },
        };
      }
    }

    return { ok: false, error: "VoteStaple contained no operations." };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return { ok: false, error: message };
  }
}

// ---------------------------------------------------------------------------
// Server Action: fetch the 10 most recent blocks for the home page table
// ---------------------------------------------------------------------------

export async function fetchLatestBlocks(
  network: Network = "test"
): Promise<FetchBlocksResult> {
  try {
    const results = await getClient(network).getHistory(null, {
      depth: 10,
      pageSize: 10,
    });

    if (results.length === 0) {
      return { ok: false, error: `No blocks found on the ${network} network.` };
    }

    const rows: BlockRow[] = [];

    for (const { voteStaple } of results) {
      const stapleHash = voteStaple.blocksHash.toString();

      // Detect SWAP: two SEND blocks in opposite directions in the same staple
      const sendBlocks = voteStaple.blocks.filter((b) =>
        b.operations.some((o) => o.type === 0)
      );
      const isSwap =
        sendBlocks.length >= 2 &&
        (() => {
          const [a, b] = sendBlocks;
          const opA = a.operations.find((o) => o.type === 0)!;
          const opB = b.operations.find((o) => o.type === 0)!;
          return opA.to?.toJSON() === b.account?.toJSON();
        })();

      // Pick the primary block to represent this staple in the list
      const primaryBlock =
        voteStaple.blocks.find((b) => b.operations.some((o) => o.type === 0)) ??
        voteStaple.blocks[0];

      if (!primaryBlock) continue;

      const blockHash = primaryBlock.hash?.toString() ?? "(unknown)";
      const blockDate =
        primaryBlock.date instanceof Date
          ? primaryBlock.date.toISOString()
          : String(primaryBlock.date);
      const accountAddr = primaryBlock.account?.toJSON() ?? "(unknown)";

      const sendOp = primaryBlock.operations.find((o) => o.type === 0);
      const recvOp = primaryBlock.operations.find((o) => o.type === 7);
      const op = sendOp ?? recvOp ?? primaryBlock.operations[0];

      let from = accountAddr;
      let to: string | null = null;
      let rawAmount: bigint | null = null;
      let tokenAddress: string | null = null;
      let opType: string;

      if (isSwap) {
        opType = "SWAP";
        from = accountAddr;
        to = sendOp?.to?.toJSON() ?? null;
        rawAmount = sendOp?.amount ?? null;
        tokenAddress = sendOp?.token?.toJSON?.() ?? null;
      } else if (sendOp) {
        opType = "SEND";
        from = accountAddr;
        to = sendOp.to?.toJSON() ?? null;
        rawAmount = sendOp.amount ?? null;
        tokenAddress = sendOp.token?.toJSON?.() ?? null;
      } else if (recvOp) {
        opType = "RECEIVE";
        from = recvOp.from?.toJSON() ?? accountAddr;
        to = accountAddr;
        rawAmount = recvOp.amount ?? null;
        tokenAddress = recvOp.token?.toJSON?.() ?? null;
      } else {
        opType = op ? (OP_TYPE_NAMES[op.type] ?? String(op.type)) : "UNKNOWN";
      }

      // Resolve token metadata (name + decimal places) from the network
      let tokenSymbol = "?";
      let amount: string | null = null;
      if (tokenAddress && rawAmount != null) {
        const meta = await getTokenMeta(tokenAddress, network);
        tokenSymbol = meta.symbol;
        amount = formatAmount(rawAmount, meta.decimals);
      }

      rows.push({
        blockHash,
        stapleHash,
        date: blockDate,
        operationType: opType,
        from,
        to,
        amount,
        tokenSymbol,
      });
    }

    return { ok: true, rows };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return { ok: false, error: message };
  }
}
