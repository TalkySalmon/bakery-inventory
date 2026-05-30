import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#fdf8f0",
          100: "#faefd8",
          200: "#f4d9a8",
          300: "#ecc070",
          400: "#e2a040",
          500: "#d4821e",
          600: "#b96715",
          700: "#974e13",
          800: "#7a3f16",
          900: "#643415",
        },
      },
    },
  },
  plugins: [],
};

export default config;
