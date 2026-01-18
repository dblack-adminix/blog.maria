/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      boxShadow: {
        soft: "0 10px 30px -20px rgba(15, 23, 42, 0.35)",
      },
    },
  },
  plugins: [],
};

