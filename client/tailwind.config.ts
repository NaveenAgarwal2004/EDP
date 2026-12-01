import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#4F46E5', // indigo-600
          hover: '#4338CA',   // indigo-700
          light: '#EEF2FF',   // indigo-50
          ring: '#6366F1',    // indigo-500
        },
        surface: {
          DEFAULT: '#FFFFFF',
          hover: '#F1F5F9',
        },
        bg: '#F8FAFC',
        whatsapp: {
          DEFAULT: '#25D366',
          hover: '#1da851',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
    },
  },
  plugins: [],
} satisfies Config;
