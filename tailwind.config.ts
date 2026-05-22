import type { Config } from "tailwindcss";

export default {
  darkMode: ["class"],
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        background: "#f6f8fb",
        foreground: "#101828",
        primary: {
          DEFAULT: "#155eef",
          foreground: "#ffffff",
          soft: "#eaf1ff",
        },
        border: "#d9e1ec",
        muted: {
          DEFAULT: "#667085",
          soft: "#eef2f7",
        },
        success: "#12b76a",
        warning: "#f79009",
        danger: "#f04438",
      },
      boxShadow: {
        soft: "0 12px 30px rgba(16, 24, 40, 0.08)",
        lift: "0 20px 45px rgba(21, 94, 239, 0.14)",
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      borderRadius: {
        app: "18px",
      },
      spacing: {
        13: "3.25rem",
      },
    },
  },
  plugins: [],
} satisfies Config;
