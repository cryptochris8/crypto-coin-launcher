"use client";

import { useState } from "react";
import { useStore } from "@/store/useStore";
import { formatAddress } from "@/config/constants";

export function WalletConnectButton() {
  const { wallet, setWallet, disconnectWallet, selectedChain, addToast } = useStore();
  const [isConnecting, setIsConnecting] = useState(false);

  const getPhantomProvider = () => {
    // Check multiple possible locations for Phantom
    if (typeof window === "undefined") return null;

    // Method 1: Standard Phantom location
    if ((window as any).phantom?.solana?.isPhantom) {
      return (window as any).phantom.solana;
    }

    // Method 2: Direct solana object (older method)
    if ((window as any).solana?.isPhantom) {
      return (window as any).solana;
    }

    return null;
  };

  const connectSolanaWallet = async () => {
    try {
      // Check if Phantom is installed
      const phantom = getPhantomProvider();

      if (!phantom) {
        // Double-check after a brief delay (injection timing)
        await new Promise(resolve => setTimeout(resolve, 100));
        const phantomRetry = getPhantomProvider();

        if (!phantomRetry) {
          addToast({
            type: "error",
            title: "Phantom not found",
            message: "Please install Phantom wallet extension",
          });
          window.open("https://phantom.app/", "_blank");
          return;
        }
      }

      const provider = getPhantomProvider()!;

      // Request connection
      const response = await provider.connect();
      const address = response.publicKey.toString();

      setWallet({
        connected: true,
        address,
        chain: "solana",
        balance: null, // Will fetch separately
      });

      addToast({
        type: "success",
        title: "Wallet Connected",
        message: `Connected to ${formatAddress(address)}`,
      });
    } catch (error: any) {
      console.error("Solana wallet connection error:", error);

      // Handle user rejection
      if (error.code === 4001 || error.message?.includes("User rejected")) {
        addToast({
          type: "warning",
          title: "Connection Cancelled",
          message: "You rejected the connection request",
        });
      } else {
        addToast({
          type: "error",
          title: "Connection Failed",
          message: error.message || "Failed to connect wallet",
        });
      }
    }
  };

  const connectEVMWallet = async () => {
    try {
      const ethereum = (window as any).ethereum;

      if (!ethereum) {
        addToast({
          type: "error",
          title: "MetaMask not found",
          message: "Please install MetaMask wallet extension",
        });
        window.open("https://metamask.io/", "_blank");
        return;
      }

      const accounts = await ethereum.request({
        method: "eth_requestAccounts",
      });

      if (accounts.length === 0) {
        throw new Error("No accounts found");
      }

      const address = accounts[0];

      setWallet({
        connected: true,
        address,
        chain: "base",
        balance: null,
      });

      addToast({
        type: "success",
        title: "Wallet Connected",
        message: `Connected to ${formatAddress(address)}`,
      });
    } catch (error: any) {
      console.error("EVM wallet connection error:", error);
      addToast({
        type: "error",
        title: "Connection Failed",
        message: error.message || "Failed to connect wallet",
      });
    }
  };

  const handleConnect = async () => {
    setIsConnecting(true);
    try {
      if (selectedChain === "solana") {
        await connectSolanaWallet();
      } else {
        await connectEVMWallet();
      }
    } finally {
      setIsConnecting(false);
    }
  };

  const handleDisconnect = () => {
    disconnectWallet();
    addToast({
      type: "info",
      title: "Wallet Disconnected",
    });
  };

  if (wallet.connected && wallet.address) {
    return (
      <div className="flex items-center gap-2">
        <div className="bg-dark-100 px-4 py-2 rounded-lg border border-gray-700">
          <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${
              wallet.chain === "solana" ? "bg-purple-500" : "bg-blue-500"
            }`} />
            <span className="text-sm font-medium">
              {formatAddress(wallet.address, 4)}
            </span>
          </div>
        </div>
        <button
          onClick={handleDisconnect}
          className="p-2 text-gray-400 hover:text-red-400 transition-colors"
          title="Disconnect"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
          </svg>
        </button>
      </div>
    );
  }

  return (
    <button
      onClick={handleConnect}
      disabled={isConnecting}
      className="btn-primary flex items-center gap-2"
    >
      {isConnecting ? (
        <>
          <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
          Connecting...
        </>
      ) : (
        <>
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
          Connect Wallet
        </>
      )}
    </button>
  );
}
