// Dates in news and blog front matter. Used by the news and blog schemas in src/content.config.ts and,
// on the raw file text, by src/loaders/checked-markdown.ts.

// "2027-01-04" or "2027-01-04 08:00:00-0400" (al-folio style).
const NEWS_DATE = /^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2})(?::(\d{2}))?\s*(?:Z|[+-]\d{2}:?\d{2})?)?$/;

export const NEWS_DATE_HELP = "must look like 2027-01-04 or 2027-01-04 08:00:00-0400";

// The date and time as written, stored as UTC (any offset is ignored), so the date
// shown on the site is always the one in the file. Undefined if the text isn't a
// real date (wrong format, or a day such as 2027-02-30).
export function parseNewsDate(text: string): Date | undefined {
	const m = NEWS_DATE.exec(text.trim());
	if (!m) return undefined;
	const [year, month, day] = [Number(m[1]), Number(m[2]), Number(m[3])];
	const date = new Date(Date.UTC(year, month - 1, day, +(m[4] ?? 0), +(m[5] ?? 0), +(m[6] ?? 0)));
	// Date.UTC rolls impossible days over (2027-02-30 becomes March 2), so compare back.
	const isRealDay = date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
	return isRealDay ? date : undefined;
}

// A date field's value (`date:` by default) in a Markdown file's front matter, as
// written (quotes removed).
export function rawFrontMatterDate(fileText: string, field = "date"): string | undefined {
	const frontMatter = /^---\r?\n([\s\S]*?)\r?\n---/.exec(fileText)?.[1] ?? "";
	const line = new RegExp(`^${field}:[ \\t]*(.*)$`, "m").exec(frontMatter)?.[1];
	return line
		?.replace(/\s+#.*$/, "")
		.trim()
		.replace(/^(["'])(.*)\1$/, "$2");
}
