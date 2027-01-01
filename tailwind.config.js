/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}', './app/**/*.tsx'],
  theme: {
    extend: {
      colors: {
        cream: {
          DEFAULT: '#F4EFE6',
          50: '#FBF8F2',
          100: '#F4EFE6',
          200: '#E9E1D2',
          300: '#DACDB8',
          400: '#C4B296',
          500: '#A89376',
        },
        amber: {
          DEFAULT: '#D4A574',
          50: '#FFF8EC',
          100: '#FFE8D1',
          200: '#FFD0A0',
          300: '#FFB36F',
          400: '#FF953E',
          500: '#FF770D',
          600: '#E06300',
          700: '#B4440F',
          800: '#882600',
          900: '#5C0700',
        },
        espresso: {
          DEFAULT: '#1A1412',
          950: '#120E0C',
          900: '#1A1412',
          800: '#241C18',
          700: '#332820',
          600: '#4A3A2E',
          500: '#6A5747',
          400: '#8E7A68',
          300: '#B7A695',
          200: '#D6C9BC',
          100: '#ECE4DA',
        },
        moss: {
          DEFAULT: '#2E3D2B',
          700: '#243122',
          600: '#3A4E36',
          500: '#4E6647',
          400: '#6F8A63',
          300: '#9EB593',
          200: '#C9D8C1',
          100: '#E4ECDF',
        },
        berry: {
          DEFAULT: '#9E2A45',
          700: '#7C1E35',
          600: '#8B243C',
          500: '#B23B58',
          400: '#CA5C77',
          300: '#E090A4',
          200: '#F1C5CF',
          100: '#F8E2E7',
        },
      },
      fontFamily: {
        serif: ['"Instrument Serif"', '"Playfair Display"', 'Georgia', 'serif'],
        display: ['"Playfair Display"', '"Instrument Serif"', 'Georgia', 'serif'],
        sans: ['Manrope', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        editorial: '0 30px 80px -40px rgba(26, 20, 18, 0.45)',
        soft: '0 18px 50px -24px rgba(26, 20, 18, 0.28)',
        card: '0 24px 60px -32px rgba(26, 20, 18, 0.35), inset 0 1px 0 0 rgba(255, 255, 255, 0.55)',
        'pill-berry': '0 14px 34px -14px rgba(158, 42, 69, 0.65)',
        'pill-dark': '0 14px 34px -14px rgba(26, 20, 18, 0.55)',
      },
      borderRadius: {
        '4xl': '2rem',
        '5xl': '2.75rem',
      },
      keyframes: {
        'radial-slow': {
          '0%, 100%': { transform: 'scale(1)', opacity: 1 },
          '50%': { transform: 'scale(1.2)', opacity: 0.85 },
        },
        marquee: {
          '0%': { transform: 'translate3d(0, 0, 0)' },
          '100%': { transform: 'translate3d(-50%, 0, 0)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-12px)' },
        },
        'float-slow': {
          '0%, 100%': { transform: 'translateY(0) rotate(-2deg)' },
          '50%': { transform: 'translateY(-18px) rotate(2deg)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '200% 0' },
          '100%': { backgroundPosition: '-200% 0' },
        },
        'spin-slow': {
          to: { transform: 'rotate(360deg)' },
        },
        'pulse-soft': {
          '0%, 100%': { opacity: '0.55', transform: 'scale(1)' },
          '50%': { opacity: '0.85', transform: 'scale(1.06)' },
        },
      },
      animation: {
        'radial-slow': 'radial-slow 4s ease-in-out infinite',
        marquee: 'marquee 38s linear infinite',
        'marquee-slow': 'marquee 62s linear infinite',
        float: 'float 6s ease-in-out infinite',
        'float-slow': 'float-slow 9s ease-in-out infinite',
        shimmer: 'shimmer 3.2s linear infinite',
        'spin-slow': 'spin-slow 22s linear infinite',
        'pulse-soft': 'pulse-soft 7s ease-in-out infinite',
      },
      transitionTimingFunction: {
        silk: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
    },
  },
  plugins: [],
};
