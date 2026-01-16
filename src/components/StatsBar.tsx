"use client";

import { useStore } from "@/store/useStore";
import { formatNumber } from "@/config/constants";

export function StatsBar() {
  const { launchHistory, trends } = useStore();

  const successfulLaunches = launchHistory.filter((l) => l.success).length;
  const solanaLaunches = launchHistory.filter((l) => l.chain === "solana").length;
  const baseLaunches = launchHistory.filter((l) => l.chain === "base").length;
  const activeTrends = trends.filter((t) => t.viralityScore >= 7).length;

  const stats = [
    {
      label: "Tokens Launched",
      value: successfulLaunches,
      icon: "🚀",
      color: "text-primary-400",
    },
    {
      label: "Solana Tokens",
      value: solanaLaunches,
      icon: "💜",
      color: "text-purple-400",
    },
    {
      label: "Base Tokens",
      value: baseLaunches,
      icon: "💙",
      color: "text-blue-400",
    },
    {
      label: "Hot Trends",
      value: activeTrends,
      icon: "🔥",
      color: "text-orange-400",
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {stats.map((stat) => (
        <div
          key={stat.label}
          className="bg-dark-200 rounded-xl p-4 border border-gray-800"
        >
          <div className="flex items-center gap-2 mb-1">
            <span>{stat.icon}</span>
            <span className="text-xs text-gray-500 uppercase tracking-wide">
              {stat.label}
            </span>
          </div>
          <p className={`text-2xl font-bold ${stat.color}`}>
            {formatNumber(stat.value)}
          </p>
        </div>
      ))}
    </div>
  );
}
