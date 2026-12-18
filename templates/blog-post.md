---
# Blog post: listed on /blog/ and in the feed (/feed.xml), with its own page at
# /blog/<year>/<name>/. In src/data/site.yml, blog: enabled: true builds all of
# that; enabled: false with publish_posts: true builds only the post pages,
# which nothing on the site links to (share them by address); both false
# build nothing of the blog.
#
# Copy this file to src/content/blog/ and name it after the date plus a few
# words, al-folio style: src/content/blog/2027-01-15-plug-and-play.md
# (lowercase, no spaces). The date at the start of the name is left out of the
# address, so this post is at /blog/2027/plug-and-play/. The year comes from
# `date` below. Don't rename the file after the post is public.
#
# Lines starting with # are comments; you can delete them in your copy.

# Title: the page heading, the link on /blog/, the browser tab and the feed.
# Required. Put it in quotes if it contains a colon.
title: "Plug-and-play priors: a short tour"

# Date of the post, as YYYY-MM-DD (optionally with a time). Required.
date: 2027-01-15

# One sentence: shown under the title on /blog/, in link previews and in the
# feed. Required.
description: How a denoiser can stand in for a proximal operator, and when that converges.

# true while you are writing: the post shows in "npm run dev" (with a Blog menu
# item, even if it is the only post) but never on the built site. Delete the
# line, or set it to false, to publish. Optional.
draft: true

# Date of a later revision, as YYYY-MM-DD: shown as "Updated Jan 20, 2027"
# next to the date. Must not be before `date`. Optional.
# updated: 2027-01-20

# Language of the post: en (the default) or ru (allowed values in
# src/utils/languages.ts). Sets the page language for browsers, search engines
# and the site search, and the link preview's locale; the menu, footer and date
# stay in English. Cyrillic text is shown in the site's font. Optional.
# lang: ru

# Link-preview picture (social media, messengers): a file in public/, written
# as its address, plus a short description of it. Both or neither; without them
# the site's default preview image is used. A 2:1 picture works best. Optional.
# image: /assets/img/blog/plug-and-play/preview.jpg
# image_alt: "Diagram of the plug-and-play iteration"
---

Write the post in Markdown: paragraphs separated by blank lines, **bold**, _italics_, [links](https://example.com) and lists.

## A section heading

Use ## for section headings and ### below them.

## Math

Inline math goes between single dollar signs: the loss $f(x) = \tfrac{1}{2}\|Ax - y\|_2^2$ sits in the sentence. Display math goes between double dollar signs, on lines of its own:

$$
\widehat{x} = \operatorname*{arg\,min}_{x} \left\{ f(x) + \tau \|Dx\|_1 \right\}
$$

Several aligned lines use the aligned environment (& marks where lines line up, \\ ends a line):

$$
\begin{aligned}
x^{k+1} &= \operatorname{prox}_{\gamma g}\left(x^k - \gamma \nabla f(x^k)\right) \\
&= \mathsf{D}_\sigma\left(x^k - \gamma \nabla f(x^k)\right).
\end{aligned}
$$

Shortcuts from src/markdown/math-macros.mjs work in every post: $\prox$, $\E[X]$, $\norm{x}$, $\abs{x}$, $\inner{x}{y}$, $A^\T$ (and KaTeX's own $\argmin$, $\R$). To add one, see EDITING.md, "Add a math shortcut".

A dollar sign that is not math, like a grant of \$500,000, gets a backslash before it.

## Code

Put code between lines of three backticks, with the language after the first:

```python
x = prox(x - step * A.T @ (A @ x - y), step)
```

Inline code goes between single backticks: `npm run dev`.

## Images

Each post's images go in their own folder, public/assets/img/blog/<name>/, named like the post's address without the date (for this example post: public/assets/img/blog/plug-and-play/). Copy the image there and link it with a path starting with /assets/. Images fill the text column with rounded corners; keep photos under about 250 KB. Text in quotes after the path becomes the caption below the image; the text in brackets describes the image for screen readers.

![A cosine that decays inside two dashed envelopes](/assets/img/blog/plug-and-play/damped-cosine.svg "A damped cosine between its two envelopes.")

## Footnotes and tables

A footnote marker goes in the text like this.[^1] The note itself can be anywhere in the file; notes are listed at the end of the post.

| Method   | Iterations | PSNR (dB) |
| -------- | ---------: | --------: |
| Gradient |        500 |     28.41 |
| PnP      |         60 |     31.27 |

[^1]: The text of the footnote.
