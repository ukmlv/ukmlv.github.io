// Reads the YAML data files (src/data/team.yml, venues.yml, site.yml) so that a
// typing mistake stops the build with the file name and line, e.g.
//   src/data/team.yml: Nested mappings are not allowed ... at line 87, column 4
// Astro's own file loader only logs "Error reading data" and carries on without the
// data, which would publish an empty Team page.
import { readFileSync } from "node:fs";
import { file, type Loader } from "astro/loaders";
import { parse } from "yaml";

// The parsed contents of a YAML text, or an error naming `path` and the line.
export function parseYaml(text: string, path: string): unknown {
	try {
		return parse(text);
	} catch (error) {
		throw new Error(`${path}: ${(error as Error).message}`);
	}
}

// What Astro's file loader accepts from a parser: a list of entries, or entries by id.
type FileLoaderData = Awaited<ReturnType<NonNullable<NonNullable<Parameters<typeof file>[1]>["parser"]>>>;

export const readYamlFile = (path: string) => parseYaml(readFileSync(path, "utf8"), path);

// Astro's file loader for a YAML file, with `toEntries` to reshape the parsed data
// (e.g. give each list item an id). The file is checked before Astro reads it, so a
// broken file fails the build; in the dev server, a mistake made while it runs is
// printed in the terminal.
export function yamlFileLoader(path: string, toEntries: (data: unknown) => unknown = (data) => data): Loader {
	const loader = file(path, {
		parser: (text) => {
			try {
				return toEntries(parseYaml(text, path)) as FileLoaderData;
			} catch (error) {
				console.error((error as Error).message);
				throw error;
			}
		},
	});
	return {
		...loader,
		load: async (context) => {
			readYamlFile(path);
			await loader.load(context);
		},
	};
}
