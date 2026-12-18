// Blog posts (src/content/blog/*.md): which posts are shown, their URLs, and
// whether the blog appears at all. Used by the /blog/ pages, the feed
// (src/pages/[feed].xml.ts), and the nav and feed link in BaseLayout.astro and 404.astro.
//
// Two switches in src/data/site.yml decide what is built:
// - blog.enabled: true: the posts, /blog/, the feed and the Blog menu item (the
//   last three only once there is a post to show: blogIsVisible()).
// - blog.enabled: false, blog.publish_posts: true: only the post pages, which
//   nothing links to (no /blog/, feed, menu item or "All posts" link).
// - both false: getPosts() returns nothing, so the blog routes build no pages and
//   the nav has no Blog item: the site is as without a blog.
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

// Whether post pages are built at all.
const postsAreBuilt = site.blog.enabled || site.blog.publish_posts;

// Every post that gets a page, newest first; none when nothing of the blog is built.
export async function getPosts() {
	if (!postsAreBuilt) return [];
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
	if (site.blog.enabled && posts.length === 0 && !noteShown) {
		noteShown = true;
		console.log(
			"[blog] blog.enabled is true in src/data/site.yml, but there are no published posts " +
				"(drafts don't count), so no blog pages, menu item or feed were made.",
		);
	}
	return posts;
}

// Whether the blog is visible: the Blog nav item, /blog/, the feed and its link,
// and the "All posts" link on post pages. Never with blog.enabled: false, even
// when publish_posts builds the posts.
export const blogIsVisible = async () => site.blog.enabled && (await getPosts()).length > 0;
