// The content collections and their rules: what each data and content file may
// contain. A file that breaks a rule stops the build with a message naming the file,
// the entry and the field. The fields are documented for editors in the header of
// each data file and in templates/.
import { existsSync } from "node:fs";
import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";
import { bibtexLoader } from "./loaders/bibtex";
import { checkedMarkdown } from "./loaders/checked-markdown";
import { yamlFileLoader } from "./loaders/yaml-file";
import { LANGUAGES } from "./utils/languages";
import { NEWS_DATE_HELP, parseNewsDate } from "./utils/news-date";
import { SEASONS, termKey } from "./utils/terms";

const slugify = (s: string) =>
	s
		.toLowerCase()
		.normalize("NFKD")
		.replace(/[^\w\s-]/g, "")
		.trim()
		.replace(/[\s_]+/g, "-");

const TEAM_FILE = "src/data/team.yml";
const PAPERS_FILE = "src/data/papers.bib";

const team = defineCollection({
	// Astro skips list items without an `id`, so derive one from the name.
	loader: yamlFileLoader(TEAM_FILE, (data) =>
		((data ?? []) as Record<string, unknown>[]).map((item, i) => ({
			id: typeof item?.name === "string" ? slugify(item.name) : `entry-${i + 1}`,
			...item,
		})),
	),
	schema: z
		.object({
			name: z.string().min(1),
			type: z.enum(["phd", "postdoc"]),
			current: z.boolean().default(false),
			institution: z.string().optional(),
			photo: z.string().min(1),
			website: z.url().optional(),
			current_role: z
				.union([z.string(), z.array(z.string()).min(1)])
				.transform((v) => (typeof v === "string" ? [v] : v))
				.optional(),
			thesis: z.string().optional(),
			// Full URL of the thesis; the title links to it.
			thesis_url: z.url().optional(),
			year: z.number().int().optional(),
			focus: z.string().optional(),
		})
		.superRefine((m, ctx) => {
			if (m.current && !m.institution) {
				ctx.addIssue({
					code: "custom",
					path: ["institution"],
					message: `${m.name}: current members require "institution"`,
				});
			}
			if (m.thesis_url !== undefined && m.thesis === undefined) {
				ctx.addIssue({
					code: "custom",
					path: ["thesis_url"],
					message: `${m.name}: "thesis_url" needs a "thesis" title to link`,
				});
			}
			if (!m.current && m.year === undefined) {
				ctx.addIssue({
					code: "custom",
					path: ["year"],
					message: `${m.name}: alumni (current: false or omitted) require "year"`,
				});
			}
		}),
});

const VENUES_FILE = "src/data/venues.yml";

// Keyed by the `abbr` field of papers.bib entries.
const venues = defineCollection({
	loader: yamlFileLoader(VENUES_FILE),
	schema: z.object({
		url: z.url().optional(),
		color: z
			.string()
			.regex(/^#[0-9a-fA-F]{3,8}$/, 'must be a hex color like "#1F257F"')
			.optional(),
		selective: z.boolean().default(false),
	}),
});

const optionalText = z.string().min(1).optional();

const papers = defineCollection({
	loader: bibtexLoader({ file: PAPERS_FILE, venuesFile: VENUES_FILE }),
	schema: z.object({
		// Unique even when papers.bib repeats a key; `key` is the BibTeX key as written.
		id: z.string(),
		key: z.string(),
		type: z.string(),
		// Position in papers.bib, used to keep the file order within a year.
		order: z.number().int(),
		title: z.string().min(1),
		authors: z.array(z.string()).min(1),
		abbr: optionalText,
		venue: optionalText,
		volume: optionalText,
		number: optionalText,
		pages: optionalText,
		address: optionalText,
		// Theses only (@phdthesis / @mastersthesis).
		school: optionalText,
		advisors: z.array(z.string()).min(1).optional(),
		thesis: z.enum(["PhD", "MS"]).optional(),
		year: z.coerce.number().int(),
		award: optionalText,
		arxiv: optionalText,
		// A URL, or a file in public/assets/pdf/ (al-folio's bare `pdf={name.pdf}`).
		pdf: z.union([z.url(), z.string().regex(/^\/assets\/pdf\/[^/]+$/)]).optional(),
		html: z.url().optional(),
		doi: optionalText,
		code: z.url().optional(),
		website: z.url().optional(),
		category: z.enum(["journal", "selective", "conference"]).optional(),
		bibtex: z.string(),
	}),
});

// YAML may already have turned a plain date into a Date (UTC); other values are
// read by parseNewsDate. Impossible days are caught by checkedMarkdown on the raw text.
const dateField = (field: string) =>
	z.union([z.date(), z.string()]).transform((value, ctx) => {
		if (value instanceof Date) return value;
		const date = parseNewsDate(value);
		if (!date) {
			ctx.addIssue({ code: "custom", message: `"${field}" ${NEWS_DATE_HELP}, got "${value}"` });
			return z.NEVER;
		}
		return date;
	});

// al-folio news files. Other front-matter fields (layout, related_posts, ...) are ignored.
const news = defineCollection({
	loader: checkedMarkdown("src/content/news", { checkDates: ["date"] }),
	schema: z.object({
		date: dateField("date"),
		// With a title the item is a full post with its own page; without one it is a one-line item.
		title: z.string().min(1).optional(),
		// Legacy al-folio flag: inline: true makes it a one-line item even with a title.
		inline: z.boolean().optional(),
	}),
});

// Blog posts (src/content/blog/*.md), built only when blog.enabled or
// blog.publish_posts is true in src/data/site.yml (see src/utils/blog.ts). Other front-matter fields (layout,
// tags, ...) are ignored, so al-folio posts can be copied in.
const blog = defineCollection({
	loader: checkedMarkdown("src/content/blog", { checkDates: ["date", "updated"] }),
	schema: z
		.object({
			title: z.string().min(1),
			date: dateField("date"),
			// One sentence: shown under the title on /blog/ and in link previews and the feed.
			description: z.string().min(1),
			// draft: true shows the post in "npm run dev" only, never on the built site.
			draft: z.boolean().default(false),
			updated: dateField("updated").optional(),
			// Language of the post's text, for browsers, search engines and the site
			// search (src/utils/languages.ts). The menu, footer and dates stay in English.
			lang: z.enum(LANGUAGES, { error: `"lang" must be one of: ${LANGUAGES.join(", ")}` }).default("en"),
			// Link-preview image (og:image and the Twitter card): a file in public/,
			// written as its address, e.g. /assets/img/blog/my-post/preview.jpg. Without it the
			// site's default preview image (public/og-default.png) is used.
			image: z
				.string()
				.regex(/^\/\S+$/, 'must be an address starting with "/", e.g. /assets/img/blog/my-post/preview.jpg')
				.refine((path) => existsSync(`public${path}`), { message: "is not a file in public/" })
				.optional(),
			// Describes `image` for screen readers in link previews; required with it.
			image_alt: z.string().min(1).optional(),
		})
		.superRefine((post, ctx) => {
			if (post.image && !post.image_alt) {
				ctx.addIssue({
					code: "custom",
					path: ["image_alt"],
					message: `"${post.title}": "image_alt" (a short description of the image) is required with "image"`,
				});
			}
			if (post.updated && post.updated < post.date) {
				ctx.addIssue({
					code: "custom",
					path: ["updated"],
					message: `"${post.title}": "updated" must be a real day, on or after "date"`,
				});
			}
		}),
});

// Legacy al-folio `semester_sort` suffixes. Summer has none, so Summer courses must omit the field.
const LEGACY_SORT: Record<string, number | undefined> = { Spring: 1, Fall: 2 };

// al-folio course files. Other front-matter fields (layout, ...) are ignored.
const teaching = defineCollection({
	loader: glob({ base: "src/content/teaching", pattern: "**/*.md" }),
	schema: z
		.object({
			title: z.string().min(1),
			course: z.string().min(1),
			institution: z.string().min(1),
			description: z.string().min(1),
			year: z.number().int(),
			semester: z.enum(SEASONS),
			semester_id: z.string().optional(),
			semester_sort: z.string().optional(),
			links: z.array(z.object({ label: z.string().min(1), url: z.url() })).default([]),
		})
		.superRefine((c, ctx) => {
			const term = `${c.semester} ${c.year}`;
			if (c.semester_id !== undefined && c.semester_id !== term) {
				ctx.addIssue({
					code: "custom",
					path: ["semester_id"],
					message: `"semester_id" ("${c.semester_id}") must match year + semester ("${term}"), or be removed`,
				});
			}
			if (c.semester_sort !== undefined) {
				const suffix = LEGACY_SORT[c.semester];
				const expected = suffix === undefined ? undefined : `${c.year}-${suffix}`;
				if (c.semester_sort !== expected) {
					ctx.addIssue({
						code: "custom",
						path: ["semester_sort"],
						message:
							expected === undefined
								? `"semester_sort" has no legacy value for ${c.semester} terms; remove it`
								: `"semester_sort" ("${c.semester_sort}") must match year + semester ("${expected}"), or be removed`,
					});
				}
			}
		})
		.transform(({ semester_id, semester_sort, ...c }) => {
			const term = `${c.semester} ${c.year}`;
			return { ...c, term, termOrder: termKey(term) };
		}),
});

// Home page tagline, news count and bio (src/content/about.md).
const about = defineCollection({
	loader: checkedMarkdown("src/content", { pattern: "about.md" }),
	schema: z.object({
		tagline: z.string().min(1),
		news_count: z.number().int().positive().default(10),
	}),
});

export const collections = { about, team, venues, papers, news, teaching, blog };
