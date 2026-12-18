/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        gov: {
          navy: '#0B2447',
          blue: '#19376D',
          royal: '#1E40AF',
          green: '#15803D',
          emerald: '#16A34A',
          mint: '#DCFCE7',
          saffron: '#EA580C',
          surface: '#F4F7FB',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        glass: '0 8px 32px rgba(11, 36, 71, 0.08)',
        gov: '0 10px 28px -6px rgba(11, 36, 71, 0.14)',
      },
    },
  },
  plugins: [],
};
