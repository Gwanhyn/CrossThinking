import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{vue,ts}"],
  theme: {
    extend: {
      colors: {
        brand: {
          blue: "#2563EB",
          amber: "#F59E0B",
          slate: "#0F172A",
          surface: "#F8FAFC"
        }
      },
      boxShadow: {
        panel: "0 24px 60px rgba(15, 23, 42, 0.10)"
      },
      keyframes: {
        "mode-shift": {
          "0%": { transform: "translateX(-120%)" },
          "100%": { transform: "translateX(120%)" }
        },
        "fade-rise": {
          "0%": { opacity: "0", transform: "translateY(12px)" },
          "100%": { opacity: "1", transform: "translateY(0)" }
        }
      },
      animation: {
        "mode-shift": "mode-shift 2.6s linear infinite",
        "fade-rise": "fade-rise 0.45s ease-out"
      }
    }
  },
  plugins: []
} satisfies Config;

