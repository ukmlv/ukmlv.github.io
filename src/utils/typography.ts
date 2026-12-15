// Build-time typography for text shown on the site (DESIGN.md "no hanging words"):
// typeset() for rendered Markdown (bio, news, course pages, blog posts, via Prose.astro),
// typesetInline() for one-line HTML (the tagline), typesetText() for plain text
// from data files (titles, venue lines, team role lines).
import { escapeHtml } from "./html";

// Bind the last two words of a paragraph with a non-breaking space so a line never
// holds a single word. Works together with the CSS text-wrap: pretty (text-pretty).
// Written as an escape because the character itself looks like an ordinary space.
const NBSP = "\u00a0";

// Rendered HTML: does the same inside every <p> and <li>, looking only at text
// (never inside tags or attributes), so a link at the end is handled too.
export function bindLastWordsHtml(html: string) {
	return html.replace(/(<(p|li)(?:\s[^>]*)?>)([\s\S]*?)(<\/\2>)/g, (_, open, _tag, inner: string, close) => {
		const parts = inner.split(/(<[^>]*>)/);
		let seenWord = false;
		for (let i = parts.length - 1; i >= 0; i--) {
			if (parts[i].startsWith("<")) continue;
			const text = parts[i];
			for (let j = text.length - 1; j >= 0; j--) {
				if (!/\s/.test(text[j])) {
					seenWord = true;
				} else if (seenWord) {
					let start = j;
					while (start > 0 && /\s/.test(text[start - 1])) start--;
					// Only bind when a word (possibly ending inside an earlier tag) precedes the space.
					const before =
						parts
							.slice(0, i)
							.filter((p) => !p.startsWith("<"))
							.join("") + text.slice(0, start);
					if (!/\S$/.test(before)) break;
					parts[i] = text.slice(0, start) + NBSP + text.slice(j + 1);
					return open + parts.join("") + close;
				}
			}
		}
		return open + inner + close;
	});
}

// Browsers may break a line after an en dash, which can leave "Madison." or "2011," alone
// on the last line. Keep dash compounds ("UW–Madison", "2010–2011") together by wrapping
// them in a no-wrap span; only text is changed, never tags or attributes.
const DASH_COMPOUND = /[\p{L}\p{N}]+(?:–[\p{L}\p{N}]+)+/gu;

export function keepDashCompounds(html: string) {
	return html
		.split(/(<[^>]*>)/)
		.map((part) =>
			part.startsWith("<") ? part : part.replace(DASH_COMPOUND, '<span class="whitespace-nowrap">$&</span>'),
		)
		.join("");
}

// Code blocks and KaTeX math (blog posts) must come out exactly as rendered: a space
// inside a formula's hidden source text or a dash in code is not prose. They are swapped
// for placeholders while typesetting, then put back. The placeholder counts as one word,
// so "where $x$." still binds "where" and the formula.
const OPEN = "\ue000";
const CLOSE = "\ue001";

// The end of the element that starts at `start`, counting nested tags of the same name.
function elementEnd(html: string, start: number, tag: string) {
	const tags = new RegExp(`<(/?)${tag}[\\s>]`, "g");
	tags.lastIndex = start;
	let depth = 0;
	for (const m of html.matchAll(tags)) {
		depth += m[1] ? -1 : 1;
		if (depth === 0) return html.indexOf(">", m.index) + 1;
	}
	return html.length;
}

// Tailwind scans this file for class names, so a bare word here that is also a
// Tailwind class (such as the CSS property for rotating) would add that class to
// the site's stylesheet; hence the callback's longer name.
function withProtectedBlocks(html: string, typesetHtml: (html: string) => string) {
	const kept: string[] = [];
	let out = "";
	let i = 0;
	for (const m of html.matchAll(/<pre[\s>]|<span class="katex(?:-display)?"[\s>]/g)) {
		if (m.index < i) continue;
		const tag = m[0].startsWith("<pre") ? "pre" : "span";
		const end = elementEnd(html, m.index, tag);
		out += html.slice(i, m.index) + OPEN + kept.length + CLOSE;
		kept.push(html.slice(m.index, end));
		i = end;
	}
	if (kept.length === 0) return typesetHtml(html);
	const placeholder = new RegExp(`${OPEN}(\\d+)${CLOSE}`, "g");
	return typesetHtml(out + html.slice(i)).replace(placeholder, (_, n: string) => kept[Number(n)]);
}

// All of the above for rendered Markdown (paragraphs and list items).
export const typeset = (html: string) =>
	withProtectedBlocks(html, (text) => bindLastWordsHtml(keepDashCompounds(text)));

// The same for a one-line HTML fragment, such as the tagline or a news title.
export const typesetInline = (html: string) => typeset(`<p>${html}</p>`).slice(3, -4);

// Plain text (e.g. a title from front matter) as typeset HTML.
export const typesetText = (text: string) => typesetInline(escapeHtml(text));
