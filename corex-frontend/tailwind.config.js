/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,jsx}"
  ],
  theme: {
    extend: {
      colors: {
        bg: "#f8fafc",        // page background
        card: "#ffffff",     // white cards
        primary: "#10B981",  // green accent
        text: "#020617",
        muted: "#64748b"
      }
    }

  },
  plugins: []
};
