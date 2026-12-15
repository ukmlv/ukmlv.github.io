// Shared by the icon scripts: the suzani pomegranate from src/components/Logo.astro and
// the day colors from src/styles/global.css, so both files stay the single source.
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

// The drawing's shapes in order, each with how it is painted (fill or stroke) and its
// color token (accent, highlight, background).
const shapes = [...logo.matchAll(/<(ellipse|path|circle)\s([^>]*?)\s*class="(fill|stroke)-(\w+)"\s*\/>/g)].map(
	([, tag, attributes, paint, token]) => ({ tag, attributes, paint, token }),
);
if (shapes.length !== 5) {
	throw new Error(
		`src/components/Logo.astro: expected 5 shapes (<ellipse>, <path> or <circle> with class="fill-…" or "stroke-…"), found ${shapes.length}`,
	);
}

// The pomegranate as SVG markup in day colors, in the 80×80 coordinate space of Logo.astro.
// The same drawing at every size: even at 16 px the curved highlight stays a clean shine.
const markup = shapes
	.map(({ tag, attributes, paint, token }) => `<${tag} ${attributes} ${paint}="${color(token)}"/>`)
	.join("");

// Standalone SVG cropped to the drawing (it spans about x 6–74, y 7–70) with a small margin.
export const logoSvg = (size) =>
	`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="4 2.5 72 72">${markup}</svg>`;
