"use client";

import { useStore } from "@/store/useStore";
import { formatAddress, getExplorerUrl } from "@/config/constants";

export function LaunchHistory() {
  const { launchHistory, clearHistory } = useStore();

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="card">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold">Launch History</h2>
            <p className="text-gray-400 text-sm">
              {launchHistory.length} tokens launched
            </p>
          </div>
          {launchHistory.length > 0 && (
            <button
              onClick={clearHistory}
              className="text-sm text-gray-500 hover:text-red-400 transition-colors"
            >
              Clear History
            </button>
          )}
        </div>
      </div>

      {/* History List */}
      {launchHistory.length === 0 ? (
        <div className="card text-center py-12">
          <div className="text-4xl mb-4">🚀</div>
          <h3 className="text-lg font-medium mb-2">No tokens launched yet</h3>
          <p className="text-gray-500">
            Your launched tokens will appear here. Go to the Launch tab to create your first token!
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {launchHistory.map((launch, index) => (
            <div
              key={`${launch.transactionHash}-${index}`}
              className="card hover:border-gray-700 transition-all"
            >
              <div className="flex flex-col md:flex-row md:items-center gap-4">
                {/* Status Icon */}
                <div
                  className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                    launch.success
                      ? "bg-green-500/20 text-green-400"
                      : "bg-red-500/20 text-red-400"
                  }`}
                >
                  {launch.success ? "✓" : "✗"}
                </div>

                {/* Details */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span
                      className={`w-2 h-2 rounded-full ${
                        launch.chain === "solana" ? "bg-purple-500" : "bg-blue-500"
                      }`}
                    />
                    <span className="text-sm text-gray-400 uppercase">
                      {launch.chain}
                    </span>
                    <span className="text-gray-700">•</span>
                    <span className="text-sm text-gray-500">
                      {formatDate(launch.timestamp)}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 text-sm">
                    <div>
                      <span className="text-gray-500">Token: </span>
                      <code className="text-primary-400">
                        {formatAddress(launch.tokenAddress, 8)}
                      </code>
                    </div>
                    <div>
                      <span className="text-gray-500">TX: </span>
                      <code className="text-gray-400">
                        {formatAddress(launch.transactionHash, 8)}
                      </code>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-2">
                  <a
                    href={launch.explorerUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-secondary text-sm py-2 px-4 flex items-center gap-2"
                  >
                    <svg
                      className="w-4 h-4"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                      />
                    </svg>
                    Explorer
                  </a>
                  <button
                    onClick={() => navigator.clipboard.writeText(launch.tokenAddress)}
                    className="btn-secondary text-sm py-2 px-4"
                    title="Copy address"
                  >
                    📋
                  </button>
                </div>
              </div>

              {/* Error message if failed */}
              {!launch.success && launch.error && (
                <div className="mt-3 p-3 bg-red-500/10 rounded-lg text-red-400 text-sm">
                  Error: {launch.error}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
