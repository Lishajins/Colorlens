/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        'playfair': ['"Playfair Display"', 'serif'],
        'dm-sans': ['"DM Sans"', 'sans-serif'],
        'dm-mono': ['"DM Mono"', 'monospace'],
      },
      colors: {
        'bg-primary': '#FFFFFF',
        'bg-secondary': '#F5F5F5',
        'text-primary': '#1A1A2E',
        'text-secondary': '#555555',
        'text-muted': '#888888',
        'border-color': '#E0E0E0',
        'accent': '#E94560',
        'success': '#2E7D32',
        'error': '#C62828',
      },
      maxWidth: {
        'content': '640px',
      },
      boxShadow: {
        'card': '0 2px 8px rgba(0,0,0,0.07)',
        'panel': '0 4px 24px rgba(0,0,0,0.10)',
      },
      borderRadius: {
        'card': '12px',
        'swatch': '8px',
      },
    },
  },
  plugins: [],
}
