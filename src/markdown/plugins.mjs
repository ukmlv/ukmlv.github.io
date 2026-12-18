// Markdown plugins for the Sätteri renderer, registered in astro.config.mjs.
// They run on every Markdown file (news, courses, the home page bio, blog
// posts). Math is rendered in blog posts only (elsewhere $...$ stays text);
// captioned images work everywhere but are documented for blog posts.
//
// - katexMath: turns $...$ and $$...$$ (parsed by Sätteri's `math` feature)
//   into KaTeX HTML at build time, so pages need no script. The KaTeX CSS is
//   added only to pages that contain math (see src/pages/blog/[year]/[slug].astro).
// - figureCaptions: an image alone in its paragraph with a title,
//   ![alt](/assets/img/blog/my-post/x.png "Caption"), becomes <figure> with <figcaption>.
//
// Shared math shortcuts (\prox, \norm{...}, ...) are in math-macros.mjs.
//
// Plain .mjs (not TypeScript) because astro.config.mjs imports it directly.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import katex from "katex";
import { macros } from "./math-macros.mjs";

const MACROS_FILE = "src/markdown/math-macros.mjs";

/**
 * Tries every shared macro once, when the site starts building, so a mistake in
 * math-macros.mjs is reported there rather than in whichever post uses it first.
 */
function checkMacros() {
	for (const [name, body] of Object.entries(macros)) {
		if (!/^\\[A-Za-z]+$/.test(name)) {
			throw new Error(`${MACROS_FILE}: "${name}" must be a backslash and letters, written "\\\\name"`);
		}
		if (typeof body !== "string") {
			throw new Error(`${MACROS_FILE}: ${name} must stand for text in quotes`);
		}
		// One {x} per argument the macro uses (#1, #2, ...).
		const argCount = Math.max(0, ...[...body.matchAll(/#(\d)/g)].map((m) => Number(m[1])));
		const example = name + "{x}".repeat(argCount);
		try {
			katex.renderToString(example, { throwOnError: true, macros: { ...macros }, strict: "ignore" });
		} catch (error) {
			const message = error instanceof Error ? error.message : String(error);
			throw new Error(`${MACROS_FILE}: the macro ${name} ("${body}") doesn't work: ${message}`);
		}
	}
}
checkMacros();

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
		const html = katex.renderToString(node.value, {
			displayMode,
			throwOnError: true,
			// MathML is kept next to the visible HTML so screen readers can read the math.
			output: "htmlAndMathml",
			// Allows \href and \url but no other "trusted" commands.
			trust: ({ command }) => command === "\\href" || command === "\\url",
			strict: "ignore",
			// Shared shortcuts such as \prox and \norm; a copy, because KaTeX adds to the
			// object it is given (\gdef), and one post must not change another.
			macros: { ...macros },
		});
		// Left out of the site search: its index would hold KaTeX's hidden copies of
		// the formula, which make unreadable excerpts.
		return html.replace(/^<span class="(katex(?:-display)?)">/, '<span class="$1" data-pagefind-ignore>');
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
