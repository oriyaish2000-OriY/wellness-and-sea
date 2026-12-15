import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './lib/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        bg: {
          DEFAULT: '#030f0f',
          card: '#0d2626',
          elevated: '#071a1a',
        },
        gold: {
          DEFAULT: '#0d6e6e',
          light: '#1a9090',
          dim: '#0a5252',
          muted: '#074040',
        },
        ink: {
          DEFAULT: '#e8f4f4',
          muted: '#9abcbc',
          faint: '#4a7a7a',
        },
        border: {
          DEFAULT: '#0f3333',
          strong: '#1a4a4a',
        },
        accent: {
          DEFAULT: '#e07a5f',
          2: '#c8944a',
        },
        status: {
          draft: '#1a4a4a',
          approved: '#0d6e6e',
          published: '#2d7a4f',
          failed: '#8b2a2a',
          'draft-text': '#6aacac',
          'approved-text': '#1a9090',
          'published-text': '#4ade80',
          'failed-text': '#f87171',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        serif: ['Georgia', 'Cambria', 'Times New Roman', 'serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      animation: {
        'fade-in': 'fadeIn 0.2s ease-in-out',
        'slide-up': 'slideUp 0.25s ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [],
}

export default config
