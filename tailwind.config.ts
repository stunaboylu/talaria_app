import type { Config } from "tailwindcss";

/**
 * Talaria Tailwind teması — CSS değişkenlerine (globals.css) bağlı.
 * Renkler brand-tokens.json'dan; spacing/radius "8 sistemi".
 */
const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{ts,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        background: "var(--color-background)",
        surface: "var(--color-surface)",
        "surface-2": "var(--color-surface-2)",
        primary: "var(--color-primary)",
        accent: "var(--color-accent)",
        secondary: "var(--color-secondary)",
        text: "var(--color-text)",
        muted: "var(--color-muted)",
        border: "var(--color-border)",
        "on-primary": "var(--color-on-primary)",
      },
      fontFamily: {
        display: ["var(--font-playfair)", "Georgia", "serif"],
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
      },
      // 8 sistemi — 8px tabanlı
      spacing: {
        "1": "4px", "2": "8px", "3": "16px", "4": "24px",
        "5": "32px", "6": "40px", "7": "48px", "8": "64px", "9": "80px",
      },
      borderRadius: { button: "8px", card: "16px", pill: "999px" },
      boxShadow: {
        ring: "0 0 0 1px rgba(212,175,55,0.25)",
        glow: "0 0 24px rgba(212,175,55,0.12)",
      },
      fontSize: {
        xs: "12px", sm: "14px", base: "16px", lg: "20px", xl: "25px",
        "2xl": "31px", "3xl": "39px", "4xl": "49px", "5xl": "61px",
      },
    },
  },
  plugins: [],
};

export default config;
