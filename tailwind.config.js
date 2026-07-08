/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#f3ecfe',
          100: '#e4d3fd',
          200: '#c9a7fb',
          300: '#ad7bf8',
          400: '#8a4ff2',
          500: '#5E17EB',
          600: '#4d12c4',
          700: '#3c0e9c',
          800: '#2c0a75',
          900: '#1c0650',
        },
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 10px 40px -10px rgba(94, 23, 235, 0.15)',
        card: '0 4px 24px -4px rgba(0, 0, 0, 0.08)',
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
      },
      keyframes: {
        blob: {
          '0%, 100%': { transform: 'translate(0px, 0px) scale(1)' },
          '33%': { transform: 'translate(30px, -50px) scale(1.1)' },
          '66%': { transform: 'translate(-20px, 20px) scale(0.9)' },
        },
      },
      animation: {
        blob: 'blob 12s infinite ease-in-out',
      },
    },
  },
  plugins: [],
}
