"use client";

import { useStore } from "@/store/useStore";
import { CHAIN_CONFIG } from "@/config/constants";
import { Chain, Network } from "@/types";

export function ChainSelector() {
  const {
    selectedChain,
    selectedNetwork,
    setChain,
    setNetwork,
    wallet,
    disconnectWallet,
  } = useStore();

  const handleChainChange = (chain: Chain) => {
    if (wallet.connected && wallet.chain !== chain) {
      disconnectWallet();
    }
    setChain(chain);
    // Reset to devnet when changing chains for safety
    setNetwork("devnet");
  };

  const handleNetworkChange = (network: Network) => {
    setNetwork(network);
  };

  return (
    <div className="card">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Chain Selection */}
        <div className="flex-1">
          <label className="label">Select Blockchain</label>
          <div className="flex gap-2">
            <button
              onClick={() => handleChainChange("solana")}
              className={`flex-1 py-3 px-4 rounded-lg font-medium transition-all flex items-center justify-center gap-2 ${
                selectedChain === "solana"
                  ? "bg-purple-600 text-white border-2 border-purple-400"
                  : "bg-dark-100 text-gray-400 border-2 border-transparent hover:border-gray-700"
              }`}
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                <path d="M17.927 6.267a.73.73 0 0 0-.516-.214H5.037a.365.365 0 0 0-.258.623l2.652 2.652a.73.73 0 0 0 .516.213h12.374a.365.365 0 0 0 .258-.623l-2.652-2.651zm0 11.252a.73.73 0 0 0-.516-.214H5.037a.365.365 0 0 0-.258.623l2.652 2.652a.73.73 0 0 0 .516.214h12.374a.365.365 0 0 0 .258-.623l-2.652-2.652zm0-5.626a.73.73 0 0 1 .516.213l2.652 2.652a.365.365 0 0 1-.258.623H8.463a.73.73 0 0 1-.516-.214L5.295 12.52a.365.365 0 0 1 .258-.623h12.374z"/>
              </svg>
              Solana
            </button>
            <button
              onClick={() => handleChainChange("base")}
              className={`flex-1 py-3 px-4 rounded-lg font-medium transition-all flex items-center justify-center gap-2 ${
                selectedChain === "base"
                  ? "bg-blue-600 text-white border-2 border-blue-400"
                  : "bg-dark-100 text-gray-400 border-2 border-transparent hover:border-gray-700"
              }`}
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                <circle cx="12" cy="12" r="10" />
              </svg>
              Base
            </button>
          </div>
        </div>

        {/* Network Selection */}
        <div className="flex-1">
          <label className="label">Network</label>
          <div className="flex gap-2">
            <button
              onClick={() => handleNetworkChange("devnet")}
              className={`flex-1 py-3 px-4 rounded-lg font-medium transition-all ${
                selectedNetwork === "devnet"
                  ? "bg-yellow-600 text-white border-2 border-yellow-400"
                  : "bg-dark-100 text-gray-400 border-2 border-transparent hover:border-gray-700"
              }`}
            >
              🧪 {selectedChain === "base" ? "Testnet" : "Devnet"}
            </button>
            <button
              onClick={() => handleNetworkChange("mainnet")}
              className={`flex-1 py-3 px-4 rounded-lg font-medium transition-all ${
                selectedNetwork === "mainnet"
                  ? "bg-green-600 text-white border-2 border-green-400"
                  : "bg-dark-100 text-gray-400 border-2 border-transparent hover:border-gray-700"
              }`}
            >
              🟢 Mainnet
            </button>
          </div>
          {selectedNetwork === "mainnet" && (
            <p className="text-yellow-500 text-xs mt-2">
              ⚠️ Mainnet uses real funds. Double-check everything before launching.
            </p>
          )}
        </div>

        {/* Estimated Cost */}
        <div className="md:text-right">
          <label className="label">Estimated Cost</label>
          <p className="text-2xl font-bold text-white">
            ~{CHAIN_CONFIG[selectedChain].estimatedFee}{" "}
            <span className="text-gray-400 text-sm">
              {CHAIN_CONFIG[selectedChain].symbol}
            </span>
          </p>
          <p className="text-xs text-gray-500">Gas fees only</p>
        </div>
      </div>
    </div>
  );
}
