import typography from '@tailwindcss/typography'

export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#0D0D0D',
        paper: '#F7F4EF',
        bone: '#EAE6DF',
        rust: '#C84B31',
        'rust-dark': '#A03A24',
        mist: '#8C8880',
        line: '#D8D4CE',
      },
      fontFamily: {
        serif: ['DM Serif Display', 'serif'],
        sans: ['DM Sans', 'sans-serif'],
      },
    },
  },
  plugins: [typography],
}