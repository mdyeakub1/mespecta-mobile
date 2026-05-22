import axios from "axios";
import { useAuthStore } from "@/stores/authStore";

export const API_BASE_URL = "https://api.mespecta.work";

export const http = axios.create({
  baseURL: API_BASE_URL,
  timeout: 20_000,
});

http.interceptors.request.use((config) => {
  const token = useAuthStore.getState().accessToken;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

http.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    const status = error.response?.status;

    if (status === 401 && !original?._retry) {
      original._retry = true;
      const refreshed = await useAuthStore.getState().refreshSession();
      if (refreshed) {
        original.headers.Authorization = `Bearer ${useAuthStore.getState().accessToken}`;
        return http(original);
      }
    }

    return Promise.reject(error);
  },
);
