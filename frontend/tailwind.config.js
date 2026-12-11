/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          navy: {
            50: '#F4F6F8',
            100: '#E8ECF1',
            200: '#D2DAE3',
            300: '#AEBBCC',
            400: '#7E91A8',
            500: '#5A6E84',
            600: '#3D5063',
            700: '#2A3B4D',
            800: '#1F2D3B',
            900: '#17212B',
            DEFAULT: '#17212B',
          },
          coral: {
            50: '#FFF3F0',
            100: '#FFE4DE',
            200: '#FFC8BC',
            300: '#FFA492',
            400: '#FF8874',
            500: '#FF725E',
            600: '#EE5D49',
            700: '#D14634',
          },
        },
      },
      boxShadow: {
        brand: '0 8px 24px -12px rgba(23, 33, 43, 0.25)',
      },
    },
  },
  plugins: [],
};
