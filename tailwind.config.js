/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ['class', '[data-theme="dark"]'],
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['Anton', 'Impact', 'sans-serif'],
        sans: ['"Outfit Regular"', '"Cairo Regular"', '"Helvetica Neue"', 'Helvetica', 'Arial', 'sans-serif'],
        admin: ['"DM Sans"', 'Inter', '"Segoe UI"', 'Arial', 'sans-serif'],
      },
      colors: {
        skylark: {
          navy: '#0b2559',
          blue: '#1456f0',
          electric: '#3b76ff',
          amber: '#f5a01a',
          volt: '#d9f94b',
          ink: '#070d19',
          cardDark: '#10192b',
          cardLight: '#ffffff',
        },
      },
    },
  },
  plugins: [],
}
