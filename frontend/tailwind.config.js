/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        luce: {
          yellow: '#FFDF00',   // Màu vàng áo mưa đặc trưng của Luce
          blue: '#1E3A8A',     // Màu xanh hành hương
          green: '#10B981',    // Hy vọng (Spes Non Confundit)
          orange: '#F97316',
          sky: '#38BDF8',
          sand: '#FDE68A',
        },
      },
      fontFamily: {
        comic: ['"Nunito"', '"Quicksand"', 'sans-serif'],
      },
      animation: {
        'bounce-slow': 'bounce 2s infinite',
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
    },
  },
  plugins: [],
}
