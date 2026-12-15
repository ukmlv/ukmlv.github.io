// The home page tagline (src/content/about.md) as HTML. Used by src/pages/index.astro.
import { escapeHtml } from "./html";

// One line of Markdown with only [links](https://…) and **bold**, as HTML.
// Everything else is escaped, so the result is safe for set:html.
export function inlineMarkdown(text: string) {
	return escapeHtml(text)
		.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2">$1</a>')
		.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
}
