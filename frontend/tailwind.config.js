/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Bricolage Grotesque"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        sans: ['"Instrument Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      colors: {
        background: 'rgb(var(--background-rgb) / <alpha-value>)',
        foreground: 'rgb(var(--foreground-rgb) / <alpha-value>)',
        card: 'rgb(var(--card-rgb) / <alpha-value>)',
        muted: 'rgb(var(--muted-rgb) / <alpha-value>)',
        border: 'rgb(var(--border-rgb) / <alpha-value>)',
        primary: 'rgb(var(--primary-rgb) / <alpha-value>)',
        secondary: 'rgb(var(--secondary-rgb) / <alpha-value>)',
        accent: 'rgb(var(--accent-rgb) / <alpha-value>)',
        brand: {
          navy: {
            50: '#F7F5F0',
            100: '#F0EDE7',
            200: '#E5E0D8',
            300: '#CEC7BD',
            400: '#A9A198',
            500: '#817A72',
            600: '#625D56',
            700: '#46423D',
            800: '#302D29',
            900: '#1B1917',
            DEFAULT: '#1B1917',
          },
          coral: {
            50: '#FFF2ED',
            100: '#FFE3D9',
            200: '#F8C4B5',
            300: '#EBA18D',
            400: '#FF725E',
            500: '#E65840',
            600: '#C9442E',
            700: '#9E3221',
          },
        },
      },
      boxShadow: {
        brand: 'var(--shadow-card)',
      },
    },
  },
  plugins: [],
};
