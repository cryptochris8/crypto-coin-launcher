"use client";

import { useState } from "react";
import { CoinLauncherForm } from "@/components/CoinLauncherForm";
import { TrendFeed } from "@/components/TrendFeed";
import { LaunchHistory } from "@/components/LaunchHistory";
import { ChainSelector } from "@/components/ChainSelector";
import { StatsBar } from "@/components/StatsBar";

export default function Home() {
  const [activeTab, setActiveTab] = useState<"launch" | "trends" | "history">(
    "launch"
  );

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Hero Section */}
      <div className="text-center py-8">
        <h1 className="text-4xl md:text-5xl font-bold mb-4">
          <span className="gradient-text">Meme Coin Launcher</span>
        </h1>
        <p className="text-gray-400 text-lg max-w-2xl mx-auto">
          Launch your meme coin on Solana or Base in under 60 seconds.
          AI-powered trend detection helps you catch the next viral moment.
        </p>
      </div>

      {/* Stats Bar */}
      <StatsBar />

      {/* Chain Selector */}
      <ChainSelector />

      {/* Tab Navigation */}
      <div className="flex justify-center gap-2">
        <button
          onClick={() => setActiveTab("launch")}
          className={`px-6 py-3 rounded-lg font-medium transition-all ${
            activeTab === "launch"
              ? "bg-primary-600 text-white"
              : "bg-dark-200 text-gray-400 hover:text-white"
          }`}
        >
          Launch Coin
        </button>
        <button
          onClick={() => setActiveTab("trends")}
          className={`px-6 py-3 rounded-lg font-medium transition-all ${
            activeTab === "trends"
              ? "bg-primary-600 text-white"
              : "bg-dark-200 text-gray-400 hover:text-white"
          }`}
        >
          Trend Scanner
        </button>
        <button
          onClick={() => setActiveTab("history")}
          className={`px-6 py-3 rounded-lg font-medium transition-all ${
            activeTab === "history"
              ? "bg-primary-600 text-white"
              : "bg-dark-200 text-gray-400 hover:text-white"
          }`}
        >
          Launch History
        </button>
      </div>

      {/* Tab Content */}
      <div className="animate-fade-in">
        {activeTab === "launch" && <CoinLauncherForm />}
        {activeTab === "trends" && <TrendFeed />}
        {activeTab === "history" && <LaunchHistory />}
      </div>
    </div>
  );
}
