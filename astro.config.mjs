// @ts-check
// Astro settings: the site address, the /cv/ redirect, and the build plugins.
// Most things a maintainer changes live in src/data/site.yml instead.
import { readFileSync } from "node:fs";
import { defineConfig } from "astro/config";
import { parse } from "yaml";

import tailwindcss from "@tailwindcss/vite";
import sitemap from "@astrojs/sitemap";
import icon from "astro-icon";

// The CV file name comes from src/data/site.yml (`cv`), which src/utils/site.ts
// checks in full; this only makes sure the redirect below has a target.
let cv;
try {
	({ cv } = parse(readFileSync("src/data/site.yml", "utf8")));
} catch (error) {
	throw new Error(`src/data/site.yml: ${error instanceof Error ? error.message : error}`);
}
if (typeof cv !== "string" || cv === "") {
	throw new Error('src/data/site.yml: "cv" is required: the file name of the CV in public/assets/pdf/');
}

// https://astro.build/config
export default defineConfig({
	// The public address; used for canonical URLs, link previews and the sitemap.
	// If the domain changes, update public/robots.txt too.
	site: "https://kamilov.io",

	// /cv/ keeps working as on the al-folio site. A static build writes cv/index.html
	// with a meta refresh to the PDF (GitHub Pages has no server-side redirects).
	redirects: {
		"/cv/": `/assets/pdf/${cv}`,
	},

	// astro-icon inlines SVGs from the installed @iconify-json sets at build time (no CDN).
	integrations: [sitemap(), icon()],

	vite: {
		plugins: [tailwindcss()],
	},
});
