import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Keeta SDK uses native Node.js modules (ws, bufferutil, utf-8-validate).
  // Telling Next.js not to bundle it keeps it running as a proper Node module.
  serverExternalPackages: ["@keetanetwork/keetanet-client"],
};

export default nextConfig;
