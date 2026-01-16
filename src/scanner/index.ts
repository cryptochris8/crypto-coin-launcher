// ============================================
// AI TREND SCANNER
// ============================================
// This module scans various sources for trending topics
// and uses AI to evaluate meme coin potential

import { Trend, TrendCategory, TrendSource, HistoricalEvent } from "@/types";

interface ScannerOptions {
  newsApiKey?: string;
  claudeApiKey?: string;
  twitterBearerToken?: string;
  redditClientId?: string;
  redditClientSecret?: string;
}

interface NewsArticle {
  title: string;
  description: string;
  source: { name: string };
  url: string;
  publishedAt: string;
}

// Historical events database (sample - expand as needed)
const HISTORICAL_EVENTS: HistoricalEvent[] = [
  { date: "01-01", title: "New Year's Day", description: "Start of the new year celebrations worldwide", category: "historical", significance: 9 },
  { date: "01-20", title: "Inauguration Day", description: "US Presidential Inauguration (every 4 years)", category: "politics", significance: 8 },
  { date: "02-02", title: "Groundhog Day", description: "Traditional weather prediction day", category: "entertainment", significance: 6 },
  { date: "02-14", title: "Valentine's Day", description: "Day of love and romance", category: "entertainment", significance: 8 },
  { date: "03-14", title: "Pi Day", description: "Celebration of mathematical constant Pi (3.14)", category: "technology", significance: 7 },
  { date: "03-17", title: "St. Patrick's Day", description: "Irish cultural celebration", category: "entertainment", significance: 8 },
  { date: "04-01", title: "April Fools Day", description: "Day of pranks and jokes", category: "meme", significance: 8 },
  { date: "04-20", title: "4/20", description: "Cannabis culture day, also Doge Day", category: "meme", significance: 9 },
  { date: "04-22", title: "Earth Day", description: "Environmental awareness day", category: "other", significance: 7 },
  { date: "05-04", title: "Star Wars Day", description: "May the 4th be with you", category: "entertainment", significance: 8 },
  { date: "05-05", title: "Cinco de Mayo", description: "Mexican heritage celebration", category: "entertainment", significance: 7 },
  { date: "07-04", title: "Independence Day (US)", description: "American Independence celebration", category: "politics", significance: 8 },
  { date: "07-20", title: "Moon Landing Anniversary", description: "Apollo 11 moon landing (1969)", category: "technology", significance: 8 },
  { date: "10-31", title: "Halloween", description: "Spooky season celebration", category: "entertainment", significance: 9 },
  { date: "11-05", title: "Guy Fawkes Day", description: "Remember remember the 5th of November", category: "meme", significance: 7 },
  { date: "12-25", title: "Christmas", description: "Christmas Day celebration", category: "entertainment", significance: 9 },
  { date: "12-31", title: "New Year's Eve", description: "End of year celebration", category: "entertainment", significance: 9 },
];

/**
 * Main trend scanner class
 */
export class TrendScanner {
  private options: ScannerOptions;

  constructor(options: ScannerOptions = {}) {
    this.options = {
      newsApiKey: options.newsApiKey || process.env.NEWS_API_KEY,
      claudeApiKey: options.claudeApiKey || process.env.CLAUDE_API_KEY,
      twitterBearerToken: options.twitterBearerToken || process.env.TWITTER_BEARER_TOKEN,
      redditClientId: options.redditClientId || process.env.REDDIT_CLIENT_ID,
      redditClientSecret: options.redditClientSecret || process.env.REDDIT_CLIENT_SECRET,
    };
  }

  /**
   * Scan all sources for trends
   */
  async scanAll(): Promise<Trend[]> {
    const trends: Trend[] = [];

    // Run all scans in parallel
    const [newsTrends, historicalTrends] = await Promise.all([
      this.scanNews(),
      this.scanHistoricalDates(),
      // this.scanTwitter(), // Uncomment when API is configured
      // this.scanReddit(),  // Uncomment when API is configured
    ]);

    trends.push(...newsTrends, ...historicalTrends);

    // Sort by virality score
    trends.sort((a, b) => b.viralityScore - a.viralityScore);

    return trends;
  }

  /**
   * Scan news APIs for trending stories
   */
  async scanNews(): Promise<Trend[]> {
    if (!this.options.newsApiKey) {
      console.warn("News API key not configured");
      return [];
    }

    try {
      const response = await fetch(
        `https://newsapi.org/v2/top-headlines?country=us&pageSize=20&apiKey=${this.options.newsApiKey}`
      );

      if (!response.ok) throw new Error("News API request failed");

      const data = await response.json();
      const articles: NewsArticle[] = data.articles || [];

      // Process articles into trends
      const trends: Trend[] = await Promise.all(
        articles.slice(0, 10).map(async (article) => {
          const analysis = await this.analyzeWithAI(article.title, article.description);

          return {
            id: this.generateId(),
            title: article.title,
            description: article.description || "",
            source: { type: "news" as const, name: article.source.name, url: article.url },
            timestamp: new Date(article.publishedAt),
            viralityScore: analysis.viralityScore,
            suggestedNames: analysis.suggestedNames,
            suggestedSymbols: analysis.suggestedSymbols,
            category: analysis.category,
            sentiment: analysis.sentiment,
          };
        })
      );

      return trends.filter((t) => t.viralityScore >= 5);
    } catch (error) {
      console.error("News scan error:", error);
      return [];
    }
  }

  /**
   * Scan for historical dates and anniversaries
   */
  async scanHistoricalDates(): Promise<Trend[]> {
    const today = new Date();
    const todayStr = `${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;

    // Get events for today and upcoming week
    const upcomingDays = 7;
    const relevantEvents: HistoricalEvent[] = [];

    for (let i = 0; i < upcomingDays; i++) {
      const checkDate = new Date(today);
      checkDate.setDate(checkDate.getDate() + i);
      const checkStr = `${String(checkDate.getMonth() + 1).padStart(2, "0")}-${String(checkDate.getDate()).padStart(2, "0")}`;

      const dayEvents = HISTORICAL_EVENTS.filter((e) => e.date === checkStr);
      relevantEvents.push(...dayEvents);
    }

    // Convert events to trends
    const trends: Trend[] = relevantEvents.map((event) => {
      const names = this.generateCoinNames(event.title);

      return {
        id: this.generateId(),
        title: event.title,
        description: event.description,
        source: { type: "historical" as const, name: "Calendar" },
        timestamp: new Date(),
        viralityScore: event.significance,
        suggestedNames: names.names,
        suggestedSymbols: names.symbols,
        category: event.category,
        sentiment: "positive" as const,
      };
    });

    return trends;
  }

  /**
   * Analyze content with AI for meme coin potential
   */
  private async analyzeWithAI(
    title: string,
    description: string
  ): Promise<{
    viralityScore: number;
    suggestedNames: string[];
    suggestedSymbols: string[];
    category: TrendCategory;
    sentiment: "positive" | "negative" | "neutral";
  }> {
    // If Claude API is configured, use it
    if (this.options.claudeApiKey) {
      try {
        const response = await fetch("https://api.anthropic.com/v1/messages", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-api-key": this.options.claudeApiKey,
            "anthropic-version": "2023-06-01",
          },
          body: JSON.stringify({
            model: "claude-3-haiku-20240307",
            max_tokens: 500,
            messages: [
              {
                role: "user",
                content: `Analyze this news for meme coin potential. Respond with JSON only.

Title: ${title}
Description: ${description}

Respond with this exact JSON structure:
{
  "viralityScore": 1-10,
  "suggestedNames": ["Name1", "Name2", "Name3"],
  "suggestedSymbols": ["SYM1", "SYM2", "SYM3"],
  "category": "politics|sports|entertainment|technology|finance|meme|other",
  "sentiment": "positive|negative|neutral"
}`,
              },
            ],
          }),
        });

        if (response.ok) {
          const data = await response.json();
          const content = data.content[0].text;
          const json = JSON.parse(content);
          return json;
        }
      } catch (error) {
        console.error("AI analysis error:", error);
      }
    }

    // Fallback: simple heuristic analysis
    return this.heuristicAnalysis(title, description);
  }

  /**
   * Simple heuristic analysis when AI is not available
   */
  private heuristicAnalysis(
    title: string,
    description: string
  ): {
    viralityScore: number;
    suggestedNames: string[];
    suggestedSymbols: string[];
    category: TrendCategory;
    sentiment: "positive" | "negative" | "neutral";
  } {
    const text = `${title} ${description}`.toLowerCase();

    // Determine category
    let category: TrendCategory = "other";
    if (/politic|president|congress|election|vote/i.test(text)) category = "politics";
    else if (/sport|game|team|player|win|championship/i.test(text)) category = "sports";
    else if (/movie|music|celebrity|actor|singer|entertainment/i.test(text)) category = "entertainment";
    else if (/tech|ai|crypto|blockchain|software|app/i.test(text)) category = "technology";
    else if (/market|stock|invest|money|bank|economy/i.test(text)) category = "finance";
    else if (/meme|viral|funny|joke/i.test(text)) category = "meme";

    // Calculate virality score
    let score = 5;
    if (/breaking|urgent|shocking/i.test(text)) score += 2;
    if (/elon|trump|biden|celebrity/i.test(text)) score += 2;
    if (/crypto|bitcoin|doge/i.test(text)) score += 1;

    // Generate names
    const names = this.generateCoinNames(title);

    // Determine sentiment
    let sentiment: "positive" | "negative" | "neutral" = "neutral";
    if (/win|success|great|amazing|breakthrough/i.test(text)) sentiment = "positive";
    if (/crash|fail|disaster|crisis|war/i.test(text)) sentiment = "negative";

    return {
      viralityScore: Math.min(score, 10),
      suggestedNames: names.names,
      suggestedSymbols: names.symbols,
      category,
      sentiment,
    };
  }

  /**
   * Generate coin names from a topic
   */
  private generateCoinNames(topic: string): { names: string[]; symbols: string[] } {
    // Extract key words
    const words = topic
      .replace(/[^a-zA-Z0-9 ]/g, "")
      .split(" ")
      .filter((w) => w.length > 2)
      .slice(0, 3);

    const baseName = words.join("");
    const names = [
      `${baseName}Coin`,
      `${baseName}Moon`,
      `${words[0] || "Meme"}Inu`,
    ];

    const symbols = words.map((w) => w.slice(0, 4).toUpperCase());

    return { names, symbols };
  }

  /**
   * Generate unique ID
   */
  private generateId(): string {
    return Math.random().toString(36).substring(2, 15);
  }
}

// Export singleton instance
export const scanner = new TrendScanner();

// CLI entry point
if (require.main === module) {
  (async () => {
    console.log("Starting trend scan...");
    const trends = await scanner.scanAll();
    console.log(`Found ${trends.length} trends:`);
    trends.forEach((t) => {
      console.log(`- [${t.viralityScore}/10] ${t.title}`);
      console.log(`  Suggested: ${t.suggestedNames.join(", ")}`);
    });
  })();
}
