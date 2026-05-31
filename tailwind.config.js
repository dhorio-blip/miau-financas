/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        surface: '#161616',
        card: '#1e1e1e',
        border: '#2a2a2a',
        dourado: '#c8a96e',
        teal: '#7eb8a4',
        verde: '#6fcf97',
        amarelo: '#f2c94c',
        vermelho: '#eb5757',
        texto: '#e8e4dc',
        muted: '#888888',
      },
      fontFamily: {
        serif: ['Playfair Display', 'Georgia', 'serif'],
        sans: ['DM Sans', 'system-ui', 'sans-serif'],
        mono: ['DM Mono', 'monospace'],
      },
    },
  },
  plugins: [],
}
