module.exports = {
  content: ['./app/**/*.{js,ts,jsx,tsx}', './lib/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-ui)', 'system-ui', '-apple-system', 'sans-serif'],
      },
      colors: {
        'cf-bg': '#0B0E14',
        'cf-card': '#1F2833',
        'cf-border': '#2A343F',
        'cf-text': '#E6E8EB',
        'cf-muted': '#9CA3AF',
        'cf-green': '#10B981',
        'cf-red': '#EF4444',
      },
      spacing: {
        'xs': '2px',
        'sm': '4px',
        'md': '6px',
        'lg': '8px',
        'xl': '12px',
        'base': '8px',
      },
    },
  },
  plugins: [],
};
