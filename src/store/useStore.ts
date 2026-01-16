import { create } from "zustand";
import { persist } from "zustand/middleware";
import { Chain, Network, LaunchResult, Trend, Toast, WalletState } from "@/types";

// ----- Main Application Store -----
interface AppState {
  // Chain Selection
  selectedChain: Chain;
  selectedNetwork: Network;
  setChain: (chain: Chain) => void;
  setNetwork: (network: Network) => void;

  // Wallet State
  wallet: WalletState;
  setWallet: (wallet: Partial<WalletState>) => void;
  disconnectWallet: () => void;

  // Launch History
  launchHistory: LaunchResult[];
  addLaunch: (launch: LaunchResult) => void;
  clearHistory: () => void;

  // Trends
  trends: Trend[];
  setTrends: (trends: Trend[]) => void;
  addTrend: (trend: Trend) => void;
  removeTrend: (id: string) => void;

  // UI State
  toasts: Toast[];
  addToast: (toast: Omit<Toast, "id">) => void;
  removeToast: (id: string) => void;

  // Loading States
  isLaunching: boolean;
  setIsLaunching: (loading: boolean) => void;
  isScanning: boolean;
  setIsScanning: (scanning: boolean) => void;
}

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      // ----- Chain Selection -----
      selectedChain: "solana",
      selectedNetwork: "devnet", // Default to devnet for safety
      setChain: (chain) => set({ selectedChain: chain }),
      setNetwork: (network) => set({ selectedNetwork: network }),

      // ----- Wallet State -----
      wallet: {
        connected: false,
        address: null,
        chain: null,
        balance: null,
      },
      setWallet: (walletUpdate) =>
        set((state) => ({
          wallet: { ...state.wallet, ...walletUpdate },
        })),
      disconnectWallet: () =>
        set({
          wallet: {
            connected: false,
            address: null,
            chain: null,
            balance: null,
          },
        }),

      // ----- Launch History -----
      launchHistory: [],
      addLaunch: (launch) =>
        set((state) => ({
          launchHistory: [launch, ...state.launchHistory].slice(0, 50), // Keep last 50
        })),
      clearHistory: () => set({ launchHistory: [] }),

      // ----- Trends -----
      trends: [],
      setTrends: (trends) => set({ trends }),
      addTrend: (trend) =>
        set((state) => ({
          trends: [trend, ...state.trends].slice(0, 100),
        })),
      removeTrend: (id) =>
        set((state) => ({
          trends: state.trends.filter((t) => t.id !== id),
        })),

      // ----- Toasts -----
      toasts: [],
      addToast: (toast) => {
        const id = Math.random().toString(36).substring(7);
        set((state) => ({
          toasts: [...state.toasts, { ...toast, id }],
        }));
        // Auto remove after duration
        setTimeout(() => {
          get().removeToast(id);
        }, toast.duration || 5000);
      },
      removeToast: (id) =>
        set((state) => ({
          toasts: state.toasts.filter((t) => t.id !== id),
        })),

      // ----- Loading States -----
      isLaunching: false,
      setIsLaunching: (loading) => set({ isLaunching: loading }),
      isScanning: false,
      setIsScanning: (scanning) => set({ isScanning: scanning }),
    }),
    {
      name: "meme-coin-launcher-storage",
      partialize: (state) => ({
        selectedChain: state.selectedChain,
        selectedNetwork: state.selectedNetwork,
        launchHistory: state.launchHistory,
      }),
    }
  )
);

// ----- Selector Hooks -----
export const useChain = () => useStore((state) => state.selectedChain);
export const useNetwork = () => useStore((state) => state.selectedNetwork);
export const useWallet = () => useStore((state) => state.wallet);
export const useLaunchHistory = () => useStore((state) => state.launchHistory);
export const useTrends = () => useStore((state) => state.trends);
export const useToasts = () => useStore((state) => state.toasts);
