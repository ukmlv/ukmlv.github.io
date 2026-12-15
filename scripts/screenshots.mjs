// Screenshots of the home, publications (plus a filtered view), team, teaching
// (index and one course), news (index and one full post) and 404 pages,
// in day and night mode, at 1280 and 390 px wide, saved to .screenshots/ (git-ignored).
// Long pages are captured down to MAX_HEIGHT only. Also reports
// requests to other hosts, text heavier than weight 500, horizontal overflow, and
// whether Newsreader loaded.
// Start a server first (npm run dev, or npm run build && npm run preview), then:
//   node scripts/screenshots.mjs [base URL, default http://localhost:4321]
// Uses the locally installed Google Chrome (set CHROME_PATH to use another).
import { mkdirSync } from "node:fs";
import { chromium } from "playwright-core";

const base = process.argv[2] ?? "http://localhost:4321";
const pages = [
	{ name: "home", path: "/" },
	{ name: "publications", path: "/publications/" },
	{ name: "publications-journal-diffusion", path: "/publications/?type=journal&q=diffusion" },
	{ name: "team", path: "/team/" },
	{ name: "teaching", path: "/teaching/" },
	{ name: "course", path: "/teaching/2026-fall-ece888/" },
	{ name: "news", path: "/news/" },
	{ name: "news-post", path: "/news/20241216_announcement_laplace/" },
	{ name: "404", path: "/this-page-does-not-exist/" },
];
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
			for (const { name, path } of pages) {
				await page.goto(new URL(path, base).href, { waitUntil: "networkidle" });
				// The dev server's toolbar is not part of the site.
				await page.addStyleTag({ content: "astro-dev-toolbar { display: none !important; }" });
				await page.evaluate(() => document.fonts.ready);
				const report = await page.evaluate(() => {
					const heavy = [...document.querySelectorAll("body *")]
						.filter((el) => el.textContent?.trim() && Number(getComputedStyle(el).fontWeight) > 500)
						.map((el) => `${el.tagName.toLowerCase()} "${el.textContent.trim().slice(0, 40)}"`);
					return {
						mode: document.documentElement.dataset.mode,
						font:
							document.fonts.check('16px "Newsreader Variable"') &&
							[...document.fonts].some((f) => f.family.includes("Newsreader") && f.status === "loaded"),
						overflow: document.documentElement.scrollWidth > window.innerWidth,
						heavy: heavy.slice(0, 5),
						heavyCount: heavy.length,
					};
				});
				const file = `.screenshots/${name}-${mode}-${width}.png`;
				const height = Math.min(MAX_HEIGHT, await page.evaluate(() => document.documentElement.scrollHeight));
				await page.screenshot({ path: file, fullPage: true, clip: { x: 0, y: 0, width, height } });
				const notes = [
					report.mode !== mode && `mode is ${report.mode}`,
					!report.font && "Newsreader not loaded",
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
