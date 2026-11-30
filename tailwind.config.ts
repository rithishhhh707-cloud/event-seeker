import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "#F8F7FC",
        ink: {
          DEFAULT: "#14112B",
          secondary: "#6B6880",
          muted: "#9CA3AF",
        },
        primary: {
          DEFAULT: "#6C3CF0",
          hover: "#5A2BD8",
          dark: "#5312D8",
          light: "#EFEAFE",
        },
        secondary: {
          DEFAULT: "#4F46E5",
          hover: "#4338CA",
          light: "#E0E7FF",
        },
        category: {
          hackathon: {
            text: "#6C3CF0",
            bg: "#EFEAFE",
            bar: "#6C3CF0",
          },
          workshop: {
            text: "#059669",
            bg: "#DDF7EC",
            bar: "#10B981",
          },
          symposium: {
            text: "#B45309",
            bg: "#FEF1D6",
            bar: "#F59E0B",
          },
          cultural: {
            text: "#E11D48",
            bg: "#FFE4E8",
            bar: "#F43F5E",
          },
          soldout: {
            text: "#6B7280",
            bg: "#F1F1F4",
            bar: "#9CA3AF",
          },
        },
      },
      fontFamily: {
        sans: ["var(--font-plus-jakarta)", "sans-serif"],
      },
      boxShadow: {
        card: "0 8px 30px rgba(20, 17, 43, 0.06)",
        "card-hover": "0 14px 38px rgba(20, 17, 43, 0.09)",
        pill: "0 4px 16px rgba(108, 60, 240, 0.2)",
        "pill-hover": "0 8px 24px rgba(108, 60, 240, 0.3)",
        modal: "0 20px 50px rgba(20, 17, 43, 0.15)",
      },
      borderRadius: {
        card: "20px",
      },
    },
  },
  plugins: [],
};

export default config;
