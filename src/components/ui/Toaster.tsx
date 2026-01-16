"use client";

import { useStore } from "@/store/useStore";

export function Toaster() {
  const { toasts, removeToast } = useStore();

  const getToastStyles = (type: string) => {
    switch (type) {
      case "success":
        return "bg-green-500/20 border-green-500/50 text-green-400";
      case "error":
        return "bg-red-500/20 border-red-500/50 text-red-400";
      case "warning":
        return "bg-yellow-500/20 border-yellow-500/50 text-yellow-400";
      default:
        return "bg-blue-500/20 border-blue-500/50 text-blue-400";
    }
  };

  const getToastIcon = (type: string) => {
    switch (type) {
      case "success":
        return "✓";
      case "error":
        return "✗";
      case "warning":
        return "⚠";
      default:
        return "ℹ";
    }
  };

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`animate-fade-in p-4 rounded-lg border backdrop-blur-sm ${getToastStyles(
            toast.type
          )}`}
        >
          <div className="flex items-start gap-3">
            <span className="text-lg">{getToastIcon(toast.type)}</span>
            <div className="flex-1 min-w-0">
              <p className="font-medium">{toast.title}</p>
              {toast.message && (
                <p className="text-sm opacity-80 mt-1">{toast.message}</p>
              )}
            </div>
            <button
              onClick={() => removeToast(toast.id)}
              className="text-gray-500 hover:text-white transition-colors"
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
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
