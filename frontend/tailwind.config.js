/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        eu: {
          blue: '#003399',
          'blue-dark': '#001f5e',
          'blue-light': '#1a4dc7',
          gold: '#FFCC00',
          'gold-dark': '#e6b800',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      }
    },
  },
  plugins: [],
};
