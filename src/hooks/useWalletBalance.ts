"use client";

import { useState, useEffect } from "react";
import { useStore } from "@/store/useStore";
import { getSolanaBalance } from "@/lib/solana";
import { getBaseBalance } from "@/lib/base";

/**
 * Hook to fetch and track wallet balance
 */
export function useWalletBalance() {
  const { wallet, selectedChain, selectedNetwork, setWallet } = useStore();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchBalance = async () => {
    if (!wallet.connected || !wallet.address) return;

    setIsLoading(true);
    setError(null);

    try {
      let balance: number;

      if (selectedChain === "solana") {
        balance = await getSolanaBalance(wallet.address, selectedNetwork);
      } else {
        balance = await getBaseBalance(wallet.address, selectedNetwork);
      }

      setWallet({ balance });
    } catch (err: any) {
      setError(err.message || "Failed to fetch balance");
      console.error("Balance fetch error:", err);
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch balance when wallet connects or chain changes
  useEffect(() => {
    if (wallet.connected && wallet.address) {
      fetchBalance();
    }
  }, [wallet.connected, wallet.address, selectedChain, selectedNetwork]);

  return {
    balance: wallet.balance,
    isLoading,
    error,
    refetch: fetchBalance,
  };
}
