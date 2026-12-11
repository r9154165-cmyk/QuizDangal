/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        dangal: {
          bg: "#0b0a1f",
          surface: "#16143a",
          surface2: "#1f1b4d",
          border: "#2d2766",
          electric: "#3b82f6",
          violet: "#8b5cf6",
          gold: "#facc15",
        },
      },
      fontFamily: {
        display: ["'Poppins'", "system-ui", "sans-serif"],
      },
      boxShadow: {
        glow: "0 0 24px rgba(139,92,246,0.35)",
      },
    },
  },
  plugins: [],
};
