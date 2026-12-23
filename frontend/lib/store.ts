import { create } from "zustand";
import { persist } from "zustand/middleware";

// office: Agent Office 화면만 쓸 수 있는 사용자, member: 일반 회원(관리자)
export type UserRole = "office" | "member";

type AppState = {
  hydrated: boolean;
  loggedIn: boolean;
  role: UserRole | null;
  accessToken: string | null;
  // 초대받은 팀원이 아직 캐릭터, 닉네임, 역할을 정하지 않았는지
  setupRequired: boolean;
  dark: boolean;
  setLoggedIn: (loggedIn: boolean) => void;
  setSession: (role: UserRole, accessToken: string, setupRequired: boolean) => void;
  completeSetup: () => void;
  toggleDark: () => void;
};

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      hydrated: false,
      loggedIn: false,
      role: null,
      accessToken: null,
      setupRequired: false,
      dark: true,
      // 로그아웃하면 역할과 토큰도 함께 지운다.
      setLoggedIn: (loggedIn) =>
        set(loggedIn ? { loggedIn } : { loggedIn, role: null, accessToken: null, setupRequired: false }),
      setSession: (role, accessToken, setupRequired) => set({ loggedIn: true, role, accessToken, setupRequired }),
      completeSetup: () => set({ setupRequired: false }),
      toggleDark: () => set((state) => ({ dark: !state.dark })),
    }),
    {
      name: "kivi-app",
      // 새로고침해도 유지할 값은 로그인 여부, 역할, 토큰, 초기 설정 필요 여부다.
      partialize: (state) => ({
        loggedIn: state.loggedIn,
        role: state.role,
        accessToken: state.accessToken,
        setupRequired: state.setupRequired,
      }),
      // 서버 렌더링 화면과 어긋나지 않도록 브라우저에서 화면을 그린 뒤 불러온다.
      skipHydration: true,
      // 저장된 로그인 여부를 다 불러왔는지 표시한다.
      onRehydrateStorage: () => () => useAppStore.setState({ hydrated: true }),
    }
  )
);
