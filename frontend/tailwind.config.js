/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          navy: { 50: '#F7F5F0', 100: '#F0EDE7', 200: '#E5E0D8', 300: '#CEC7BD', 400: '#A9A198', 500: '#817A72', 600: '#625D56', 700: '#46423D', 800: '#302D29', 900: '#211F1C', DEFAULT: '#211F1C' },
          coral: { 50: '#FFF2ED', 100: '#FFE3D9', 200: '#F8C4B5', 300: '#EBA18D', 400: '#DE7963', 500: '#C74934', 600: '#B63F2D', 700: '#913323' },
        },
      },
      boxShadow: { brand: '0 12px 32px -20px rgba(39, 31, 24, 0.34)' },
    },
  },
  plugins: [],
};
