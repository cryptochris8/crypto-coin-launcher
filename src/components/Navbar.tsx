"use client";

import { useState } from "react";
import { useStore } from "@/store/useStore";
import { formatAddress } from "@/config/constants";
import { WalletConnectButton } from "./WalletConnectButton";

export function Navbar() {
  const { selectedChain, selectedNetwork, wallet } = useStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <nav className="bg-dark-200 border-b border-gray-800 sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-primary-400 to-primary-600 rounded-lg flex items-center justify-center">
              <span className="text-xl">🚀</span>
            </div>
            <div className="hidden sm:block">
              <h1 className="font-bold text-lg">Meme Launcher</h1>
              <p className="text-xs text-gray-500">
                {selectedChain.toUpperCase()} • {selectedNetwork}
              </p>
            </div>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-6">
            <a
              href="#"
              className="text-gray-400 hover:text-white transition-colors"
            >
              Docs
            </a>
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-gray-400 hover:text-white transition-colors"
            >
              GitHub
            </a>

            {/* Network Badge */}
            <div className={`px-3 py-1 rounded-full text-xs font-medium ${
              selectedNetwork === "mainnet"
                ? "bg-green-500/20 text-green-400 border border-green-500/30"
                : "bg-yellow-500/20 text-yellow-400 border border-yellow-500/30"
            }`}>
              {selectedNetwork === "mainnet" ? "🟢 Mainnet" : "🟡 Testnet"}
            </div>

            {/* Wallet Button */}
            <WalletConnectButton />
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 text-gray-400 hover:text-white"
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              {mobileMenuOpen ? (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              ) : (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6h16M4 12h16M4 18h16"
                />
              )}
            </svg>
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden py-4 border-t border-gray-800">
            <div className="flex flex-col gap-4">
              <a href="#" className="text-gray-400 hover:text-white">
                Docs
              </a>
              <a href="https://github.com" className="text-gray-400 hover:text-white">
                GitHub
              </a>
              <div className="pt-2">
                <WalletConnectButton />
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
