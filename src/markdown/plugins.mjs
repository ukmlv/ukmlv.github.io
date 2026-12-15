// Markdown plugins for the Sätteri renderer, registered in astro.config.mjs.
// They run on every Markdown file (news, courses, the home page bio, blog
// posts). Math is rendered in blog posts only (elsewhere $...$ stays text);
// captioned images work everywhere but are documented for blog posts.
//
// - katexMath: turns $...$ and $$...$$ (parsed by Sätteri's `math` feature)
//   into KaTeX HTML at build time, so pages need no script. The KaTeX CSS is
//   added only to pages that contain math (see src/pages/blog/[year]/[slug].astro).
// - figureCaptions: an image alone in its paragraph with a title,
//   ![alt](/assets/img/blog/x.png "Caption"), becomes <figure> with <figcaption>.
//
// Plain .mjs (not TypeScript) because astro.config.mjs imports it directly.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import katex from "katex";

/** Escapes text for use inside HTML text or a quoted attribute. */
function escapeHtml(text) {
	return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

/** "src/content/blog/x.md" for error messages, or "a Markdown file". */
function fileName(ctx) {
	if (!ctx.fileURL) return "a Markdown file";
	return fileURLToPath(ctx.fileURL).replace(process.cwd() + "/", "");
}

/**
 * The line of the file where a formula's text first appears. (Positions from the
 * parser count from the end of the front matter, not from the top of the file.)
 */
function lineInFile(ctx, formula) {
	if (!ctx.fileURL) return undefined;
	let text;
	try {
		text = readFileSync(ctx.fileURL, "utf8");
	} catch {
		return undefined;
	}
	const firstLine = formula.trim().split("\n")[0];
	const index = text.indexOf(firstLine);
	return index < 0 ? undefined : text.slice(0, index).split("\n").length;
}

/**
 * Renders one formula. A LaTeX mistake stops the build with the file, the line
 * and KaTeX's message, instead of putting red error text on the page.
 */
function renderMath(node, ctx, displayMode) {
	try {
		return katex.renderToString(node.value, {
			displayMode,
			throwOnError: true,
			// MathML is kept next to the visible HTML so screen readers can read the math.
			output: "htmlAndMathml",
			// Allows \href and \url but no other "trusted" commands.
			trust: ({ command }) => command === "\\href" || command === "\\url",
			strict: "ignore",
		});
	} catch (error) {
		const line = lineInFile(ctx, node.value);
		const where = line ? `${fileName(ctx)}, line ${line}` : fileName(ctx);
		const message = error instanceof Error ? error.message : String(error);
		throw new Error(`${where}: this formula can't be rendered: ${message}\n  ${node.value}`);
	}
}

// Math is for blog posts only: other pages don't load KaTeX's stylesheet, and in a
// news item "$5 and $6" should stay text.
const BLOG_DIR = "/src/content/blog/";
const isBlogPost = (ctx) => ctx.fileURL?.pathname.includes(BLOG_DIR) ?? false;

export const katexMath = {
	name: "katex-math",
	// An "html" node is passed through as is, so KaTeX's markup isn't read as Markdown.
	math(node, ctx) {
		if (!isBlogPost(ctx)) {
			ctx.replaceNode(node, { type: "paragraph", children: [{ type: "text", value: `$$\n${node.value}\n$$` }] });
			return;
		}
		ctx.replaceNode(node, { type: "html", value: renderMath(node, ctx, true) });
	},
	inlineMath(node, ctx) {
		if (!isBlogPost(ctx)) {
			ctx.replaceNode(node, { type: "text", value: `$${node.value}$` });
			return;
		}
		ctx.replaceNode(node, { type: "html", value: renderMath(node, ctx, false) });
	},
};

export const figureCaptions = {
	name: "figure-captions",
	paragraph(node, ctx) {
		const [image, ...rest] = node.children;
		if (rest.length > 0 || image?.type !== "image" || !image.title) return;
		const src = escapeHtml(image.url);
		const alt = escapeHtml(image.alt ?? "");
		const caption = escapeHtml(image.title);
		ctx.replaceNode(node, {
			type: "html",
			value: `<figure><img src="${src}" alt="${alt}" loading="lazy"><figcaption>${caption}</figcaption></figure>`,
		});
	},
};
