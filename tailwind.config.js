/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        rose:  { DEFAULT: '#C8748A', dark: '#8B3F52', light: '#F2D9E0' },
        gold:  { DEFAULT: '#C9A96E', light: '#F5ECD8' },
        noir:  { DEFAULT: '#100D14', mid: '#1C1622', soft: '#251E2C' },
        cream: '#F5EFE8',
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'serif'],
        sans:  ['"Jost"', 'sans-serif'],
      },
    },
  },
  plugins: [],
};