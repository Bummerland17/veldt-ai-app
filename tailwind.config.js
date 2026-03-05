/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // Veldt brand palette — olive savanna meets warm gold
        veldt: {
          bg:       '#0f1a0e', // deep forest night
          surface:  '#1a2b18', // slightly lighter card bg
          elevated: '#243d21', // elevated surface
          border:   '#2e4f2a', // subtle border
          gold:     '#c9a84c', // primary accent / CTA
          'gold-light': '#e0c472',
          'gold-dim':   '#8a6f2e',
          olive:    '#6b8c4f', // secondary accent
          'olive-light': '#8aad68',
          text:     '#e8e4d8', // warm off-white body text
          'text-dim':   '#9e9a8e', // muted secondary text
          danger:   '#d9534f',
          success:  '#4caf7d',
        },
      },
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', 'Inter', 'Segoe UI', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      borderRadius: {
        xl: '16px',
        '2xl': '20px',
      },
      boxShadow: {
        card: '0 2px 12px rgba(0,0,0,0.4)',
        glow: '0 0 20px rgba(201,168,76,0.2)',
      },
    },
  },
  plugins: [],
}
