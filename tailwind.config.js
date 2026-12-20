/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#F6F4FE',
          100: '#EDE9FD',
          200: '#DDD6FB',
          300: '#C4B5F7',
          400: '#9F86F2',
          500: '#6D48EA',
          600: '#532BE2', // Royal Violet primary
          700: '#431EC9',
          800: '#3517A3',
          900: '#170D45', // Midnight Indigo
          950: '#120937',
        },
        navy: {
          50: '#F6F4FE',
          100: '#EDE9FD',
          200: '#DDD6FB',
          300: '#C4B5F7',
          400: '#9F86F2',
          500: '#6D48EA',
          600: '#532BE2',
          700: '#431EC9',
          800: '#2A1878',
          900: '#170D45',
          950: '#120937',
        },
        gold: {
          50: '#FEF9E7',
          100: '#FDEFC3',
          400: '#F7C23C',
          500: '#F6B519',
          600: '#E09F0D',
          700: '#B47B08',
        }
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'card': '0 1px 3px 0 rgba(23, 13, 69, 0.05), 0 1px 2px 0 rgba(23, 13, 69, 0.03)',
        'card-hover': '0 12px 28px -6px rgba(83, 43, 226, 0.14), 0 6px 12px -4px rgba(23, 13, 69, 0.06)',
        'float': '0 20px 25px -5px rgba(23, 13, 69, 0.18), 0 8px 10px -6px rgba(23, 13, 69, 0.08)',
      }
    },
  },
  plugins: [],
};
