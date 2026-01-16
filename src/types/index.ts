// ============================================
// CORE TYPES FOR MEME COIN LAUNCHER
// ============================================

export type Chain = "solana" | "base";

export type Network = "mainnet" | "devnet" | "testnet";

// ----- Coin Creation Types -----
export interface CoinMetadata {
  name: string;
  symbol: string;
  description: string;
  image: string; // IPFS URI
  externalUrl?: string;
  twitter?: string;
  telegram?: string;
  discord?: string;
  website?: string;
}

export interface CoinConfig {
  chain: Chain;
  network: Network;
  metadata: CoinMetadata;
  supply: {
    total: number;
    decimals: number;
  };
  // Solana specific
  mintAuthority?: string;
  freezeAuthority?: string | null;
  // EVM specific
  maxWalletPercent?: number;
  maxTxPercent?: number;
}

export interface LaunchResult {
  success: boolean;
  chain: Chain;
  tokenAddress: string;
  transactionHash: string;
  metadataUri: string;
  explorerUrl: string;
  timestamp: Date;
  error?: string;
}

// ----- Trend Scanner Types -----
export interface TrendSource {
  type: "news" | "twitter" | "reddit" | "historical";
  name: string;
  url?: string;
}

export interface Trend {
  id: string;
  title: string;
  description: string;
  source: TrendSource;
  timestamp: Date;
  viralityScore: number; // 1-10
  suggestedNames: string[];
  suggestedSymbols: string[];
  category: TrendCategory;
  sentiment: "positive" | "negative" | "neutral";
  imagePrompt?: string; // For AI image generation
}

export type TrendCategory =
  | "politics"
  | "sports"
  | "entertainment"
  | "technology"
  | "finance"
  | "meme"
  | "historical"
  | "other";

export interface HistoricalEvent {
  date: string; // MM-DD format
  year?: number;
  title: string;
  description: string;
  category: TrendCategory;
  significance: number; // 1-10
}

// ----- Wallet Types -----
export interface WalletState {
  connected: boolean;
  address: string | null;
  chain: Chain | null;
  balance: number | null;
}

// ----- UI State Types -----
export interface LaunchStep {
  id: number;
  title: string;
  status: "pending" | "active" | "completed" | "error";
  message?: string;
}

export interface Toast {
  id: string;
  type: "success" | "error" | "info" | "warning";
  title: string;
  message?: string;
  duration?: number;
}

// ----- API Response Types -----
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

export interface IPFSUploadResponse {
  success: boolean;
  ipfsHash: string;
  ipfsUri: string;
  gatewayUrl: string;
}

// ----- Scanner Config Types -----
export interface ScannerConfig {
  newsApiEnabled: boolean;
  twitterEnabled: boolean;
  redditEnabled: boolean;
  historicalEnabled: boolean;
  scanIntervalMinutes: number;
  minViralityScore: number;
  categories: TrendCategory[];
}
