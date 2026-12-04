/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: '#0B0B0E',
          800: '#17171C',
          700: '#24242B',
          600: '#3A3A43',
        },
        cream: {
          DEFAULT: '#F7F4EE',
          50: '#FBF9F5',
          100: '#F2EDE4',
          200: '#E7E0D4',
          300: '#D8CFC0',
        },
        accent: {
          DEFAULT: '#E11D48',
          50: '#FFF1F3',
          100: '#FFE0E6',
          200: '#FFC2CE',
          600: '#E11D48',
          700: '#BE123C',
          800: '#9F1239',
        },
        brand: {
          50: '#eef2ff',
          100: '#e0e7ff',
          200: '#c7d2fe',
          300: '#a5b4fc',
          400: '#818cf8',
          500: '#6366f1',
          600: '#4f46e5',
          700: '#4338ca',
          800: '#3730a3',
          900: '#312e81',
          950: '#1e1b4b',
        },
      },
      fontFamily: {
        sans: [
          'Inter',
          'ui-sans-serif',
          'system-ui',
          '-apple-system',
          'BlinkMacSystemFont',
          '"Segoe UI"',
          'Roboto',
          'Oxygen',
          'Ubuntu',
          'Cantarell',
          'sans-serif',
        ],
        display: ['"Instrument Serif"', 'Georgia', 'Cambria', 'Times New Roman', 'serif'],
      },
      boxShadow: {
        soft: '0 20px 50px -24px rgba(11, 11, 14, 0.22)',
        lift: '0 32px 70px -28px rgba(11, 11, 14, 0.38)',
      },
      keyframes: {
        marquee: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(18px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        scaleUp: {
          '0%': { opacity: '0', transform: 'scale(0.96)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        marquee: 'marquee 36s linear infinite',
        'fade-up': 'fadeUp 0.6s ease-out both',
        float: 'float 6s ease-in-out infinite',
        'scale-up': 'scaleUp 0.2s ease-out both',
        'slide-up': 'slideUp 0.25s ease-out both',
      },
    },
  },
  plugins: [],
}
