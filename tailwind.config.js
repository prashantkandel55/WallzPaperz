/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/renderer/index.html', './src/renderer/src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        lux: {
          base: 'var(--bg-base)',
          bg: 'var(--bg-primary)',
          'bg-2': 'var(--bg-secondary)',
          'bg-3': 'var(--bg-tertiary)',
          elevated: 'var(--bg-elevated)',
          overlay: 'var(--bg-overlay)',
          surface: 'var(--surface-card)',
          'surface-glass': 'var(--surface-glass)',
          border: 'var(--border-default)',
          'border-faint': 'var(--border-faint)',
          'border-hover': 'var(--border-hover)',
          'border-focus': 'var(--border-focus)',
          'border-active': 'var(--border-active)',
          accent: 'var(--accent-primary)',
          'accent-mid': 'var(--accent-mid)',
          'accent-light': 'var(--accent-light)',
          'accent-faint': 'var(--accent-light)',
          pink: 'var(--pink)',
          cyan: 'var(--cyan)',
          green: 'var(--green)',
          orange: 'var(--orange)',
          red: 'var(--red)',
          text: 'var(--text-primary)',
          'text-2': 'var(--text-secondary)',
          muted: 'var(--text-muted)',
          faint: 'var(--text-faint)'
        }
      },
      fontFamily: {
        display: ['Syne', 'system-ui', 'sans-serif'],
        sans: ['DM Sans', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'monospace']
      },
      fontSize: {
        'nav': ['13.5px', { lineHeight: '1.25', fontWeight: '500' }]
      },
      boxShadow: {
        card: '0 4px 24px rgba(0,0,0,0.45)',
        glow: '0 0 24px rgba(124, 110, 247, 0.28)',
        'glow-sm': '0 0 12px rgba(124, 110, 247, 0.2)',
        'card-ambient': '0 8px 32px rgba(80, 120, 255, 0.15)',
        modal: '0 25px 80px rgba(0,0,0,0.75)',
        lift: '0 16px 48px rgba(0,0,0,0.5)',
        nav: 'inset 2px 0 8px rgba(124, 110, 247, 0.35)'
      },
      transitionDuration: {
        lux: '200ms',
        lux2: '240ms'
      },
      transitionTimingFunction: {
        lux: 'cubic-bezier(0.34, 1.56, 0.64, 1)'
      }
    }
  },
  plugins: []
}
