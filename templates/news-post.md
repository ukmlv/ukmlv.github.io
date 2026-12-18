---
# Full news post: gets its own page at /news/<file name>/, and the home page
# and /news/ show its title as a link to that page.
#
# Copy this file to src/content/news/ and name it after the date plus a few
# words, e.g. src/content/news/20270115_nsf_career.md (lowercase, no
# spaces). The file name becomes the page address:
# /news/20270115_nsf_career/. Don't rename it after the post is public.
#
# Lines starting with # are comments; you can delete them in your copy.

# Date of the post, as YYYY-MM-DD, optionally with a time. Required.
date: 2027-01-15 08:00:00-0400

# Title: shown in lists, as the page heading and in the browser tab.
# Required for a full post. Put it in quotes if it contains a colon.
title: "NSF CAREER Award: learning-based imaging"

# Keep these lines: they keep the file compatible with al-folio sites.
# "inline: false" (or leaving inline out) makes this a full post.
layout: post
inline: false
related_posts: false
---

The first sentence is used as the summary in search results and link previews, so make it say what happened. I received an [NSF CAREER Award](https://www.nsf.gov/) for research on learning-based computational imaging.

Write the rest as ordinary Markdown: paragraphs separated by blank lines, **bold**, [links](https://example.com), and lists:

- one item
- another item

## A section heading

Use ## for section headings (shown at 21px).

An image goes in public/assets/img/news/<name>/ (the file name without the date, with hyphens) and between paragraphs as one line of HTML, centered and at most 400 px wide; see "Add a full news post" in EDITING.md and src/content/news/20261218_qist_award.md (or, for a tall image with a caption, src/content/news/20261218_sciadv_published.md).
