// Generates public/og-default.png, the 1200×630 link-preview image: the suzani pomegranate,
// the name and the affiliation (src/data/site.yml) in the body font and the day colors.
// Rendered in the locally installed Google Chrome through playwright-core, so the
// self-hosted font is used exactly as on the site (set CHROME_PATH to use another
// Chrome/Chromium). Run: npm run og-image (after changing the name, affiliation,
// logo, colors or font), then commit the file. The font family is read from --font-body
// in src/styles/global.css; after a font change, also update FONT_FILE below.
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { chromium } from "playwright-core";
import { parse } from "yaml";
import { color, logoSvg } from "./logo.mjs";

// The body font's upright variable file (Fontsource), embedded in the image's page.
const FONT_FILE = "@fontsource-variable/source-serif-4/files/source-serif-4-latin-opsz-normal.woff2";

const site = parse(readFileSync("src/data/site.yml", "utf8"));
// The first family named in --font-body, e.g. "Source Serif 4 Variable".
const family = readFileSync("src/styles/global.css", "utf8").match(/--font-body:\s*"([^"]+)"/)?.[1];
if (!family) throw new Error("src/styles/global.css: --font-body must start with a quoted family name");
const require = createRequire(import.meta.url);
// Embedded as a data URL: a page set with setContent may not load file:// fonts.
const font = `data:font/woff2;base64,${readFileSync(require.resolve(FONT_FILE)).toString("base64")}`;

const escape = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const WIDTH = 1200;
const HEIGHT = 630;

const html = `<!doctype html>
<html><head><meta charset="utf-8"><style>
	@font-face { font-family: "${family}"; src: url("${font}") format("woff2"); font-weight: 200 900; }
	html, body { margin: 0; }
	body {
		width: ${WIDTH}px; height: ${HEIGHT}px; display: flex; flex-direction: column;
		align-items: center; justify-content: center; gap: 36px;
		background: ${color("background")}; font-family: "${family}", Georgia, serif;
	}
	h1 { margin: 0; font-size: 72px; font-weight: 500; line-height: 1.1; color: ${color("ink")}; }
	p { margin: -16px 0 0; font-size: 34px; font-weight: 400; color: ${color("muted")}; }
</style></head>
<body>${logoSvg(150)}<h1>${escape(site.name)}</h1><p>${escape(site.affiliation)}</p></body></html>`;

const browser = await chromium.launch(
	process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: "chrome" },
);
try {
	const page = await browser.newPage({ viewport: { width: WIDTH, height: HEIGHT } });
	await page.setContent(html);
	await page.evaluate(() => document.fonts.ready);
	const loaded = await page.evaluate((f) => document.fonts.check(`500 72px "${f}"`), family);
	if (!loaded) throw new Error(`${family} did not load`);
	await page.screenshot({ path: "public/og-default.png" });
} finally {
	await browser.close();
}
console.log(`public/og-default.png (${WIDTH}×${HEIGHT})`);
