/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: "var(--bg)",
        panel: "var(--panel)",
        sunk: "var(--sunk)",
        fg: "var(--fg)",
        muted: "var(--muted)",
        line: "var(--line)",
        accent: {
          DEFAULT: "var(--accent)",
          soft: "var(--accent-soft)",
          hover: "var(--accent-hover)",
        },
        cambridge: {
          DEFAULT: "var(--cambridge)",
          soft: "var(--cambridge-soft)",
        },
        ground: "var(--ground)",
      },
      fontFamily: {
        serif: ["var(--font-serif)"],
        sans: ["var(--font-body)"],
        mono: ["var(--font-mono)"],
      },
    },
  },
  plugins: [],
};
