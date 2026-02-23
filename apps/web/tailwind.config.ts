import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: '#0b0f17',
        panel: '#131a26',
        border: '#243044',
        accent: '#8b5cf6',
      },
    },
  },
  plugins: [],
};

export default config;
