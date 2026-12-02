/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Made Avenue"', 'Georgia', 'serif'],
        serif: ['"Made Avenue"', 'Georgia', 'serif'],
      },
      colors: {
        emerald: {
          950: "#0b2f22",
        },
      },
    },
  },
  plugins: [],
};
