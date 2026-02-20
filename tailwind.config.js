/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#1E2B3DFF',
        secondary: '#5F8D4E',
        accent: '#E6B325',
        paper: '#F8F5F0',
        charcoal: '#2E2E2E',
        lightGray: '#E0E0E0',
      },
      fontFamily: {
        serif: ['Playfair Display', 'serif'],
        sans: ['Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
