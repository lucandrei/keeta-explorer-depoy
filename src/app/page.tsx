// Fetch live data on every request — never serve a stale cached page
export const dynamic = "force-dynamic";

import { fetchLatestBlocks } from "./actions";
import { HomeTabs } from "@/components/explorer/HomeTabs";

export default async function HomePage() {
  const initialBlocks = await fetchLatestBlocks("test");

  return (
    <main className="flex flex-1 flex-col">
      {/* Hero */}
      <div className="flex flex-col items-center gap-1 px-8 py-10 text-center">
        <h1 className="text-3xl font-bold" style={{ color: "var(--keeta-slate-1000)" }}>
          Keeta Explorer
        </h1>
        <p className="text-base font-medium" style={{ color: "var(--keeta-slate-600)" }}>
          Block explorer for the Keeta Network · testnet
        </p>
      </div>

      {/* Tabs section */}
      <HomeTabs initialBlocks={initialBlocks} network="test" />
    </main>
  );
}
