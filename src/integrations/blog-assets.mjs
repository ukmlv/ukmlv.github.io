// Files only the blog needs, so that a site with the blog switched off (or with
// no math) has none of them. Registered in astro.config.mjs.
//
// - KaTeX's stylesheet and fonts (from the installed katex package) are served at
//   KATEX_CSS_URL. In "npm run dev" they are served straight from node_modules; in
//   a build they are copied into dist/ only if a built page links the stylesheet
//   (blog posts with math do, see src/pages/blog/[year]/[slug].astro). Importing
//   the CSS through Vite instead would copy it, and the 60 font files, into every
//   build, even with no page using them.
// - Blog images live in public/assets/img/blog/<post>/, one folder per post, named
//   after the post's address (/blog/<year>/<post>/). Astro copies all of public/
//   into every build, so the whole folder is removed again when no blog pages were
//   built, and the folder of any post that wasn't built (a draft) is removed too.
import { cp, mkdir, readdir, readFile, rm } from "node:fs/promises";
import { createRequire } from "node:module";
import { basename, dirname, extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const katexDir = dirname(require.resolve("katex/dist/katex.min.css"));
const katexVersion = require("katex/package.json").version;

// The version is part of the URL so browsers fetch new files after a KaTeX update.
const KATEX_BASE = `/assets/katex/${katexVersion}/`;
export const KATEX_CSS_URL = `${KATEX_BASE}katex.min.css`;

const BLOG_IMAGES = "assets/img/blog";

const CONTENT_TYPES = {
	".css": "text/css",
	".woff2": "font/woff2",
	".woff": "font/woff",
	".ttf": "font/ttf",
};

/** Every .html file below `dir`. */
async function htmlFiles(dir) {
	const entries = await readdir(dir, { recursive: true, withFileTypes: true }).catch(() => []);
	return entries.filter((e) => e.isFile() && e.name.endsWith(".html")).map((e) => join(e.parentPath, e.name));
}

/** Deletes dist/assets/img/blog/<post>/ for every post without a built page. */
async function removeImagesOfUnbuiltPosts(out, blogPages) {
	// A post page is dist/blog/<year>/<post>/index.html; the /blog/ list is skipped.
	const builtPosts = new Set(
		blogPages
			.filter((page) => dirname(dirname(dirname(page))) === join(out, "blog"))
			.map((page) => basename(dirname(page))),
	);
	const folders = await readdir(join(out, BLOG_IMAGES), { withFileTypes: true }).catch(() => []);
	for (const folder of folders) {
		if (folder.isDirectory() && !builtPosts.has(folder.name)) {
			await rm(join(out, BLOG_IMAGES, folder.name), { recursive: true, force: true });
		}
	}
}

export function blogAssets() {
	return {
		name: "blog-assets",
		hooks: {
			// Dev server: answer /assets/katex/<version>/... from node_modules/katex/dist/.
			"astro:server:setup": ({ server }) => {
				server.middlewares.use(async (req, res, next) => {
					const path = req.url?.split("?")[0] ?? "";
					if (!path.startsWith(KATEX_BASE)) return next();
					const file = normalize(join(katexDir, path.slice(KATEX_BASE.length)));
					if (!file.startsWith(katexDir)) return next();
					try {
						const body = await readFile(file);
						res.setHeader("Content-Type", CONTENT_TYPES[extname(file)] ?? "application/octet-stream");
						res.end(body);
					} catch {
						next();
					}
				});
			},
			"astro:build:done": async ({ dir, logger }) => {
				const out = fileURLToPath(dir);
				const blogPages = await htmlFiles(join(out, "blog"));
				if (blogPages.length === 0) {
					await rm(join(out, BLOG_IMAGES), { recursive: true, force: true });
					return;
				}
				await removeImagesOfUnbuiltPosts(out, blogPages);
				const pagesWithMath = [];
				for (const page of blogPages) {
					if ((await readFile(page, "utf8")).includes(KATEX_CSS_URL)) pagesWithMath.push(page);
				}
				if (pagesWithMath.length === 0) return;
				const target = join(out, KATEX_BASE);
				await mkdir(target, { recursive: true });
				await cp(join(katexDir, "katex.min.css"), join(target, "katex.min.css"));
				await cp(join(katexDir, "fonts"), join(target, "fonts"), { recursive: true });
				logger.info(`KaTeX ${katexVersion} copied to ${KATEX_BASE} for ${pagesWithMath.length} page(s) with math`);
			},
		},
	};
}
