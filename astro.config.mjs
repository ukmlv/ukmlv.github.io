// @ts-check
// Astro settings: the site address, the /cv/ redirect and redirects from old
// al-folio addresses (src/redirects.mjs), the build plugins (sitemap,
// icons, blog files, search index), and how Markdown is rendered (math, image
// captions, code highlighting).
// Most things a maintainer changes live in src/data/site.yml instead.
import { readFileSync } from "node:fs";
import { defineConfig } from "astro/config";
import { parse } from "yaml";

import tailwindcss from "@tailwindcss/vite";
import sitemap from "@astrojs/sitemap";
import icon from "astro-icon";
import { satteri } from "@astrojs/markdown-satteri";
import githubLight from "@shikijs/themes/github-light-default";
import githubDark from "@shikijs/themes/github-dark-default";
import { figureCaptions, katexMath } from "./src/markdown/plugins.mjs";
import { blogAssets } from "./src/integrations/blog-assets.mjs";
import { searchIndex } from "./src/integrations/search-index.mjs";
import { oldSiteRedirects } from "./src/redirects.mjs";
import { sitemapAlias } from "./src/integrations/sitemap-alias.mjs";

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

	// /cv/ keeps working as on the al-folio site, and old al-folio addresses with no page
	// here (one-line news items, renamed news files, /alumni/) go to their new home. A
	// static build writes each as an HTML page with a meta refresh (GitHub Pages has no
	// server-side redirects); the sitemap leaves them out.
	redirects: {
		"/cv/": `/assets/pdf/${cv}`,
		...oldSiteRedirects(),
	},

	// astro-icon inlines SVGs from the installed @iconify-json sets at build time (no CDN).
	integrations: [
		// The temporary paper list for the search index isn't a page.
		sitemap({ filter: (page) => !page.endsWith("/pagefind-papers.json") }),
		// A copy of sitemap-index.xml at /sitemap.xml, the old site's address.
		sitemapAlias(),
		icon(),
		blogAssets(),
		searchIndex(),
	],
	markdown: {
		// Sätteri is Astro's Markdown renderer; `math` parses $...$ and $$...$$,
		// which src/markdown/plugins.mjs turns into KaTeX HTML. Tables and
		// footnotes (GitHub-flavored Markdown) are on by default.
		processor: satteri({
			features: { math: true },
			mdastPlugins: [katexMath, figureCaptions],
		}),
		// Code blocks get both a day and a night color for every token, as CSS
		// variables (--shiki-light, --shiki-dark) that Prose.astro switches with
		// the day/night mode. The light theme's comment gray is darkened from
		// #6e7781 (4.2:1 on the code background) to #6a727c (4.5:1).
		shikiConfig: {
			themes: {
				light: { ...githubLight, colorReplacements: { "#6e7781": "#6a727c" } },
				dark: githubDark,
			},
			defaultColor: false,
		},
	},

	vite: {
		plugins: [tailwindcss()],
	},
});
