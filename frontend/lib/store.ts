import { create } from "zustand";

type AppState = {
  loggedIn: boolean;
  dark: boolean;
  setLoggedIn: (loggedIn: boolean) => void;
  toggleDark: () => void;
};

export const useAppStore = create<AppState>((set) => ({
  loggedIn: false,
  dark: true,
  setLoggedIn: (loggedIn) => set({ loggedIn }),
  toggleDark: () => set((state) => ({ dark: !state.dark })),
}));
