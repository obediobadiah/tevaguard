/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#4a822a",
          dark: "#235407",
          light: "#6ba748"
        },
        secondary: "#0f0021",
        background: "#f5f7f5",
        text: {
          DEFAULT: "#1a1a1a",
          light: "#5c5c5c"
        },
        border: "#e2e8f0",
        error: "#dc2626",
        warning: "#f59e0b",
        info: "#3b82f6",
        success: "#10b981"
      },
      boxShadow: {
        DEFAULT: '0 2px 4px rgba(0, 0, 0, 0.1)',
      },
      borderRadius: {
        DEFAULT: '4px',
      },
    },
    fontFamily: {
      sans: ['Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'Helvetica Neue', 'Arial', 'sans-serif'],
    },
  },
  plugins: [],
} 