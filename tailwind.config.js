/** @type {import('tailwindcss').Config} */

// 色は src/index.css の CSS 変数から取る（ライトとダークで切り替わる）。
// 地と文字は無彩色、強調色はネイビー1つ。値はアプリの AppTheme に合わせている
const token = (name) => `rgb(var(--${name}) / <alpha-value>)`

export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: token('bg'),
        surface: token('surface'),
        muted: token('muted'),
        ink: {
          DEFAULT: token('ink'),
          2: token('ink-2'),
          3: token('ink-3'),
        },
        accent: {
          DEFAULT: token('accent'),
          on: token('on-accent'),
        },
      },
      fontFamily: {
        // 本文: 丸ゴシック。見出し: 明朝の太字（アプリと同じ）
        sans: ['"Zen Maru Gothic"', 'system-ui', 'sans-serif'],
        display: ['"Zen Old Mincho"', '"Hiragino Mincho ProN"', 'serif'],
      },
      fontSize: {
        display: ['clamp(2.125rem, 1.1rem + 4.2vw, 3.75rem)', { lineHeight: '1.32', letterSpacing: '0.01em' }],
        title: ['clamp(1.625rem, 1.15rem + 1.9vw, 2.375rem)', { lineHeight: '1.45', letterSpacing: '0.01em' }],
        body: ['1.0625rem', { lineHeight: '1.85' }],
        small: ['0.875rem', { lineHeight: '1.6' }],
      },
      borderRadius: {
        frame: '28px',
        widget: '22px',
      },
      transitionTimingFunction: {
        out: 'cubic-bezier(0.23, 1, 0.32, 1)',
      },
    },
  },
  plugins: [],
}
