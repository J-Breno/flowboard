import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './src/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#eef6ff',
          100: '#d9e9ff',
          200: '#bcd7ff',
          300: '#8ebdff',
          400: '#5998ff',
          500: '#2f73ff',
          600: '#1a56eb',
          700: '#1342d6',
          800: '#1636ac',
          900: '#173287',
        },
      },
    },
  },
  plugins: [],
}
export default config