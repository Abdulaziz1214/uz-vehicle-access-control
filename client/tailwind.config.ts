import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        surface: '#09131f',
        granted: '#0c8f4d',
        denied: '#ba1f33',
        accent: '#f4b942'
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'sans-serif'],
        body: ['"Manrope"', 'sans-serif']
      },
      boxShadow: {
        panel: '0 20px 60px rgba(0, 0, 0, 0.25)'
      }
    }
  },
  plugins: []
} satisfies Config;
