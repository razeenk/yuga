/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        canvas: '#0a0a0a',
        surface: '#17171a',
        'surface-black': '#000000',
        hairline: '#27272a',
        lime: {
          acid: '#80ff2c',
          hover: '#bef264',
          tint: '#141a0d',
          soft: '#c9f24a',
        },
        violet: {
          deep: '#721199',
          bright: '#a78bfa',
          tint: '#17142a',
        },
        ink: {
          primary: '#f4f4f5',
          muted: '#a1a1aa',
        },
      },
      fontFamily: {
        display: ['"Anybody"', '"Space Grotesk"', 'system-ui', 'sans-serif'],
        sans: ['"Space Grotesk"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      boxShadow: {
        'brutal': '6px 6px 0 0 #721199',
        'brutal-lg': '8px 8px 0 0 #721199',
        'brutal-sm': '3px 3px 0 0 #721199',
        'brutal-lime': '6px 6px 0 0 #80ff2c',
      },
      keyframes: {
        marquee: {
          '0%': { transform: 'translate3d(0, 0, 0)' },
          '100%': { transform: 'translate3d(-50%, 0, 0)' },
        },
        spinSlow: {
          '0%': { transform: 'rotate(0deg)' },
          '100%': { transform: 'rotate(360deg)' },
        },
      },
      animation: {
        marquee: 'marquee 32s linear infinite',
        'marquee-reverse': 'marquee 36s linear infinite reverse',
        'spin-slow': 'spinSlow 18s linear infinite',
      },
    },
  },
  plugins: [],
}
