/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        mos: {
          ink: '#111827',
          paper: '#FAF6EC',
          surface: '#FFFFFF',
          line: '#E6DFCC',
          terracota: '#C2562E',
          ambar: '#F0B93B',
          verde: '#2F855A',
          piedra: '#D9D2BF',
        },
      },
      fontFamily: {
        display: ['"Fraunces"', 'Georgia', 'serif'],
        serif: ['"Fraunces"', 'Georgia', 'serif'],
        sans: ['"Inter"', 'system-ui', 'sans-serif'],
        ui: ['"Inter"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      borderRadius: {
        module: '16px',
        tile: '8px',
        pill: '9999px',
      },
      maxWidth: {
        bento: '1152px',
      },
    },
  },
  plugins: [],
};
