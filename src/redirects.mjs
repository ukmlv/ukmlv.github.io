// Redirects from addresses of the old al-folio site (kamilov.io before the switch) that
// have no page of their own here. Read by astro.config.mjs (`redirects`): a static build
// writes each one as a small HTML page with a meta refresh (and noindex and a canonical
// link), because GitHub Pages has no server-side redirects. LAUNCH.md lists what to check.
//
// - News: al-folio made a page for every news file, at /news/<file name>/. Here only
//   full posts (a title and no `inline: true`, see isFullPost in src/utils/news.ts) have
//   one; every other item is a row on /news/ with its id as the anchor (NewsItem.astro).
//   So each news file's old address goes to its row, /news/#<id>. This is worked out
//   from the files, so news copied from al-folio later is covered too.
// - Renamed news files and other old pages are listed by hand below.
import { readdirSync, readFileSync } from "node:fs";
import { slug } from "github-slugger";
import { parse } from "yaml";

const NEWS_DIR = "src/content/news";

// News files renamed while moving from al-folio: old file name (without .md) → new one.
const RENAMED_NEWS = {
	// The old file name had a space after the date; al-folio turned it into "-".
	"20250425_-inauguration_snyder": "20250425_inauguration_snyder",
	// The file name's date now matches the `date` field.
	"20250729_naturecomms_accepted": "20250721_naturecomms_accepted",
	"20251129_ac_cvpr": "20251120_ac_cvpr",
};

// Other old pages that now live elsewhere.
const OTHER = {
	// al-folio's /alumni/ page already redirected to /team/; alumni are a section there.
	"/alumni/": "/team/#alumni",
};

// A news file's front matter, read the same way as its schema in src/content.config.ts.
function frontMatter(file) {
	const text = readFileSync(`${NEWS_DIR}/${file}`, "utf8");
	const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
	return (match && parse(match[1])) ?? {};
}

// Where a news file (by its name without .md) is now: its own page or its row on /news/.
// Astro makes the id from the file name with github-slugger, as done here.
function newsHome(name, data) {
	const id = slug(name);
	const full = data.title !== undefined && data.title !== null && data.inline !== true;
	return full ? `/news/${id}/` : `/news/#${id}`;
}

export function oldSiteRedirects() {
	const redirects = {};
	const homes = {};
	for (const file of readdirSync(NEWS_DIR).filter((f) => f.endsWith(".md"))) {
		const name = file.slice(0, -3);
		const home = newsHome(name, frontMatter(file));
		homes[name] = home;
		// al-folio kept the file name as it was (capitals too); spaces became "-".
		const old = `/news/${name.replaceAll(" ", "-")}/`;
		if (old !== home) redirects[old] = home;
	}
	for (const [oldName, newName] of Object.entries(RENAMED_NEWS)) {
		if (!homes[newName]) {
			throw new Error(`src/redirects.mjs: renamed news file "${newName}.md" is not in ${NEWS_DIR}/`);
		}
		redirects[`/news/${oldName}/`] = homes[newName];
	}
	return { ...redirects, ...OTHER };
}
