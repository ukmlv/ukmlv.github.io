// The site search index, built with Pagefind after `astro build` (so `npm run
// build` always makes it). Registered in astro.config.mjs; the search box is
// src/components/SiteSearch.astro.
//
// - Pages: only the <main> of pages that opt in (BaseLayout.astro sets
//   data-pagefind-body when `searchable`), so the header, nav and footer, the 404
//   page, the /cv/ redirect and /publications/ are left out. Each page's kind
//   (Page, News, Course, Team, Blog) is stored as `kind` metadata.
// - Papers: one record each, from dist/pagefind-papers.json
//   (src/pages/pagefind-papers.json.ts), linking to /publications/?q=<title>.
//   `details` metadata (authors, venue, year) is shown instead of Pagefind's excerpt.
//   That file is deleted again.
// - Output: dist/pagefind/ (pagefind.js, its WebAssembly and the index), loaded by
//   the browser only when search is opened. Pagefind's own UI files are deleted.
import { readdir, readFile, rm } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import * as pagefind from "pagefind";

const PAPERS_FILE = "pagefind-papers.json";

// Pagefind also writes its ready-made search UIs; the site has its own, so they go.
const UNUSED_UI = /^pagefind-(?:ui|modular-ui|component-ui|highlight)\.(?:js|css)$/;

function fail(step, errors) {
	throw new Error(`Search index (Pagefind): ${step} failed:\n  ${errors.join("\n  ")}`);
}

export function searchIndex() {
	return {
		name: "search-index",
		hooks: {
			"astro:build:done": async ({ dir, logger }) => {
				const out = fileURLToPath(dir);
				const papersPath = join(out, PAPERS_FILE);
				const papers = JSON.parse(await readFile(papersPath, "utf8"));
				await rm(papersPath);

				const { index, errors } = await pagefind.createIndex({});
				if (!index) fail("starting", errors);
				try {
					const pages = await index.addDirectory({ path: out });
					if (pages.errors.length) fail("reading the pages", pages.errors);
					for (const paper of papers) {
						const added = await index.addCustomRecord({
							url: paper.url,
							content: paper.content,
							language: "en",
							meta: { title: paper.title, kind: "Paper", details: paper.details },
						});
						if (added.errors.length) fail(`adding "${paper.title}"`, added.errors);
					}
					const written = await index.writeFiles({ outputPath: join(out, "pagefind") });
					if (written.errors.length) fail("writing", written.errors);
					const outputDir = join(out, "pagefind");
					for (const file of await readdir(outputDir)) {
						if (UNUSED_UI.test(file)) await rm(join(outputDir, file));
					}
					logger.info(`indexed ${pages.page_count} HTML files and ${papers.length} papers into /pagefind/`);
				} finally {
					await pagefind.close();
				}
			},
		},
	};
}
