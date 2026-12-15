// @ts-check
import { defineConfig } from 'astro/config';

import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';
import icon from 'astro-icon';

// https://astro.build/config
export default defineConfig({
  site: 'https://kamilov.io',

  // astro-icon inlines SVGs from the installed @iconify-json sets at build time (no CDN).
  integrations: [sitemap(), icon()],

  vite: {
    plugins: [tailwindcss()],
  },
});