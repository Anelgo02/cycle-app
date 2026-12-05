/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        'warm-ivory': '#FAF8F5',
        'crisp-white': '#FFFFFF',
        'warm-border': '#EAE4DC',
        'subtle-surface': '#F2F0ED',
        'charcoal': '#1F2421',
        'muted-ink': '#59605B',
        'terracotta': '#D96B52',
        'on-terracotta': '#3D0600',
        'terracotta-tint': '#FFEDE9',
        'terracotta-on-tint': '#611203',
        'terracotta-deep': '#9F402A',
        'sage-green': '#5E7A6A',
        'on-sage': '#FFFFFF',
        'sage-tint': '#ECF2EC',
        'sage-on-tint': '#1B3629',
        'sage-deep': '#324C3E',
        'error': '#BA1A1A',
        'on-error': '#FFFFFF'
      },
      borderRadius: {
        sm: '8px',
        DEFAULT: '12px',
        md: '16px',
        lg: '20px',
        xl: '24px',
        full: '9999px'
      },
      spacing: {
        'gutter-xs': '4px',
        'gutter-sm': '8px',
        'gutter-md': '12px',
        'gutter-lg': '20px',
        'gutter-xl': '24px',
        section: '32px',
        'page-margin': '20px'
      }
    }
  },
  plugins: [],
};
