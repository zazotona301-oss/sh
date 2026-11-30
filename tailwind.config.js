/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Cairo', 'system-ui', 'sans-serif'],
        classic: ['Amiri', 'Georgia', 'serif'],
      },
      boxShadow: {
        paper: '0 1px 2px rgba(15,23,42,.06), 0 12px 32px -12px rgba(15,23,42,.18)',
      },
    },
  },
  plugins: [],
};
