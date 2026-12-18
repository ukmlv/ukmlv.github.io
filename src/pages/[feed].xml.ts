// /feed.xml: an RSS feed of the blog posts (@astrojs/rss), linked from every page's
// <head> by BaseLayout.astro. The file name is a parameter only so getStaticPaths
// can build no feed at all when the blog is off (even if publish_posts builds the
// posts) or has no posts (src/utils/blog.ts).
import rss from "@astrojs/rss";
import type { APIRoute, GetStaticPaths } from "astro";
import { blogIsVisible, getPosts, postUrl } from "../utils/blog";
import { site } from "../utils/site";

export const getStaticPaths = (async () => {
	return (await blogIsVisible()) ? [{ params: { feed: "feed" } }] : [];
}) satisfies GetStaticPaths;

export const GET: APIRoute = async (context) => {
	const posts = await getPosts();
	return rss({
		title: `Blog · ${site.name}`,
		description: `Blog posts by ${site.name}.`,
		site: context.site!,
		items: posts.map((post) => ({
			title: post.data.title,
			description: post.data.description,
			pubDate: post.data.date,
			link: postUrl(post),
		})),
	});
};
