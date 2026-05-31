/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Syne"', 'sans-serif'],
        body: ['"DM Sans"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      colors: {
        ink:   { DEFAULT: '#0D0D0D', 50: '#1a1a1a', 100: '#111111' },
        paper: { DEFAULT: '#F5F2EB', dark: '#EDE9DF' },
        node:  { DEFAULT: '#C8F135', dark: '#A8CC1A' },
        edge:  { DEFAULT: '#4A9EFF', dark: '#2B7FE0' },
        coral: { DEFAULT: '#FF6B4A', dark: '#E0502F' },
        mist:  { DEFAULT: '#8B8B8B', light: '#AFAFAF' },
      },
      animation: {
        'fade-up':    'fadeUp 0.4s ease forwards',
        'fade-in':    'fadeIn 0.3s ease forwards',
        'slide-in':   'slideIn 0.35s cubic-bezier(0.16,1,0.3,1) forwards',
        'pulse-slow': 'pulse 3s ease-in-out infinite',
      },
      keyframes: {
        fadeUp:  { from: { opacity: 0, transform: 'translateY(12px)' }, to: { opacity: 1, transform: 'translateY(0)' } },
        fadeIn:  { from: { opacity: 0 }, to: { opacity: 1 } },
        slideIn: { from: { opacity: 0, transform: 'translateX(20px)' }, to: { opacity: 1, transform: 'translateX(0)' } },
      },
    },
  },
  plugins: [],
}
