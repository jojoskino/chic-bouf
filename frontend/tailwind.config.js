/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: { DEFAULT: '#FF6B6B', light: '#FF8E8E', dark: '#E05555' },
        'bg-light': '#F8F9FA',
        'bg-dark': '#1A1A1A',
        'status-success': '#4CAF50',
        'status-warning': '#FF9800',
        'status-danger': '#F44336',
        sidebar: '#2D2D2D',
      },
      fontFamily: {
        display: ['Poppins', 'sans-serif'],
        body: ['Inter', 'sans-serif'],
      },
      minHeight: { touch: '44px' },
      minWidth: { touch: '44px' },
    },
  },
  plugins: [],
};
