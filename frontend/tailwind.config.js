/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        slx: {
          dark: '#002f34',
          teal: '#23e5db',
          yellow: '#ffce32',
          light: '#f0f0f0',
          gray: '#717171',
        }
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
