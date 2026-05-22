import { useAuthStore } from "@/stores/authStore";

export function useIsAdmin() {
  const role = useAuthStore((state) => state.user?.role);
  return role?.toLowerCase() === "admin";
}
