// postcss.config.mjs - CORRECT for v4
/** @type {import('postcss').ProcessOptions} */
const config = {
  plugins: {
    '@tailwindcss/postcss': {
      config: './tailwind.config.js'
    },
  },
};

export default config;