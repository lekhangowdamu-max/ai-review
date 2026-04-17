/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#eef8ff",
          100: "#d8eeff",
          200: "#b3dcff",
          300: "#7ec1ff",
          400: "#449eff",
          500: "#1976d2",
          600: "#155fb0",
          700: "#154e8d",
          800: "#174372",
          900: "#17385d"
        },
        accent: "#ff8a3d",
        surface: "#f5f7fb",
        ink: "#142033"
      },
      fontFamily: {
        sans: ["Poppins", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      boxShadow: {
        panel: "0 20px 60px rgba(20, 32, 51, 0.12)",
      },
      backgroundImage: {
        "hero-glow": "radial-gradient(circle at top left, rgba(25,118,210,0.22), transparent 40%), radial-gradient(circle at bottom right, rgba(255,138,61,0.2), transparent 30%)",
      },
    },
  },
  plugins: [],
};

