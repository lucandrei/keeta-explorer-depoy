# Keeta Explorer

A block explorer for the [Keeta Network](https://docs.keeta.com) built with Next.js.

---

## Setup

**Prerequisites:** Node.js 22+, pnpm 10+

```bash
# 1. Install dependencies
pnpm install

# 2. Copy the environment template and fill in any values
cp .env.example .env.local

# 3. Start the development server
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

```bash
# Build for production
pnpm build

# Run the production build locally
pnpm start

# Type-check
pnpm tsc --noEmit

# Lint
pnpm lint

# Format
pnpm prettier --write .
```

---

## Folder structure

```
src/
├── app/                        Next.js App Router pages
│   ├── page.tsx                Home — live stats, recent blocks
│   ├── block/[hash]/           Block detail
│   ├── account/[address]/      Account detail (balances, chain)
│   ├── transaction/[hash]/     Transaction (vote staple) detail
│   └── search/                 Universal search by hash or address
│
├── components/
│   ├── ui/                     shadcn/ui primitives (Button, Card, …)
│   └── explorer/               Domain components
│       ├── BlockCard.tsx       Compact block summary card
│       ├── TxRow.tsx           Single row in a transaction table
│       └── AddressBadge.tsx    Inline address display with truncation
│
├── lib/
│   ├── keeta/
│   │   └── client.ts           Keeta SDK singleton + typed helpers
│   └── utils/
│       └── index.ts            Formatting helpers (hashes, dates, amounts)
│
└── types/
    └── index.ts                Shared TypeScript types
```

---

## Environment variables

| Variable | Default | Description |
|---|---|---|
| `KEETA_NETWORK` | `test` | Network to connect to: `test`, `staging`, `main`, `dev` |

All Keeta SDK connection details (representative endpoints, etc.) are resolved
automatically from the network name. No RPC URL is needed.

---

## Decisions

_Append your architectural decisions here as the project evolves._

- **SDK network:** Defaulting to `"test"` via `KEETA_NETWORK`. Change to
  `"main"` in `.env.local` when you're ready to point at mainnet.
- **Read-only client:** `UserClient.fromNetwork(network, null)` — the `null`
  signer means the client cannot sign or submit transactions. Correct for an
  explorer.
- **Server-only SDK:** The Keeta SDK uses Node.js internals and is not
  browser-safe. All SDK calls live in Server Components or Route Handlers.
- **"Transaction" = VoteStaple:** In Keeta, what users call a "transaction" is
  a `VoteStaple` — a bundle of blocks confirmed together. The
  `/transaction/[hash]` route uses `getVoteStaple(hash)`.
