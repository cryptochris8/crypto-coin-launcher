// ============================================
// API ROUTE: /api/scan
// Triggers trend scanning and returns results
// ============================================

import { NextRequest, NextResponse } from "next/server";
import { TrendScanner } from "@/scanner";

export async function GET(request: NextRequest) {
  try {
    const scanner = new TrendScanner({
      newsApiKey: process.env.NEWS_API_KEY,
      claudeApiKey: process.env.CLAUDE_API_KEY,
    });

    const trends = await scanner.scanAll();

    return NextResponse.json({
      success: true,
      data: trends,
      count: trends.length,
      timestamp: new Date().toISOString(),
    });
  } catch (error: any) {
    console.error("Scan API error:", error);
    return NextResponse.json(
      {
        success: false,
        error: error.message || "Scan failed",
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  // POST can be used for custom scan parameters
  try {
    const body = await request.json();
    const { categories, minScore } = body;

    const scanner = new TrendScanner({
      newsApiKey: process.env.NEWS_API_KEY,
      claudeApiKey: process.env.CLAUDE_API_KEY,
    });

    let trends = await scanner.scanAll();

    // Filter by categories if specified
    if (categories && Array.isArray(categories)) {
      trends = trends.filter((t) => categories.includes(t.category));
    }

    // Filter by minimum score if specified
    if (minScore && typeof minScore === "number") {
      trends = trends.filter((t) => t.viralityScore >= minScore);
    }

    return NextResponse.json({
      success: true,
      data: trends,
      count: trends.length,
      timestamp: new Date().toISOString(),
    });
  } catch (error: any) {
    console.error("Scan API error:", error);
    return NextResponse.json(
      {
        success: false,
        error: error.message || "Scan failed",
      },
      { status: 500 }
    );
  }
}
