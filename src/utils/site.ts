// Site-wide settings from src/data/site.yml, checked when the site builds.
// Imported as `site` by the layout (header, footer, meta tags), the home page
// (portrait), PaperEntry (author highlighting) and the publications page.
// astro.config.mjs reads the `cv` field on its own, for the /cv/ redirect.
import { existsSync } from "node:fs";
import { z } from "astro/zod";
import { readYamlFile } from "../loaders/yaml-file";

const SITE_FILE = "src/data/site.yml";
const PORTRAIT_DIR = "public/assets/img";
const CV_DIR = "public/assets/pdf";

const handle = (example: string) =>
	z.string().regex(/^[A-Za-z0-9_.]+$/, `must be a handle without @ or URL, e.g. "${example}"`);

// A plain file name (no folders) of a file that must exist in `dir`.
const fileIn = (dir: string, example: string) =>
	z
		.string()
		.regex(/^[^/\\]+$/, `must be a file name only, without folders, e.g. "${example}"`)
		.refine((name) => existsSync(`${dir}/${name}`), { message: `is not a file in ${dir}/` });

const schema = z.object({
	name: z.string().min(1),
	affiliation: z.string().min(1),
	description: z.string().min(1),
	portrait: fileIn(PORTRAIT_DIR, "kamilov.jpg"),
	cv: fileIn(CV_DIR, "kamilov_cv.pdf"),
	publications: z
		.object({
			highlight_author: z.string().min(1),
			authors_max: z.number().int().positive(),
			authors_shown: z.number().int().positive(),
		})
		.refine((p) => p.authors_shown < p.authors_max, {
			message: "authors_shown must be smaller than authors_max",
		}),
	blog: z.object({ enabled: z.boolean(), publish_posts: z.boolean().default(false) }),
	social: z.object({
		telegram: handle("prof_kamilov").optional(),
		orcid: z
			.string()
			.regex(/^\d{4}-\d{4}-\d{4}-\d{3}[\dX]$/, 'must be an ORCID iD like "0000-0001-6770-3278"')
			.optional(),
		google_scholar: z
			.string()
			.regex(/^[\w-]{12}$/, 'must be the Google Scholar user ID (the user=... value), e.g. "3qYUSDwAAAAJ"'),
		x: handle("prof_kamilov").optional(),
		threads: handle("prof_kamilov").optional(),
		lab: z.url().optional(),
	}),
	google_analytics: z
		.string()
		.regex(/^G-[A-Z0-9]+$/, 'must be a Google Analytics measurement ID like "G-JRCPT6HKBW"')
		.optional(),
	google_site_verification: z.string().min(1).optional(),
});

const result = schema.safeParse(readYamlFile(SITE_FILE));
if (!result.success) {
	const problems = result.error.issues.map((issue) => `"${issue.path.join(".")}" ${issue.message}`);
	throw new Error(`${SITE_FILE}: ${problems.join("; ")}`);
}

const data = result.data;
const { social } = data;
const googleScholar = `https://scholar.google.com/citations?user=${social.google_scholar}`;

type ProfileLink = { key: string; label: string; url: string };

// Profile links in footer order; `key` names the service (and its icon in BaseLayout).
const links = [
	social.telegram && { key: "telegram", label: "Telegram", url: `https://t.me/${social.telegram}` },
	social.orcid && { key: "orcid", label: "ORCID", url: `https://orcid.org/${social.orcid}` },
	{ key: "google_scholar", label: "Google Scholar", url: googleScholar },
	social.x && { key: "x", label: "X", url: `https://x.com/${social.x}` },
	social.threads && { key: "threads", label: "Threads", url: `https://www.threads.com/@${social.threads}` },
	social.lab && { key: "lab", label: "Lab website", url: social.lab },
].filter((link): link is ProfileLink => Boolean(link));

export const site = {
	...data,
	google_scholar: googleScholar,
	links,
	// Where the original portrait is served (kept for old links and search engines).
	portraitUrl: `/assets/img/${data.portrait}`,
};
