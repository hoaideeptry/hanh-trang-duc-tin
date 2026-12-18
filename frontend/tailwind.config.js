/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        luce: {
          yellow: '#FACC15',
          yellowDark: '#EAB308',
          blue: '#38BDF8',
          blueDark: '#0284C7',
          green: '#4ADE80',
          greenDark: '#16A34A',
          pink: '#FB7185',
          sand: '#FEF3C7',
          bg: '#FFFBEB',
        },
      },
      fontFamily: {
        title: ['"Baloo 2"', 'cursive', 'sans-serif'],
        body: ['"Quicksand"', 'sans-serif'],
      },
      boxShadow: {
        '3d-yellow': '0 4px 0 #CA8A04',
        '3d-blue': '0 4px 0 #0369A1',
        '3d-green': '0 4px 0 #15803D',
        '3d-amber': '0 4px 0 #D97706',
      },
      animation: {
        'bounce-gentle': 'bounceGentle 2s ease-in-out infinite',
        'float': 'float 3s ease-in-out infinite',
      },
      keyframes: {
        bounceGentle: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-6px)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' },
        },
      },
    },
  },
  plugins: [],
}
