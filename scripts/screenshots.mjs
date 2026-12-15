// Screenshots of the home, publications (plus a filtered view), team, teaching
// (index and one course), news (index and one full post), blog (index and the
// formatting-test draft, when the blog is on: see below) and 404 pages,
// in day and night mode, at 1280 and 390 px wide, saved to .screenshots/ (git-ignored).
// Long pages are captured down to MAX_HEIGHT only. Also reports
// requests to other hosts, text heavier than weight 500, horizontal overflow, and
// whether the body font (--font-body in src/styles/global.css) loaded.
// Start the site first (npm run dev in another terminal), then:
//   npm run screenshots
// or, for another address: npm run screenshots -- http://localhost:4322
// Uses the locally installed Google Chrome (set CHROME_PATH to use another).
// "search" is the home page with the site search open on a query that finds several
// kinds of result; it shows real results only in the built site (npm run build &&
// npm run preview, then npm run screenshots -- http://localhost:4321); in
// "npm run dev" the dialog says so instead.
// The course and news-post pages below are examples: if those files are removed,
// point them at another course or post. The blog pages are skipped when the site has
// none (blog switched off); the draft post shows only in "npm run dev".
import { mkdirSync, readFileSync } from "node:fs";
import { chromium } from "playwright-core";

const base = process.argv[2] ?? "http://localhost:4321";

// The first family named in --font-body, e.g. "Source Serif 4 Variable".
const fontBody = readFileSync("src/styles/global.css", "utf8").match(/--font-body:\s*"([^"]+)"/)?.[1];
if (!fontBody) throw new Error("src/styles/global.css: --font-body must start with a quoted family name");

try {
	await fetch(base);
} catch {
	console.error(`No site at ${base}. Start it first with "npm run dev" in another terminal.`);
	process.exit(1);
}
const pages = [
	{ name: "home", path: "/" },
	{ name: "publications", path: "/publications/" },
	{ name: "publications-journal-diffusion", path: "/publications/?type=journal&q=diffusion" },
	{ name: "team", path: "/team/" },
	{ name: "teaching", path: "/teaching/" },
	{ name: "course", path: "/teaching/2026-fall-ece888/" },
	{ name: "news", path: "/news/" },
	{ name: "news-post", path: "/news/20241216_announcement_laplace/" },
	{ name: "blog", path: "/blog/", optional: true },
	{ name: "blog-post", path: "/blog/2026/formatting-test/", optional: true },
	{ name: "404", path: "/this-page-does-not-exist/" },
	{ name: "search", path: "/", search: "computational" },
];
// Leave out optional pages the site doesn't have.
for (const page of pages.filter((p) => p.optional)) {
	const response = await fetch(new URL(page.path, base));
	if (!response.ok) {
		console.log(`skipping ${page.path} (not on this site)`);
		pages.splice(pages.indexOf(page), 1);
	}
}
// CSS pixels from the top of the page; full-page captures of /publications/ are ~9 MB.
const MAX_HEIGHT = 2000;
const widths = [1280, 390];
const modes = ["day", "night"];
const origin = new URL(base).origin;

mkdirSync(".screenshots", { recursive: true });
const browser = await chromium.launch(
	process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: "chrome" },
);
let problems = 0;
try {
	for (const mode of modes) {
		for (const width of widths) {
			const context = await browser.newContext({ viewport: { width, height: 900 }, deviceScaleFactor: 2 });
			await context.addInitScript((m) => localStorage.setItem("mode", m), mode);
			const page = await context.newPage();
			page.on("request", (r) => {
				const url = r.url();
				if (!url.startsWith(origin) && !url.startsWith("data:")) {
					problems++;
					console.log(`  external request: ${url}`);
				}
			});
			for (const { name, path, search } of pages) {
				await page.goto(new URL(path, base).href, { waitUntil: "networkidle" });
				// The dev server's toolbar is not part of the site.
				await page.addStyleTag({ content: "astro-dev-toolbar { display: none !important; }" });
				await page.evaluate(() => document.fonts.ready);
				const report = await page.evaluate((family) => {
					const heavy = [...document.querySelectorAll("body *")]
						.filter((el) => el.textContent?.trim() && Number(getComputedStyle(el).fontWeight) > 500)
						.map((el) => `${el.tagName.toLowerCase()} "${el.textContent.trim().slice(0, 40)}"`);
					return {
						mode: document.documentElement.dataset.mode,
						font:
							document.fonts.check(`16px "${family}"`) &&
							[...document.fonts].some((f) => f.family.includes(family) && f.status === "loaded"),
						overflow: document.documentElement.scrollWidth > window.innerWidth,
						heavy: heavy.slice(0, 5),
						heavyCount: heavy.length,
					};
				}, fontBody);
				const file = `.screenshots/${name}-${mode}-${width}.png`;
				if (search) {
					await page.click("#search-open");
					await page.fill("#search-input", search);
					await page.waitForTimeout(800);
				}
				// The open search dialog is drawn over the window, so only the window is captured.
				const height = search
					? 900
					: Math.min(MAX_HEIGHT, await page.evaluate(() => document.documentElement.scrollHeight));
				await page.screenshot({ path: file, fullPage: !search, clip: { x: 0, y: 0, width, height } });
				const notes = [
					report.mode !== mode && `mode is ${report.mode}`,
					!report.font && `${fontBody} not loaded`,
					report.overflow && "horizontal overflow",
					report.heavyCount && `${report.heavyCount} elements above weight 500: ${report.heavy.join(", ")}`,
				].filter(Boolean);
				problems += notes.length;
				console.log(`${file}${notes.length ? `  ⚠ ${notes.join("; ")}` : "  ok"}`);
			}
			await context.close();
		}
	}
} finally {
	await browser.close();
}
if (problems) process.exitCode = 1;
