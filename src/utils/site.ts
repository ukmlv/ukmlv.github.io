import { readFileSync } from "node:fs";
import { z } from "astro/zod";
import { parse } from "yaml";

const SITE_FILE = "src/data/site.yml";

const handle = (example: string) =>
	z.string().regex(/^[A-Za-z0-9_.]+$/, `must be a handle without @ or URL, e.g. "${example}"`);

const schema = z.object({
	name: z.string().min(1),
	affiliation: z.string().min(1),
	description: z.string().min(1),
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
	google_site_verification: z.string().min(1).optional(),
});

const result = schema.safeParse(parse(readFileSync(SITE_FILE, "utf8")));
if (!result.success) {
	throw new Error(`${SITE_FILE}: ${result.error.issues.map((i) => `"${i.path.join(".")}" ${i.message}`).join("; ")}`);
}

const data = result.data;
const { social } = data;
const googleScholar = `https://scholar.google.com/citations?user=${social.google_scholar}`;

// Profile links in footer order; `key` names the service.
const links = [
	social.telegram && { key: "telegram", label: "Telegram", url: `https://t.me/${social.telegram}` },
	social.orcid && { key: "orcid", label: "ORCID", url: `https://orcid.org/${social.orcid}` },
	{ key: "google_scholar", label: "Google Scholar", url: googleScholar },
	social.x && { key: "x", label: "X", url: `https://x.com/${social.x}` },
	social.threads && { key: "threads", label: "Threads", url: `https://www.threads.com/@${social.threads}` },
	social.lab && { key: "lab", label: "Lab website", url: social.lab },
].filter((l): l is { key: string; label: string; url: string } => Boolean(l));

// Site-wide details from src/data/site.yml.
export const site = { ...data, google_scholar: googleScholar, links };
