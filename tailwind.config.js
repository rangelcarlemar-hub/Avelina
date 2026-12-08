/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        sandia: {
          DEFAULT: '#fb6f92',
          hover: '#f2577e',
          light: '#fde2e8',
        },
        palido: '#f9d6d5',
        marfil: '#fffafb',
        carbon: '#2b2d42',
        suave: '#5c5f73',
      },
      fontFamily: {
        display: ['Papyrus', 'fantasy', 'cursive'],
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 10px 30px -10px rgba(251, 111, 146, 0.16)',
        card: '0 6px 24px -8px rgba(43, 45, 66, 0.08)',
      },
      borderRadius: {
        boutique: '1.35rem',
      },
    },
  },
  plugins: [],
};
