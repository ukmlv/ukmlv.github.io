// @ts-check
import { defineConfig } from 'astro/config';

import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';
import icon from 'astro-icon';

// https://astro.build/config
export default defineConfig({
  site: 'https://kamilov.io',

  // /cv/ keeps working as on the al-folio site. A static build writes cv/index.html
  // with a meta refresh to the PDF (GitHub Pages has no server-side redirects).
  redirects: {
    '/cv/': '/assets/pdf/kamilov_cv.pdf',
  },

  // astro-icon inlines SVGs from the installed @iconify-json sets at build time (no CDN).
  integrations: [sitemap(), icon()],

  vite: {
    plugins: [tailwindcss()],
  },
});