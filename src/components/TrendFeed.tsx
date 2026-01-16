"use client";

import { useState } from "react";
import { useStore } from "@/store/useStore";
import { SCANNER_CONFIG } from "@/config/constants";
import { Trend, TrendCategory } from "@/types";

// Sample trends for demo purposes
const SAMPLE_TRENDS: Trend[] = [
  {
    id: "1",
    title: "SpaceX Starship Launch",
    description: "SpaceX successfully launches Starship on historic mission",
    source: { type: "news", name: "Reuters" },
    timestamp: new Date(),
    viralityScore: 9,
    suggestedNames: ["StarshipCoin", "SpaceXMoon", "ElonRocket"],
    suggestedSymbols: ["SHIP", "SPCX", "ELON"],
    category: "technology",
    sentiment: "positive",
  },
  {
    id: "2",
    title: "Super Bowl Sunday",
    description: "Annual Super Bowl championship game trending worldwide",
    source: { type: "historical", name: "Calendar" },
    timestamp: new Date(),
    viralityScore: 8,
    suggestedNames: ["SuperBowlCoin", "TouchdownToken", "NFLMeme"],
    suggestedSymbols: ["BOWL", "TD", "NFL"],
    category: "sports",
    sentiment: "positive",
  },
];

export function TrendFeed() {
  const { trends, setTrends, isScanning, setIsScanning, addToast } = useStore();
  const [selectedCategory, setSelectedCategory] = useState<TrendCategory | "all">("all");

  // Use sample trends if no real trends available
  const displayTrends = trends.length > 0 ? trends : SAMPLE_TRENDS;

  const filteredTrends = selectedCategory === "all"
    ? displayTrends
    : displayTrends.filter((t) => t.category === selectedCategory);

  const handleScan = async () => {
    setIsScanning(true);
    addToast({
      type: "info",
      title: "Scanning for trends...",
      message: "This may take a moment",
    });

    // Simulated scan - in production this calls the scanner API
    await new Promise((resolve) => setTimeout(resolve, 2000));

    setIsScanning(false);
    addToast({
      type: "success",
      title: "Scan complete",
      message: `Found ${displayTrends.length} potential trends`,
    });
  };

  const handleQuickLaunch = (trend: Trend) => {
    addToast({
      type: "info",
      title: "Quick Launch",
      message: `Pre-filling form with ${trend.suggestedNames[0]}`,
    });
    // In production, this would switch to launch tab and pre-fill the form
  };

  const getViralityColor = (score: number) => {
    if (score >= 8) return "text-red-400 bg-red-400/20";
    if (score >= 6) return "text-orange-400 bg-orange-400/20";
    return "text-yellow-400 bg-yellow-400/20";
  };

  const getCategoryEmoji = (category: TrendCategory) => {
    const cat = SCANNER_CONFIG.categories.find((c) => c.id === category);
    return cat?.emoji || "📌";
  };

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="card">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold">AI Trend Scanner</h2>
            <p className="text-gray-400 text-sm">
              Find trending topics before they become the next viral meme coin
            </p>
          </div>
          <button
            onClick={handleScan}
            disabled={isScanning}
            className="btn-primary flex items-center gap-2"
          >
            {isScanning ? (
              <>
                <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Scanning...
              </>
            ) : (
              <>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                Scan Now
              </>
            )}
          </button>
        </div>

        {/* Category Filters */}
        <div className="flex flex-wrap gap-2 mt-4">
          <button
            onClick={() => setSelectedCategory("all")}
            className={`px-3 py-1 rounded-full text-sm transition-all ${
              selectedCategory === "all"
                ? "bg-primary-600 text-white"
                : "bg-dark-100 text-gray-400 hover:bg-dark-300"
            }`}
          >
            All
          </button>
          {SCANNER_CONFIG.categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id as TrendCategory)}
              className={`px-3 py-1 rounded-full text-sm transition-all ${
                selectedCategory === cat.id
                  ? "bg-primary-600 text-white"
                  : "bg-dark-100 text-gray-400 hover:bg-dark-300"
              }`}
            >
              {cat.emoji} {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Trend Cards */}
      <div className="grid gap-4">
        {filteredTrends.length === 0 ? (
          <div className="card text-center py-12">
            <p className="text-gray-500">No trends found. Click "Scan Now" to search for trending topics.</p>
          </div>
        ) : (
          filteredTrends.map((trend) => (
            <div key={trend.id} className="card hover:border-gray-700 transition-all">
              <div className="flex flex-col md:flex-row md:items-start gap-4">
                {/* Virality Score */}
                <div className={`w-16 h-16 rounded-xl flex flex-col items-center justify-center ${getViralityColor(trend.viralityScore)}`}>
                  <span className="text-2xl font-bold">{trend.viralityScore}</span>
                  <span className="text-xs opacity-75">viral</span>
                </div>

                {/* Content */}
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span>{getCategoryEmoji(trend.category)}</span>
                    <span className="text-xs text-gray-500 uppercase">{trend.category}</span>
                    <span className="text-gray-700">•</span>
                    <span className="text-xs text-gray-500">{trend.source.name}</span>
                  </div>
                  <h3 className="text-lg font-bold mb-1">{trend.title}</h3>
                  <p className="text-gray-400 text-sm mb-3">{trend.description}</p>

                  {/* Suggested Names */}
                  <div className="flex flex-wrap gap-2">
                    <span className="text-xs text-gray-500">Suggested:</span>
                    {trend.suggestedNames.map((name, i) => (
                      <span
                        key={i}
                        className="px-2 py-1 bg-dark-100 rounded text-xs text-primary-400"
                      >
                        {name} (${trend.suggestedSymbols[i]})
                      </span>
                    ))}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex md:flex-col gap-2">
                  <button
                    onClick={() => handleQuickLaunch(trend)}
                    className="btn-primary text-sm py-2 px-4"
                  >
                    🚀 Quick Launch
                  </button>
                  <button className="btn-secondary text-sm py-2 px-4">
                    Save
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Info Box */}
      <div className="card bg-dark-100 border-primary-500/30">
        <div className="flex items-start gap-3">
          <span className="text-2xl">💡</span>
          <div>
            <h4 className="font-medium mb-1">How the Scanner Works</h4>
            <p className="text-gray-400 text-sm">
              The AI trend scanner monitors news APIs, social media, and historical calendars
              to identify potential meme coin opportunities. It analyzes sentiment, virality
              potential, and generates suggested token names. Configure your API keys in
              settings to enable live scanning.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
