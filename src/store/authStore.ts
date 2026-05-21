import { create } from "zustand";
import { persist } from "zustand/middleware";
import { mespectaApi } from "@/api/mespectaApi";
import type { User } from "@/types/domain";

interface AuthState {
  accessToken: string | null;
  refreshToken: string | null;
  user: User | null;
  isAuthenticated: boolean;
  login: (username: string, password: string, remember: boolean) => Promise<void>;
  refreshSession: () => Promise<boolean>;
  logout: () => Promise<void>;
  clearSession: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      accessToken: null,
      refreshToken: null,
      user: null,
      isAuthenticated: false,
      login: async (username, password) => {
        const response = await mespectaApi.login(username, password);
        set({
          accessToken: response.accessToken,
          refreshToken: response.refreshToken,
          user: response.user,
          isAuthenticated: true,
        });
      },
      refreshSession: async () => {
        if (!get().refreshToken) return false;
        try {
          const response = await mespectaApi.refresh(get().refreshToken);
          set({ accessToken: response.accessToken, refreshToken: response.refreshToken });
          return true;
        } catch {
          set({ accessToken: null, refreshToken: null, user: null, isAuthenticated: false });
          return false;
        }
      },
      logout: async () => {
        await mespectaApi.logout();
        set({ accessToken: null, refreshToken: null, user: null, isAuthenticated: false });
      },
      clearSession: () => {
        set({ accessToken: null, refreshToken: null, user: null, isAuthenticated: false });
      },
    }),
    {
      name: "mespecta-session",
      partialize: (state) => ({
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
    },
  ),
);
