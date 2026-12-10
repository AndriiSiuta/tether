/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./apps/**/*.{html,ts}', './libs/**/*.{html,ts}'],
  theme: {
    extend: {
      colors: {
        'ui-high-emphasis': 'var(--color-ui-high-emphasis)',
        'ui-error': 'var(--color-ui-error)',
      },
    },
  },
};
