import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: "#ece8e0",
        ink: "#1a2620",
        mute: "#6b6f63",
        rule: "#d4cec1",
        forest: "#4a6e54",
        rust: "#a85d3a",
        amber: "#b85436",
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