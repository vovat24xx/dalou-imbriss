module.exports = {
  content: ['./app/**/*.{js,jsx}', './components/**/*.{js,jsx}'],
  theme: { extend: {
    colors: { ink: '#0a0a0a', coal: '#1b1b1b', ash: '#2a2a2a', blood: '#8c1515', blood2: '#a51c1c' },
    fontFamily: { serif: ['var(--font-serif)', 'Georgia', 'serif'], sans: ['var(--font-sans)', 'system-ui', 'sans-serif'] },
  } },
  plugins: [],
};
