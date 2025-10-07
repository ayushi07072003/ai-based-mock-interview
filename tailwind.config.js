/** @type {import('tailwindcss').Config} */
module.exports = {
  safelist: [
    // Colors
    { pattern: /^bg-/ },
    { pattern: /^text-/ },
    { pattern: /^border-/ },
    { pattern: /^ring-/ },
    // Spacing
    { pattern: /^(p|px|py|pt|pr|pb|pl)-/ },
    { pattern: /^(m|mx|my|mt|mr|mb|ml)-/ },
    // Sizing
    { pattern: /^(w|h|min-w|max-w|min-h|max-h)-/ },
    // Layout
    { pattern: /^(flex|grid|block|inline-flex|inline-block|hidden)$/ },
    // Borders, rounding, shadow
    { pattern: /^rounded-/ },
    { pattern: /^shadow-/ },
    { pattern: /^opacity-/ },
    // Variants (hover, focus, active, data-state, responsive)
    { pattern: /^(hover:|focus:|active:|disabled:|visited:)/ },
    { pattern: /^data-\[/ },
    { pattern: /^(sm:|md:|lg:|xl:|2xl:)/ },
  ],
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}', // Scans all relevant files in your src folder
  ],
  darkMode: 'class', // It's good practice to enable dark mode
  theme: {
    container: {
      center: true,
      padding: '2rem',
      screens: {
        '2xl': '1400px',
      },
    },
    extend: {
      colors: {
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))',
        },
        popover: {
          DEFAULT: 'hsl(var(--popover))',
          foreground: 'hsl(var(--popover-foreground))',
        },
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },
      <script src="https://cdn.tailwindcss.com"></script>      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
    },
  },
  plugins: [],
}

