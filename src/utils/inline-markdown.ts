const escapeHtml = (s: string) =>
	s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// One line of Markdown with only [links](https://…) and **bold**, as HTML.
// Everything else is escaped, so the result is safe for set:html.
export function inlineMarkdown(text: string) {
	return escapeHtml(text)
		.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2">$1</a>')
		.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
}
