// Antronaut Tailwind config — generated from design tokens.
// DO NOT EDIT BY HAND. Regenerated each build from the active preset.
import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx,js,jsx,mdx}'],
  theme: {
    extend: {
      colors: {
        'primary': "var(--color-primary)",
        'accent': "var(--color-accent)",
        'bg': "var(--color-bg)",
        'fg': "var(--color-fg)",
        'muted': "var(--color-muted)",
        'border': "var(--color-border)",
        'success': "var(--color-success)",
        'warning': "var(--color-warning)",
        'danger': "var(--color-danger)"
      },
      borderRadius: {
        'sm': "var(--radius-sm)",
        'md': "var(--radius-md)",
        'lg': "var(--radius-lg)",
        'full': "var(--radius-full)"
      },
      fontFamily: {
        'sans': ["var(--font-sans)"],
        'serif': ["var(--font-serif)"],
        'mono': ["var(--font-mono)"]
      },
    },
  },
  plugins: [],
};

export default config;
