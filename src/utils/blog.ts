// Blog posts (src/content/blog/*.md): which posts are shown, their URLs, and
// whether the blog appears at all. Used by the /blog/ pages, the feed
// (src/pages/[feed].xml.ts), and the nav and feed link in BaseLayout.astro and 404.astro.
//
// The blog is built only when `blog: enabled: true` in src/data/site.yml and there
// is at least one post to show. Otherwise getPosts() returns nothing, so the blog
// routes build no pages and the nav has no Blog item: the site is as without a blog.
import { getCollection, type CollectionEntry } from "astro:content";
import { site } from "./site";

export type Post = CollectionEntry<"blog">;

// al-folio names post files 2026-12-14-my-post.md; the URL uses only "my-post".
const DATE_PREFIX = /^\d{4}-\d{2}-\d{2}-/;

export const postSlug = (post: Post) => post.id.replace(DATE_PREFIX, "");
export const postYear = (post: Post) => String(post.data.date.getUTCFullYear());

// /blog/2026/my-post/, the al-folio permalink format.
export const postUrl = (post: Post) => `/blog/${postYear(post)}/${postSlug(post)}/`;

// Drafts are shown by "npm run dev" (so they can be previewed) and left out of builds.
const isShown = (post: Post) => !post.data.draft || !import.meta.env.PROD;

let noteShown = false;

// Every post to show, newest first; none when the blog is switched off.
export async function getPosts() {
	if (!site.blog.enabled) return [];
	const posts = (await getCollection("blog", isShown)).sort(
		(a, b) => b.data.date.getTime() - a.data.date.getTime() || b.id.localeCompare(a.id),
	);
	// Two files can give the same URL (2026-01-05-notes.md and 2026-03-01-notes.md).
	const seen = new Map<string, string>();
	for (const post of posts) {
		const other = seen.get(postUrl(post));
		if (other) throw new Error(`src/content/blog: "${other}" and "${post.id}" both make ${postUrl(post)}; rename one`);
		seen.set(postUrl(post), post.id);
	}
	if (posts.length === 0 && !noteShown) {
		noteShown = true;
		console.log(
			"[blog] blog.enabled is true in src/data/site.yml, but there are no published posts " +
				"(drafts don't count), so no blog pages, menu item or feed were made.",
		);
	}
	return posts;
}

// Whether the Blog nav item and the feed link are shown.
export const blogIsVisible = async () => (await getPosts()).length > 0;
