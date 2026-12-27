/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        surface: {
          950: '#050814',
          900: '#080d1d',
          850: '#0d1428',
          800: '#121b33',
          700: '#1b2645',
        },
        accent: {
          indigo: '#6366f1',
          violet: '#8b5cf6',
          sky: '#38bdf8',
        },
      },
      backgroundImage: {
        'radial-aura':
          'radial-gradient(60% 45% at 50% 0%, rgba(99, 102, 241, 0.16) 0%, rgba(139, 92, 246, 0.08) 40%, rgba(5, 8, 20, 0) 100%)',
        'subtle-grid':
          'linear-gradient(to right, rgba(148, 163, 184, 0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(148, 163, 184, 0.04) 1px, transparent 1px)',
      },
      boxShadow: {
        glass: '0 8px 32px rgba(2, 6, 23, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.05)',
        glow: '0 0 0 1px rgba(99, 102, 241, 0.25), 0 12px 40px -12px rgba(99, 102, 241, 0.35)',
      },
    },
  },
  plugins: [],
};
