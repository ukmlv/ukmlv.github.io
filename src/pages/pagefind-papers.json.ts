// A temporary file for the site search: one record per paper in src/data/papers.bib
// (title, authors, venue, year), with the /publications/ address that shows it.
// src/integrations/search-index.mjs reads it after the build, adds each paper to
// the search index, and deletes it, so it is never part of the finished site.
import { getCollection } from "astro:content";
import type { APIRoute } from "astro";

export interface PaperRecord {
	url: string;
	title: string;
	content: string;
}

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
	const records: PaperRecord[] = papers.map((paper) => ({
		url: findPaperUrl(paper.title),
		title: paper.title,
		content: [
			paper.title,
			paper.authors.join(", "),
			paper.thesis ? `${paper.thesis} thesis, ${paper.school ?? ""}` : paper.venue,
			paper.abbr,
			String(paper.year),
		]
			.filter(Boolean)
			// "Med. Phys." already ends with a period.
			.map((part) => String(part).replace(/\.$/, ""))
			.join(". "),
	}));
	return new Response(JSON.stringify(records));
};
