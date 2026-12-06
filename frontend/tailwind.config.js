/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        cyber: {
          bg: "#060814",
          panel: "rgba(13, 20, 38, 0.65)",
          border: "rgba(42, 60, 100, 0.4)",
          accent: "#00f0ff",      // Cyan neon
          success: "#00ff66",     // Green neon
          warning: "#ffaa00",     // Yellow neon
          danger: "#ff0055",      // Hot pink/red neon
          purple: "#9437ff",      // Tech purple
        }
      },
      boxShadow: {
        'glow-cyan': '0 0 15px rgba(0, 240, 255, 0.25)',
        'glow-success': '0 0 15px rgba(0, 255, 102, 0.25)',
        'glow-danger': '0 0 15px rgba(255, 0, 85, 0.25)',
        'glow-warning': '0 0 15px rgba(255, 170, 0, 0.25)',
        'glow-purple': '0 0 15px rgba(148, 55, 255, 0.25)',
      },
      fontFamily: {
        sans: ['Outfit', 'Inter', 'sans-serif'],
        mono: ['Fira Code', 'Courier New', 'monospace'],
      }
    },
  },
  plugins: [],
}
