// Serves the sitemap at /sitemap.xml too. @astrojs/sitemap writes sitemap-index.xml (which
// lists sitemap-0.xml); /sitemap.xml is the address the old al-folio site used and Google
// Search Console already knows, so a copy of the index is written there after the build.
// Registered in astro.config.mjs after sitemap(), whose files must exist by then.
import { copyFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

export function sitemapAlias() {
	return {
		name: "sitemap-alias",
		hooks: {
			"astro:build:done": async ({ dir, logger }) => {
				await copyFile(new URL("sitemap-index.xml", dir), fileURLToPath(new URL("sitemap.xml", dir)));
				logger.info("sitemap-index.xml copied to /sitemap.xml");
			},
		},
	};
}
