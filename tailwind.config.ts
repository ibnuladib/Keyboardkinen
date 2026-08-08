import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: "#fafafa",
        ink: "#0f0f0f",
        muted: "#6b6b6b",
        line: "#e5e5e5",
      },
    },
  },
  plugins: [],
};

export default config;
