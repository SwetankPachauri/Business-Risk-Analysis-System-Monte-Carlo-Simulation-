/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: "#0A0A0A",
        surface: {
          DEFAULT: "#111111",
          raised: "#161616",
          hover: "#1A1A1A",
        },
        border: {
          DEFAULT: "#1F1F1F",
          subtle: "#181818",
        },
        text: {
          primary: "#E8E8E8",
          secondary: "#8C8C8C",
          tertiary: "#5C5C5C",
        },
        accent: {
          DEFAULT: "#00E5FF",
          dim: "#00E5FF1A",
        },
        success: {
          DEFAULT: "#00FF88",
          dim: "#00FF881A",
        },
        warning: {
          DEFAULT: "#FFB020",
          dim: "#FFB0201A",
        },
        danger: {
          DEFAULT: "#FF4D4F",
          dim: "#FF4D4F1A",
        },
        // Inherited directly from the engine's own VisualizationEngine
        // palette -- Monte Carlo charts keep their original violet/amber
        // identity rather than borrowing the primary accent.
        mc: {
          violet: "#BF5AF2",
          amber: "#FFD60A",
        },
      },
      fontFamily: {
        sans: ["IBM Plex Sans", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ["IBM Plex Mono", "ui-monospace", "SFMono-Regular", "monospace"],
      },
      borderRadius: {
        sm: "2px",
        DEFAULT: "3px",
        md: "4px",
        lg: "6px",
      },
      fontSize: {
        "2xs": ["0.6875rem", { lineHeight: "1rem", letterSpacing: "0.03em" }],
      },
      boxShadow: {
        card: "0 0 0 1px #1F1F1F",
        glow: "0 0 24px -8px currentColor",
      },
    },
  },
  plugins: [],
};
