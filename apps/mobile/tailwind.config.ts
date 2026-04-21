import type { Config } from 'tailwindcss';

// Design tokens from expense-pet.pen
export default {
  darkMode: 'class',
  content: ['./app/**/*.{js,jsx,ts,tsx}', './src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        accent: '#C67A52',
        'accent-soft': 'rgba(198,122,82,0.125)',
        page: '#FAF8F4',
        warm: '#F5F2EC',
        card: '#FFFFFF',
        line: '#E5E2DC',
        'line-strong': '#D0CCC4',
        ink: {
          DEFAULT: '#2C2C2C',
          2: '#6B6B6B',
          3: '#9A9A9A',
        },
        ok: '#5A9E6F',
        danger: '#C4574C',
        warn: '#D4A843',
      },
      borderRadius: {
        ep: '8px',
        'ep-md': '12px',
        'ep-lg': '16px',
        'ep-full': '36px',
      },
    },
  },
  plugins: [],
} satisfies Config;
