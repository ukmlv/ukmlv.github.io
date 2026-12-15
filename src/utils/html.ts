// Escapes text for use inside HTML, so names and titles from data files can never
// add tags. Used by typography.ts, inline-markdown.ts and PaperEntry.astro.
export const escapeHtml = (text: string) =>
	text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
