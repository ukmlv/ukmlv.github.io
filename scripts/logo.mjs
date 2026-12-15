// Shared by the icon scripts: the suzani rosette from src/components/Logo.astro and the
// day colors from src/styles/global.css, so both files stay the single source.
// The component draws its repeated shapes with a loop, so instead of reading its source
// this renders it, with Astro's own Vite setup and the Astro container API.
import { readFileSync } from "node:fs";
import { experimental_AstroContainer } from "astro/container";
import { getViteConfig } from "astro/config";
import { createServer } from "vite";

const css = readFileSync("src/styles/global.css", "utf8");
const themeBlock = css.slice(css.indexOf("@theme"), css.indexOf("@layer base"));

// Day value of a color token, e.g. color("highlight") -> "#b3263a".
export const color = (name) => {
	const match = themeBlock.match(new RegExp(`--color-${name}:\\s*(#[0-9a-fA-F]{3,8})`));
	if (!match) throw new Error(`src/styles/global.css: --color-${name} not found in @theme`);
	return match[1];
};

// Astro's Vite plugins minus the dev server, toolbar and Tailwind, which only a running
// site needs; they would also log errors when the server closes right away.
const SKIP_PLUGINS = /^(astro:server|astro:dev|astro:app|astro:chromedevtools|astro:hmr|@tailwindcss)/;

// Logo.astro rendered to an SVG string, as the site would.
async function renderLogo() {
	const config = await getViteConfig({})({ command: "serve", mode: "production" });
	const server = await createServer({
		...config,
		plugins: config.plugins.flat(Infinity).filter((plugin) => plugin && !SKIP_PLUGINS.test(plugin.name)),
		logLevel: "silent",
		optimizeDeps: { noDiscovery: true, include: [] },
		server: { middlewareMode: true, hmr: false, watch: null },
		appType: "custom",
	});
	try {
		const { default: Logo } = await server.ssrLoadModule("/src/components/Logo.astro");
		const container = await experimental_AstroContainer.create();
		return await container.renderToString(Logo);
	} finally {
		await server.close();
	}
}

const rendered = await renderLogo();
const inner = rendered.replace(/\s+data-astro-[\w-]+="[^"]*"/g, "").match(/<svg[^>]*>([\s\S]*)<\/svg>/)?.[1];
if (!inner) throw new Error("src/components/Logo.astro: did not render an <svg>");

// The shapes in day colors: each class="fill-<token>" becomes a fill attribute.
const markup = inner.replace(/class="fill-(\w+)"/g, (_, token) => `fill="${color(token)}"`);
if (/class=/.test(markup)) throw new Error('src/components/Logo.astro: every shape needs class="fill-<token>" only');

// Standalone SVG: the rosette spans radius 98 around the origin; a small margin around it.
export const logoSvg = (size) =>
	`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="-101 -101 202 202">${markup}</svg>`;
