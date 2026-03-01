/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        midnight: "#0b0b14",
        surface: "#141428",
        "surface-light": "#1c1c36",
        accent: "#7c3aed",
        "accent-soft": "#a78bfa",
        "accent-glow": "#312e81",
      },
      boxShadow: {
        glow: "0 0 30px rgba(124,58,237,0.35)",
      },
    },
  },
  plugins: [],
}
