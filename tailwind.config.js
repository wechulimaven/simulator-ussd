/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#111827",
        canvas: "#f4f5f7",
        line: "#e6e7eb",
      },
      fontFamily: {
        sans: ["Plus Jakarta Sans", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "ui-monospace", "monospace"],
      },
      boxShadow: {
        phone: "0 24px 50px -24px rgba(17, 24, 39, 0.45)",
      },
    },
  },
  plugins: [],
};
