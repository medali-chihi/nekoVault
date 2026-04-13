/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['DM Sans', 'system-ui', 'sans-serif'],
        display: ['Orbitron', 'system-ui', 'sans-serif'],
        jp: ['"Noto Sans JP"', 'sans-serif'],
      },
      colors: {
        neon: {
          pink: '#ff2d95',
          purple: '#bf5af2',
          cyan: '#00f5ff',
          violet: '#8b5cf6',
        },
        void: {
          950: '#050508',
          900: '#0c0a12',
          800: '#15101f',
          700: '#1f1630',
        },
      },
      boxShadow: {
        neon: '0 0 20px rgba(191, 90, 242, 0.35), 0 0 40px rgba(0, 245, 255, 0.12)',
        'neon-sm': '0 0 12px rgba(191, 90, 242, 0.25)',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'glow-pulse': {
          '0%, 100%': { opacity: '1', filter: 'drop-shadow(0 0 8px rgba(191,90,242,0.5))' },
          '50%': { opacity: '0.85', filter: 'drop-shadow(0 0 16px rgba(0,245,255,0.45))' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-6px)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.5s ease-out forwards',
        'glow-pulse': 'glow-pulse 3s ease-in-out infinite',
        float: 'float 4s ease-in-out infinite',
        shimmer: 'shimmer 2.5s linear infinite',
      },
      backgroundImage: {
        'grid-neon':
          'linear-gradient(rgba(139,92,246,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(139,92,246,0.03) 1px, transparent 1px)',
      },
    },
  },
  plugins: [],
}
