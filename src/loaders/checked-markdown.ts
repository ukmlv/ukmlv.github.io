// Loads Markdown files (news and about.md, see src/content.config.ts) like Astro's
// glob loader, and checks the raw text of each file:
// - a link with an empty URL, such as [paper](), gets a warning naming the file and
//   line, so a forgotten link doesn't go live unnoticed;
// - with `checkDate`, the front-matter date must be a real date. This has to look at
//   the raw text: the YAML reader quietly turns 2026-12-33 into January 2, 2027.
import { readFile } from "node:fs/promises";
import { relative, resolve, sep } from "node:path";
import { glob, type Loader } from "astro/loaders";
import { NEWS_DATE_HELP, parseNewsDate, rawFrontMatterDate } from "../utils/news-date";

// [text]() or [text](<>); the text may span lines and contain [brackets].
const EMPTY_LINK = /\[((?:[^[\]]|\[[^\]]*\])*)\]\(\s*(?:<\s*>)?\s*\)/g;

interface Options {
	// Which files in `base` to load (default: all .md files, in subfolders too).
	pattern?: string;
	// Check the front-matter `date` (news files).
	checkDate?: boolean;
}

export function checkedMarkdown(base: string, { pattern = "**/*.md", checkDate = false }: Options = {}): Loader {
	const loader = glob({ base, pattern });
	const dir = resolve(base) + sep;
	return {
		...loader,
		load: async (context) => {
			await loader.load(context);

			// Warnings are logged; a bad date is returned as an error message.
			const check = async (path: string) => {
				const text = await readFile(path, "utf8").catch(() => undefined);
				if (text === undefined) return undefined;
				const file = relative(process.cwd(), path);
				for (const m of text.matchAll(EMPTY_LINK)) {
					const line = text.slice(0, m.index).split("\n").length;
					const label = m[1].replace(/\s+/g, " ").trim();
					context.logger.warn(`${file}:${line}: link "${label}" has an empty URL`);
				}
				const date = checkDate ? rawFrontMatterDate(text) : undefined;
				if (date !== undefined && parseNewsDate(date) === undefined) {
					return `${file}: "date" ${NEWS_DATE_HELP} and be a real day, got "${date}"`;
				}
				return undefined;
			};

			// While building: stop at the first bad file.
			for (const entry of context.store.values()) {
				if (!entry.filePath) continue;
				const error = await check(resolve(entry.filePath));
				if (error) throw new Error(error);
			}

			// In the dev server: check a file again when it changes, and print any error.
			const onChange = async (path: string) => {
				const matches =
					pattern === "**/*.md" ? path.startsWith(dir) && path.endsWith(".md") : path === resolve(base, pattern);
				if (!matches) return;
				const error = await check(path);
				if (error) context.logger.error(error);
			};
			context.watcher?.on("change", onChange);
			context.watcher?.on("add", onChange);
		},
	};
}
