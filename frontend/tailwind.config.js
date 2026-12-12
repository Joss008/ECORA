/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ecora: {
          forest: 'rgb(var(--ecora-forest-rgb) / <alpha-value>)',
          primary: 'rgb(var(--ecora-primary-rgb) / <alpha-value>)',
          primaryHover: 'rgb(var(--ecora-primary-hover-rgb) / <alpha-value>)',
          accent: 'rgb(var(--ecora-accent-rgb) / <alpha-value>)',
          mint: 'rgb(var(--ecora-mint-rgb) / <alpha-value>)',
          mintBorder: 'rgb(var(--ecora-mint-border-rgb) / <alpha-value>)',
          white: 'rgb(var(--ecora-surface-rgb) / <alpha-value>)',
          ink: 'rgb(var(--ecora-ink-rgb) / <alpha-value>)',
          muted: 'rgb(var(--ecora-muted-rgb) / <alpha-value>)',
          canvas: 'rgb(var(--ecora-canvas-rgb) / <alpha-value>)',
          border: 'rgb(var(--ecora-border-rgb) / <alpha-value>)',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
    },
  },
  plugins: [],
};
