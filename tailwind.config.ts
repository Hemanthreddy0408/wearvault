import type { Config } from "tailwindcss";

// Palette: warm neutrals + charcoal, with a single accent (bottle green, the colour of
// a dyed-cotton selvedge). Contrast checked: muted on paper = 4.9:1, accent on paper = 7.6:1.
const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        paper: "#F7F4EE",
        sand: { 100: "#EEE8DE", 200: "#E2D9CA", 300: "#CFC3AF" },
        charcoal: { DEFAULT: "#2B2C2F", 700: "#45464A" },
        muted: "#6E695F",
        accent: { DEFAULT: "#1E5B4B", dark: "#174839", tint: "#DCE8E2" },
        danger: "#A33A2E",
      },
      fontFamily: {
        display: ["var(--font-display)", "Georgia", "serif"],
        sans: ["var(--font-body)", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
export default config;
