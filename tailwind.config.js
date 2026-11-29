/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          'Plus Jakarta Sans',
          'Inter',
          'ui-sans-serif',
          'system-ui',
          '-apple-system',
          'BlinkMacSystemFont',
          'Segoe UI',
          'sans-serif',
        ],
        mono: [
          'JetBrains Mono',
          'ui-monospace',
          'SFMono-Regular',
          'Menlo',
          'Monaco',
          'Consolas',
          'monospace',
        ],
      },
      colors: {
        canvas: 'var(--bg)',
        card: 'var(--surface)',
        inset: 'var(--surface-2)',
        hairline: 'var(--border)',
        'hairline-strong': 'var(--border-strong)',
        ink: 'var(--text-1)',
        muted: 'var(--text-2)',
        faint: 'var(--text-3)',
        accent: {
          DEFAULT: 'var(--accent)',
          solid: 'var(--accent-solid)',
          soft: 'var(--accent-soft)',
          border: 'var(--accent-border)',
          contrast: 'var(--accent-contrast)',
        },
        success: {
          DEFAULT: 'var(--success)',
          soft: 'var(--success-soft)',
          border: 'var(--success-border)',
        },
        warn: {
          DEFAULT: 'var(--warn)',
          soft: 'var(--warn-soft)',
          border: 'var(--warn-border)',
        },
        danger: {
          DEFAULT: 'var(--danger)',
          soft: 'var(--danger-soft)',
          border: 'var(--danger-border)',
        },
      },
      borderRadius: {
        card: '16px',
        control: '12px',
      },
      maxWidth: {
        workspace: '960px',
      },
    },
  },
  plugins: [],
};
