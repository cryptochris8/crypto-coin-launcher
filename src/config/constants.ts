// ============================================
// APPLICATION CONSTANTS
// ============================================

import { Chain, Network } from "@/types";

// ----- Chain Configuration -----
export const CHAIN_CONFIG = {
  solana: {
    name: "Solana",
    symbol: "SOL",
    decimals: 9,
    defaultTokenDecimals: 9,
    networks: {
      mainnet: {
        rpcUrl: process.env.NEXT_PUBLIC_SOLANA_RPC_URL || "https://api.mainnet-beta.solana.com",
        explorerUrl: "https://solscan.io",
        name: "Mainnet Beta",
      },
      devnet: {
        rpcUrl: "https://api.devnet.solana.com",
        explorerUrl: "https://solscan.io/?cluster=devnet",
        name: "Devnet",
      },
    },
    estimatedFee: 0.01, // SOL
  },
  base: {
    name: "Base",
    symbol: "ETH",
    decimals: 18,
    defaultTokenDecimals: 18,
    chainId: {
      mainnet: 8453,
      testnet: 84532, // Base Sepolia
    },
    networks: {
      mainnet: {
        rpcUrl: process.env.NEXT_PUBLIC_BASE_RPC_URL || "https://mainnet.base.org",
        explorerUrl: "https://basescan.org",
        name: "Base Mainnet",
      },
      testnet: {
        rpcUrl: "https://sepolia.base.org",
        explorerUrl: "https://sepolia.basescan.org",
        name: "Base Sepolia",
      },
    },
    estimatedFee: 0.0005, // ETH
  },
} as const;

// ----- IPFS Configuration -----
export const IPFS_CONFIG = {
  gateway: process.env.NEXT_PUBLIC_PINATA_GATEWAY || "https://gateway.pinata.cloud/ipfs",
  maxFileSize: 10 * 1024 * 1024, // 10MB
  supportedImageTypes: ["image/png", "image/jpeg", "image/gif", "image/webp"],
};

// ----- Token Defaults -----
export const TOKEN_DEFAULTS = {
  solana: {
    supply: 1_000_000_000, // 1 billion
    decimals: 9,
  },
  base: {
    supply: 1_000_000_000, // 1 billion
    decimals: 18,
  },
};

// ----- Trend Scanner Configuration -----
export const SCANNER_CONFIG = {
  scanIntervalMinutes: 60,
  minViralityScore: 6,
  maxTrendsToStore: 100,
  categories: [
    { id: "politics", label: "Politics", emoji: "🏛️" },
    { id: "sports", label: "Sports", emoji: "⚽" },
    { id: "entertainment", label: "Entertainment", emoji: "🎬" },
    { id: "technology", label: "Technology", emoji: "💻" },
    { id: "finance", label: "Finance", emoji: "💰" },
    { id: "meme", label: "Memes", emoji: "😂" },
    { id: "historical", label: "Historical", emoji: "📜" },
  ],
};

// ----- UI Constants -----
export const LAUNCH_STEPS = [
  { id: 1, title: "Uploading Image to IPFS" },
  { id: 2, title: "Creating Metadata" },
  { id: 3, title: "Deploying Token" },
  { id: 4, title: "Confirming Transaction" },
];

// ----- Validation -----
export const VALIDATION = {
  name: {
    minLength: 2,
    maxLength: 32,
  },
  symbol: {
    minLength: 2,
    maxLength: 10,
  },
  description: {
    maxLength: 500,
  },
  supply: {
    min: 1,
    max: 1_000_000_000_000_000, // 1 quadrillion
  },
};

// ----- Helper Functions -----
export function getExplorerUrl(chain: Chain, network: Network, type: "token" | "tx", hash: string): string {
  const config = CHAIN_CONFIG[chain];
  const networkConfig = config.networks[network as keyof typeof config.networks];

  if (!networkConfig) return "#";

  if (chain === "solana") {
    const suffix = type === "token" ? `/token/${hash}` : `/tx/${hash}`;
    return `${networkConfig.explorerUrl}${suffix}`;
  } else {
    const suffix = type === "token" ? `/token/${hash}` : `/tx/${hash}`;
    return `${networkConfig.explorerUrl}${suffix}`;
  }
}

export function formatAddress(address: string, chars = 4): string {
  if (!address) return "";
  return `${address.slice(0, chars)}...${address.slice(-chars)}`;
}

export function formatNumber(num: number): string {
  if (num >= 1_000_000_000) {
    return (num / 1_000_000_000).toFixed(1) + "B";
  }
  if (num >= 1_000_000) {
    return (num / 1_000_000).toFixed(1) + "M";
  }
  if (num >= 1_000) {
    return (num / 1_000).toFixed(1) + "K";
  }
  return num.toString();
}
