import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: '#4F8BF9',
        secondary: '#68D4C7',
        accent: '#FFC561',
        success: '#60D394',
        warning: '#F7A440',
        'bg-light': '#F7F9FC',
        'bg-dark': '#0E1A2B',
      },
    },
  },
  plugins: [],
}
export default config
