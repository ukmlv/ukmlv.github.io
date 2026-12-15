// Shared by the icon scripts: the ikat diamond from src/components/Logo.astro and the
// day colors from src/styles/global.css, so both files stay the single source.
import { readFileSync } from "node:fs";

const css = readFileSync("src/styles/global.css", "utf8");
const themeBlock = css.slice(css.indexOf("@theme"), css.indexOf("@layer base"));

// Day value of a color token, e.g. color("highlight") -> "#b3263a".
export const color = (name) => {
	const match = themeBlock.match(new RegExp(`--color-${name}:\\s*(#[0-9a-fA-F]{3,8})`));
	if (!match) throw new Error(`src/styles/global.css: --color-${name} not found in @theme`);
	return match[1];
};

const logo = readFileSync("src/components/Logo.astro", "utf8");

// The diamond's <rect>s, grouped by fill token (accent, ink, background).
const groups = [...logo.matchAll(/<g class="fill-(\w+)">([\s\S]*?)<\/g>/g)].map(([, token, rects]) => ({
	token,
	rects: [...rects.matchAll(/<rect ([^>]*?)\s*\/>/g)].map((m) => `<rect ${m[1]}/>`).join(""),
}));
if (groups.length !== 3) throw new Error('src/components/Logo.astro: expected three <g class="fill-…"> groups');

// The diamond as SVG markup in day colors, in the 80×80 coordinate space of Logo.astro.
export const diamond = groups.map(({ token, rects }) => `<g fill="${color(token)}">${rects}</g>`).join("");

// Standalone SVG cropped to the diamond (it spans x 11–69, y 10–70) with a small margin.
export const diamondSvg = (size) =>
	`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="8 8 64 64" shape-rendering="crispEdges">${diamond}</svg>`;
