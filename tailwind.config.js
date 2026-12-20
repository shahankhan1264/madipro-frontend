/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        // White + sky blue theme
        primary: {
          DEFAULT: "#0ea5e9", // sky-500
          dark: "#0284c7", // sky-600 (hover)
          light: "#e0f2fe", // sky-100
          soft: "#f0f9ff", // sky-50
        },
        secondary: "#0369a1", // sky-700
      },
    },
  },
  plugins: [],
};
