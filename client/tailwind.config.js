/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx}", "./components/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#172B4D",
        muted: "#667085",
        brand: "#5B5CE2",
        canvas: "#F6F7FB",
      },
      boxShadow: {
        card: "0 12px 35px rgba(23, 43, 77, 0.07)",
      },
    },
  },
  plugins: [],
};
