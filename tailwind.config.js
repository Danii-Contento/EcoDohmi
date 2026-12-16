/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: "class",
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        altiplano: "#1E4D2B",
        "altiplano-dark": "#163A20",
        terracota: "#D96B27",
        "terracota-dark": "#BE5B1D",
        crema: "#FAF7F2",
        arena: "#E6DFD3",
        carbon: "#1F2421",
        "carbon-muted": "#4A544E",
      },
      fontFamily: {
        brand: ["var(--font-jakarta)", "system-ui", "sans-serif"],
        sans: ["var(--font-dm-sans)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        "card-soft": "0 2px 10px -2px rgba(31, 36, 33, 0.06)",
        "card-lift": "0 8px 24px -8px rgba(30, 77, 43, 0.12)",
      },
    },
  },
  plugins: [],
};
