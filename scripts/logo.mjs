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

// The drawing's shapes in order, each with its fill token (accent, highlight, background, ink).
const shapes = [...logo.matchAll(/<(ellipse|path|circle)\s([^>]*?)\s*class="fill-(\w+)"\s*\/>/g)].map(
	([, tag, attributes, token]) => ({ tag, attributes, token }),
);
if (shapes.length !== 7) {
	throw new Error(
		`src/components/Logo.astro: expected 7 shapes (<ellipse>, <path> or <circle> with class="fill-…"), found ${shapes.length}`,
	);
}

// The pomegranate as SVG markup in day colors, in the 80×80 coordinate space of Logo.astro.
// `simple` leaves out the inner ring, seed core and center (the shapes after the fruit
// circle): a solid fruit and crown with the leaves, for icons under 32 px.
const markup = ({ simple = false } = {}) =>
	(simple ? shapes.slice(0, 4) : shapes)
		.map(({ tag, attributes, token }) => `<${tag} ${attributes} fill="${color(token)}"/>`)
		.join("");

// Standalone SVG cropped to the drawing (it spans about x 6–74, y 7–70) with a small margin.
export const logoSvg = (size, options) =>
	`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="4 2.5 72 72">${markup(options)}</svg>`;
