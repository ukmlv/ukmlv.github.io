// A temporary file for the site search: one record per paper in src/data/papers.bib
// (title, authors, venue, year), with the /publications/ address that shows it.
// `content` is what is searched; `details` (authors, venue, year, without the title)
// is what the search dialog shows under the title, since the title is already above it.
// src/integrations/search-index.mjs reads it after the build, adds each paper to
// the search index, and deletes it, so it is never part of the finished site.
import { getCollection } from "astro:content";
import type { APIRoute } from "astro";
import { site } from "../utils/site";

export interface PaperRecord {
	url: string;
	title: string;
	content: string;
	details: string;
}

const { authors_max, authors_shown } = site.publications;

// "A, B, and C"; long lists shortened as on /publications/: "A, B, C, and 12 more authors".
function authorList(names: string[]) {
	const shown =
		names.length > authors_max
			? [...names.slice(0, authors_shown), `${names.length - authors_shown} more authors`]
			: names;
	if (shown.length <= 2) return shown.join(" and ");
	return `${shown.slice(0, -1).join(", ")}, and ${shown.at(-1)}`;
}

// Parts joined into sentences; "Med. Phys." already ends with a period.
const sentences = (parts: (string | number | undefined)[]) =>
	parts
		.filter(Boolean)
		.map((part) => String(part).replace(/\.$/, ""))
		.join(". ") + ".";

// The publications page's search box (?q=) matches a quoted phrase as whole words,
// so the quoted title finds this paper (and any other with the same title).
const findPaperUrl = (title: string) => {
	const phrase = title
		.replace(/["“”|]/g, " ")
		.replace(/\s+/g, " ")
		.trim();
	return `/publications/?q=${encodeURIComponent(`"${phrase}"`)}`;
};

export const GET: APIRoute = async () => {
	const papers = (await getCollection("papers")).map((entry) => entry.data).sort((a, b) => a.order - b.order);
	const records: PaperRecord[] = papers.map((paper) => {
		const venue = paper.thesis ? `${paper.thesis} thesis, ${paper.school ?? ""}` : paper.venue;
		return {
			url: findPaperUrl(paper.title),
			title: paper.title,
			content: sentences([paper.title, paper.authors.join(", "), venue, paper.abbr, paper.year]),
			details: sentences([authorList(paper.authors), venue, paper.year]),
		};
	});
	return new Response(JSON.stringify(records));
};
