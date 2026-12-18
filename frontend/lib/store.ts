import { create } from "zustand";
import { persist } from "zustand/middleware";

type AppState = {
  hydrated: boolean;
  loggedIn: boolean;
  dark: boolean;
  setLoggedIn: (loggedIn: boolean) => void;
  toggleDark: () => void;
};

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      hydrated: false,
      loggedIn: false,
      dark: true,
      setLoggedIn: (loggedIn) => set({ loggedIn }),
      toggleDark: () => set((state) => ({ dark: !state.dark })),
    }),
    {
      name: "kivi-app",
      // 새로고침해도 유지할 값은 로그인 여부만이다.
      partialize: (state) => ({ loggedIn: state.loggedIn }),
      // 서버 렌더링 화면과 어긋나지 않도록 브라우저에서 화면을 그린 뒤 불러온다.
      skipHydration: true,
      // 저장된 로그인 여부를 다 불러왔는지 표시한다.
      onRehydrateStorage: () => () => useAppStore.setState({ hydrated: true }),
    }
  )
);
