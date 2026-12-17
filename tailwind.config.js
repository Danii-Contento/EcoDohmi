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
        "terracota-tint": "#FDF2EB",
        "terracota-ink": "#552100",
        "soft-moss": "#EBF3E8",
        "muted-stone": "#596058",
      },
      fontFamily: {
        brand: ["var(--font-jakarta)", "system-ui", "sans-serif"],
        sans: ["var(--font-dm-sans)", "system-ui", "sans-serif"],
      },
      fontSize: {
        "display-price": ["28px", { lineHeight: "32px", letterSpacing: "-0.5px", fontWeight: "800" }],
        "headline-lg": ["22px", { lineHeight: "28px", letterSpacing: "-0.3px", fontWeight: "800" }],
        "headline-md": ["18px", { lineHeight: "24px", letterSpacing: "-0.2px", fontWeight: "700" }],
        "title-sm": ["15px", { lineHeight: "20px", letterSpacing: "-0.1px", fontWeight: "700" }],
        "body-md": ["14px", { lineHeight: "20px", fontWeight: "400" }],
        "body-sm": ["13px", { lineHeight: "18px", fontWeight: "500" }],
        "label-lg": ["14px", { lineHeight: "18px", fontWeight: "700" }],
        "label-sm": ["13px", { lineHeight: "16px", letterSpacing: "0.1px", fontWeight: "500" }],
      },
      boxShadow: {
        "card-soft": "0 4px 16px -4px rgba(31, 36, 33, 0.06)",
        "card-lift": "0 8px 24px -8px rgba(30, 77, 43, 0.12)",
      },
      transitionDuration: {
        "state-change": "150ms",
        "card-transition": "220ms",
      },
      transitionTimingFunction: {
        "state-change": "ease-out",
        "card-transition": "cubic-bezier(0.2, 0, 0, 1)",
      },
    },
  },
  plugins: [],
};
