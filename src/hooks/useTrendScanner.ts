"use client";

import { useState, useCallback } from "react";
import { useStore } from "@/store/useStore";
import { Trend, TrendCategory } from "@/types";

interface ScanOptions {
  categories?: TrendCategory[];
  minScore?: number;
}

/**
 * Hook for interacting with the trend scanner
 */
export function useTrendScanner() {
  const { setTrends, setIsScanning, addToast } = useStore();
  const [error, setError] = useState<string | null>(null);

  const scan = useCallback(
    async (options?: ScanOptions) => {
      setIsScanning(true);
      setError(null);

      try {
        const response = await fetch("/api/scan", {
          method: options ? "POST" : "GET",
          headers: options ? { "Content-Type": "application/json" } : undefined,
          body: options ? JSON.stringify(options) : undefined,
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || "Scan failed");
        }

        const data = await response.json();

        if (data.success && data.data) {
          setTrends(data.data);
          addToast({
            type: "success",
            title: "Scan Complete",
            message: `Found ${data.count} potential trends`,
          });
          return data.data as Trend[];
        }

        throw new Error("Invalid response from scanner");
      } catch (err: any) {
        const errorMessage = err.message || "Failed to scan for trends";
        setError(errorMessage);
        addToast({
          type: "error",
          title: "Scan Failed",
          message: errorMessage,
        });
        return [];
      } finally {
        setIsScanning(false);
      }
    },
    [setTrends, setIsScanning, addToast]
  );

  return {
    scan,
    error,
  };
}
