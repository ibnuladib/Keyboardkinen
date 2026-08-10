import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class", ".dark"],
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: { DEFAULT: "#ece8e0", dark: "#2a2620" },
        ink: { DEFAULT: "#1a2620", dark: "#ece8e0" },
        mute: { DEFAULT: "#6b6f63", dark: "#9a988e" },
        rule: { DEFAULT: "#d4cec1", dark: "#4a453d" },
        forest: { DEFAULT: "#4a6e54", dark: "#6b8a73" },
        rust: { DEFAULT: "#a85d3a", dark: "#c87650" },
        amber: { DEFAULT: "#b85436", dark: "#d97550" },
      },
      fontFamily: {
        slab: ['"Roboto Slab"', "ui-serif", "Georgia", "serif"],
        sans: ['"Geist"', '"Inter"', "system-ui", "sans-serif"],
        mono: ['"Geist Mono"', '"JetBrains Mono"', "ui-monospace", "monospace"],
      },
      letterSpacing: {
        widish: "0.06em",
        wider2: "0.12em",
      },
    },
  },
  plugins: [],
};

export default config;