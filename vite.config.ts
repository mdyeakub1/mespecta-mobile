import path from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          react: ["react", "react-dom", "react-router-dom"],
          query: ["@tanstack/react-query", "axios", "zustand"],
          motion: ["framer-motion"],
          scanner: ["@zxing/browser", "qrcode.react"],
        },
      },
    },
  },
  server: {
    proxy: {
      "/api": {
        target: "https://api.mespecta.work",
        changeOrigin: true,
      },
    },
  },
});
