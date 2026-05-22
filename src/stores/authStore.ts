import { create } from "zustand";
import { persist } from "zustand/middleware";
import { authApi } from "@/api/endpoints";
import type { User } from "@/types";

type AuthState = {
  accessToken?: string;
  refreshToken?: string;
  user?: User;
  isHydrated: boolean;
  setHydrated: () => void;
  login: (usernameOrEmail: string, password: string) => Promise<void>;
  refreshSession: () => Promise<boolean>;
  logout: () => Promise<void>;
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      isHydrated: false,
      setHydrated: () => set({ isHydrated: true }),
      login: async (usernameOrEmail, password) => {
        const data = await authApi.login(usernameOrEmail, password);
        set({ accessToken: data.accessToken, refreshToken: data.refreshToken, user: data.user });
      },
      refreshSession: async () => {
        const refreshToken = get().refreshToken;
        if (!refreshToken) return false;
        try {
          const data = await authApi.refresh(refreshToken);
          set({ accessToken: data.accessToken, refreshToken: data.refreshToken, user: data.user });
          return true;
        } catch {
          set({ accessToken: undefined, refreshToken: undefined, user: undefined });
          return false;
        }
      },
      logout: async () => {
        try {
          const refreshToken = get().refreshToken;
          if (refreshToken) await authApi.logout(refreshToken);
        } finally {
          set({ accessToken: undefined, refreshToken: undefined, user: undefined });
        }
      },
    }),
    {
      name: "mespecta-auth",
      partialize: (state) => ({
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
        user: state.user,
      }),
      onRehydrateStorage: () => (state) => state?.setHydrated(),
    },
  ),
);
