import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-mono)', 'monospace'],
      },
      colors: {
        // Royal Blue Primary
        primary: {
          50: '#eff6ff',
          100: '#dbeafe',
          200: '#bfdbfe',
          300: '#93c5fd',
          400: '#60a5fa',
          500: '#3b82f6',
          600: '#2563eb',
          700: '#1d4ed8',
          800: '#1e40af',
          900: '#1e3a8a',
          950: '#172554',
        },
        // Dark mode colors (proper scale - 950 is darkest)
        dark: {
          50: '#f8fafc',   // Lightest
          100: '#f1f5f9',  // Very light
          200: '#e2e8f0',  // Light
          300: '#cbd5e1',  // Light borders
          400: '#94a3b8',  // Muted
          500: '#64748b',  // Medium
          600: '#475569',  // Secondary text
          700: '#334155',  // Text
          800: '#1e293b',  // Dark text
          900: '#0f172a',  // Very dark
          950: '#030712',  // Darkest - near black
        },
        // Light royal blue backgrounds
        royal: {
          50: '#f0f5ff',   // Lightest - main bg
          100: '#e5edff',  // Card backgrounds
          200: '#d4e0ff',  // Hover states
          300: '#b8ccff',  // Borders
          400: '#93b4fe',  // Accents
          500: '#6b9bfe',  // Active states
        },
        // Accent Colors
        accent: {
          violet: '#8b5cf6',
          fuchsia: '#d946ef',
          cyan: '#0ea5e9',
          lime: '#22c55e',
          amber: '#f59e0b',
        },
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-in-out',
        'slide-up': 'slideUp 0.3s ease-out',
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'glow-pulse': 'glowPulse 4s ease-in-out infinite',
        'float': 'float 6s ease-in-out infinite',
        'shimmer': 'shimmer 2s linear infinite',
        'border-flow': 'borderFlow 4s linear infinite',
        'spin-slow': 'spin 8s linear infinite',
        'bounce-subtle': 'bounceSubtle 2s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        glowPulse: {
          '0%, 100%': { opacity: '0.4' },
          '50%': { opacity: '1' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-20px)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        borderFlow: {
          '0%': { backgroundPosition: '0% 50%' },
          '50%': { backgroundPosition: '100% 50%' },
          '100%': { backgroundPosition: '0% 50%' },
        },
        bounceSubtle: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-5px)' },
        },
      },
      spacing: {
        '18': '4.5rem',
        '88': '22rem',
        '112': '28rem',
        '128': '32rem',
      },
      borderRadius: {
        '4xl': '2rem',
        '5xl': '2.5rem',
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'gradient-conic': 'conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))',
      },
      boxShadow: {
        'glow-cyan': '0 0 60px -12px rgba(59, 130, 246, 0.3)',
        'glow-violet': '0 0 60px -12px rgba(139, 92, 246, 0.3)',
        'glow-fuchsia': '0 0 60px -12px rgba(217, 70, 239, 0.3)',
        'glow-sm': '0 0 20px -5px rgba(59, 130, 246, 0.25)',
        'inner-glow': 'inset 0 0 20px rgba(59, 130, 246, 0.1)',
        'light-card': '0 1px 3px rgba(0, 0, 0, 0.08), 0 4px 12px rgba(0, 0, 0, 0.05)',
        'light-card-hover': '0 4px 12px rgba(0, 0, 0, 0.1), 0 8px 24px rgba(59, 130, 246, 0.1)',
      },
    },
  },
  plugins: [],
}

export default config
