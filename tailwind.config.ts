import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: {
          950: "#08080A",
          900: "#0E0D10",
          800: "#151318",
          700: "#1E1B22",
          600: "#2A252F",
        },
        marigold: {
          DEFAULT: "#FF8A3D",
          400: "#FFA766",
          500: "#FF8A3D",
          600: "#E96F1F",
        },
        dusk: {
          DEFAULT: "#7C5CFF",
          400: "#9A82FF",
          600: "#5F3FE0",
        },
        bone: "#F3EFE7",
      },
      fontFamily: {
        display: ["var(--font-fraunces)", "serif"],
        body: ["var(--font-manrope)", "sans-serif"],
        mono: ["var(--font-ibm-plex-mono)", "monospace"],
      },
      backgroundImage: {
        "reel-strip":
          "repeating-linear-gradient(90deg, rgba(255,138,61,0.18) 0 2px, transparent 2px 26px)",
      },
    },
  },
  plugins: [],
};

export default config;
