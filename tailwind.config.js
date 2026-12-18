/** @type {import('tailwindcss').Config} */
module.exports = {
  // Tailwind ei file-gulo scan kore shudhu use kora class gulo CSS-e rakhe.
  // JS-er moddhe jei class likha ache (card, order row) segulo-o scan hobe.
  content: ["./index.html", "./assets/js/**/*.js"],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Hind Siliguri"', "system-ui", "sans-serif"],
        display: ['"Baloo Da 2"', '"Hind Siliguri"', "sans-serif"],
      },
      colors: {
        brand: {
          50: "#f3fae6",
          100: "#e4f4c6",
          200: "#cdea98",
          500: "#4aa01f",
          600: "#2f8a1a",
          700: "#1f6f14",
          800: "#17580f",
          900: "#0f4309",
        },
        mango: {
          300: "#ffd84d",
          400: "#fbc21a",
          500: "#f6a800",
          600: "#ee8a0e",
        },
      },
      boxShadow: {
        card: "0 6px 18px rgba(60, 110, 20, 0.15)",
      },
    },
  },
  plugins: [],
};
