export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'Segoe UI', 'Arial', 'sans-serif'],
      },
      colors: {
        instelec: {
          navy: '#12325f',
          blue: '#1f6fbf',
          gold: '#d79b2b',
          ink: '#1f2937',
          soft: '#f4f7fb',
        },
      },
      boxShadow: {
        panel: '0 8px 24px rgba(18, 50, 95, 0.08)',
      },
    },
  },
  plugins: [],
};
