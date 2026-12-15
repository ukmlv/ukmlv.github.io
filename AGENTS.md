# Project guide

Personal academic site of Ulugbek S. Kamilov (https://kamilov.io), built with Astro and Tailwind v4 (`@tailwindcss/vite`, plus `@tailwindcss/typography`). It started from the codebase of the Computational Imaging Group's site (https://cig.ece.wisc.edu); its content comes from the earlier al-folio site (ukmlv.github.io). This is a private repository with no deployment yet: there is no GitHub Actions workflow, and nothing publishes from it.

**Follow `DESIGN.md` for all visual work** (layout, colors, typography, components). If a request conflicts with it, ask before deviating.

## Where content lives

| File                                       | Controls                                                                                                                                                                                                                                                                                                                                                                |
| ------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/data/site.yml`                        | Name, affiliation, default page `description`, profile IDs under `social` (Telegram, ORCID, Google Scholar, X, Threads, lab site URL) and optional `google_site_verification` (add only at launch). Read by `src/utils/site.ts`, which builds the profile URLs, and used in the header, footer, tab titles, meta tags and the homepage `Person` JSON-LD.                |
| `src/content/about.md`                     | Home page: `tagline` (one line; Markdown links and `**bold**` only, via `src/utils/inline-markdown.ts`), optional `news_count` (default 10), and the bio as the Markdown body (`about` collection).                                                                                                                                                                     |
| `src/data/team.yml`                        | PhD students and postdocs, current and alumni (`team` collection; `type` is `phd` or `postdoc`). Photos (square, at least 216 px) are in `src/assets/team/` and go through `astro:assets` (72 px circle at 1x/2x/3x, AVIF/WebP); a missing file shows a placeholder and a build warning. Alumni can have `thesis` and `thesis_url` (a full URL; the title links to it). |
| `src/data/papers.bib`                      | Publications, parsed by `src/loaders/bibtex.ts` (al-folio-style fields: `abbr`, `arxiv`, `pdf`, `code`, `award`, …). As in al-folio, a `pdf` that is a bare filename means `/assets/pdf/<name>`; the build warns if the file is not in `public/assets/pdf/`.                                                                                                            |
| `src/data/venues.yml`                      | Keyed by BibTeX `abbr`: venue URL (the venue tab links to it) and `selective` flag. The old `color` field is no longer read (tabs are colored by family); existing values stay.                                                                                                                                                                                         |
| `public/assets/img/`, `public/assets/pdf/` | Files kept at their al-folio URLs (`/assets/img/kamilov.jpg` is the home page portrait; `/assets/pdf/` holds the CV and theses).                                                                                                                                                                                                                                        |
| `src/content/teaching/*.md`                | al-folio course files (`teaching` collection): title, course code, institution, description, year, semester, optional links.                                                                                                                                                                                                                                            |
| `src/content/news/*.md`                    | al-folio news files. A file with a `title` gets its own page; one without a title (or with `inline: true`) is a one-line item.                                                                                                                                                                                                                                          |

Each YAML file starts with a comment header that documents its fields. Keep that header up to date when you change a schema.

## Pages and components

- `src/layouts/BaseLayout.astro` holds the top bar (`Logo` alone on the home page, logo + name elsewhere; nav About, Publications, Team, Teaching, CV, marking the current page with `aria-current="page"` and, on pages below a nav item such as a course under /teaching/, that item with `aria-current="true"`; the day/night toggle) and the footer (profile icons from `site.links`, copyright). A small inline script in `<head>` sets `data-mode` on `<html>` before first paint (saved choice in `localStorage` key `mode`, else the system preference). On phones the toggle sits next to the logo and the nav wraps below. Its `<head>` has the meta description, canonical URL, Open Graph/Twitter tags (`twitter:site` comes from `social.x` in site.yml), the optional Google verification tag and, on the homepage, `Person` JSON-LD. Props: `title`, `description` (default from site.yml), `image`/`imageAlt` (default `public/og-default.png`), `type` (`article` for news posts) and `noindex`.
- Every page passes a one-sentence `description`. News posts use the first sentence of the body (`newsSummary` in `src/utils/news.ts`), and course pages use their `description` field.
- `src/pages/404.astro` is the GitHub Pages 404 page (`noindex`, no canonical): a short message, links to the main pages (including News and CV), and a search form that submits `q` to /publications/ (outlined mono Search button).
- `src/pages/index.astro` shows the name (h1), tagline and portrait, the bio from `src/content/about.md`, and the latest `news_count` news items (`NewsItem`, via `src/utils/news.ts`) with a link to /news/. Bio, tagline and news text go through `typeset`/`typesetInline`/`typesetText` (`src/utils/typography.ts`) at build time: the last two words of each paragraph are bound with a non-breaking space, and en-dash compounds ("UW–Madison", "2010–2011") are kept on one line.
- `src/pages/team.astro` shows "PhD students", "Postdocs" (only when there are current postdocs) and "Alumni" (PhD and postdoc together, newest first), each a two-column grid of `TeamMember`s (one column on phones): 72px round photo, name linked to the website, muted role line, focus, and for alumni the thesis title (ink italics, accent with underline on hover/focus when linked by `thesis_url`; a DESIGN.md exception) and "Now: …" from `current_role`. No cards, borders or shadows.
- `src/pages/publications.astro` lists papers (`PaperEntry`) as Preprints, Published by year, and Theses. It has type filter pills (the selected one filled with ink) and a search box that syncs `?q=` and `?type=` to the URL; `|` in `q` means OR, and Cmd+K (Mac) or Ctrl+K focuses the box. `categoryOf` sets each entry's category (preprint, journal, selective, conference, thesis), which drives both the filter and the venue tab's family color (`bg-tab-<family>`/`text-tab-<family>-ink` tokens). `PaperEntry` shows the tab in the 104px label column, then title, authors ("U. S. Kamilov" in ink, 500), the italic venue line, award, and plain text links; the title and venue line go through `typesetText`.
- `src/pages/news.astro` groups news by year (muted year headings, `NewsItem` rows as on the home page). `src/pages/news/[...slug].astro` shows a full post: title, muted date, the body through `Prose`, and "← All news".
- `src/pages/teaching.astro` lists courses by term, newest first (via `src/utils/teaching.ts`), in the news-list pattern: the term once per group in the 104px label column (muted), then per course the title (500, links to the course page), a muted "code · institution" line and the description. `src/pages/teaching/[...slug].astro` shows one course: title, a muted "code · institution · term" line, outlined mono link buttons, then `rendered.html` through `Prose` (including any "Course Information" section), so local images in course files aren't supported.
- `src/components/Prose.astro` renders Markdown HTML (news posts, course pages): left-aligned, typeset, ink text, accent links at weight 400, h2 at `text-heading`/500.
- CV: `astro.config.mjs` `redirects` sends /cv/ to `/assets/pdf/kamilov_cv.pdf` (as on the old site), and "CV" is the last nav item.

## Design conventions

`DESIGN.md` is the design brief and wins over anything here. All pages (shell, home, Publications, Team, Teaching, News, 404) follow it.

- Every color, font and size is a token in `src/styles/global.css` (`@theme`): colors (`text-accent`, `hover:text-accent-hover`, `border-line`, …), `--font-body` (the one line to change the typeface), `text-body`/`text-title`/`text-heading`, `max-w-column` (820px), `px-gutter` (28px), `--spacing-label` (the 104px date/venue column), `size-portrait`, and the `bio:` breakpoint (560px). Night values override the same variables under `[data-mode="night"]`. Don't hard-code hex values in components.
- Borders: `border-line` for hairlines and dividers; `border-line-strong` (3:1 against the page) for the outlines of interactive controls such as inputs, unselected pills and outlined buttons. `text-gold` is for award text.
- Newsreader is self-hosted from `@fontsource-variable/newsreader` (opsz axis). Use weights 400 and 500 only (`font-medium` for emphasis); `b`, `strong`, `th` and `.prose` headings are capped at 500 in global.css, and `font-synthesis-weight` is off.
- Buttons and tags (venue tabs, filter pills, paper link labels, keyboard hints, award labels, course link buttons, the 404 Search button) use `font-mono text-label` (IBM Plex Mono from `@fontsource/ibm-plex-mono`, 12.5px; `font-medium` only for venue tabs and the selected pill). Prose, headings, nav and links inside sentences stay in Newsreader. See DESIGN.md "Monospace".
- Icons: `<Icon name="set:name" />` from `astro-icon`, inlined at build time from the installed `@iconify-json/simple-icons` and `@iconify-json/lucide` sets (`src/icons/` holds local SVGs, if any). No icon fonts, no CDNs.
- The logo is `src/components/Logo.astro` (ikat diamond, `fill-accent`/`fill-ink`/`fill-background`); the icon scripts read its rectangles, so edit it there only.
- Each page has one `h1`. Interactive targets in the top bar and footer are at least 44px (`min-h-11`/`size-11`), icon-only links and buttons have an `aria-label`, decorative icons get `aria-hidden`, and `:focus-visible` shows an accent outline.
- **Photo links** (`TeamMember`): the photo links to the same URL as the name, with `tabindex="-1"` and `aria-hidden` so it isn't announced twice.
- Images go through `astro:assets` `<Picture>` (AVIF/WebP, sized to their display box at 1x/2x/3x): team photos from `src/assets/team/`, and the home portrait imported from `public/assets/img/kamilov.jpg`, whose original stays at that URL. Don't hand team photos or the portrait to the page at full size.

## Rules

- Validate all data with Zod: collection schemas in `src/content.config.ts`, and an inline schema for site.yml. A bad entry must fail the build with an error that names the file, the entry and the field (use `superRefine` with custom messages).
- Don't edit content files (`src/data/*`, `src/content/**`, images, `public/assets/`) unless asked. If copied content fails validation, report the file, entry and error instead of editing it.
- Ask before deleting any file.
- Keep news files compatible with al-folio front matter (`date`, `title`, `inline`; other fields are ignored), and keep papers.bib valid BibTeX with al-folio fields, so both can be copied from or to an al-folio site.

## Workflow

- Astro 7 renders Markdown with Sätteri, so `markdown.remarkPlugins` doesn't work without adding `@astrojs/markdown-remark`.
- Restart the dev server after changing `src/content.config.ts` or adding a new data file. Hot reload doesn't pick these up.
- The build warns about Markdown links with an empty URL (`[text]()`) in news files and `about.md`, naming the file and line (`src/loaders/empty-links.ts`). Ask for the URL rather than guessing one.
- Before finishing, run `npm run check` (0 errors, warnings and hints) and `npm run build`, and check that both pass.
- `@types/node` is pinned to the Node 22 line to match `engines`; keep it in step if the minimum Node version changes.
- `@astrojs/sitemap` (pinned exactly) writes `sitemap-index.xml` from `site` in `astro.config.mjs`; `public/robots.txt` points to it, so update both if the domain changes.
- Icons and link preview: `node scripts/make-icons.mjs` writes `public/favicon.svg`, `favicon.ico`, `apple-touch-icon.png` and `icon-512.png` (sharp), and `node scripts/make-og-image.mjs` writes `public/og-default.png` (rendered in the installed Google Chrome via `playwright-core`, so it uses Newsreader; set `CHROME_PATH` for another Chromium). Both take the diamond from `Logo.astro` and the day colors from global.css (`scripts/logo.mjs`). Regenerate and commit them when the logo, colors, name or affiliation change.
- Screenshots: with a server running (`npm run dev`, or `npm run build && npm run preview`), `node scripts/screenshots.mjs [base URL]` saves the home, publications, `/publications/?type=journal&q=diffusion`, team, teaching, one course, news, one news post and 404 pages in day and night at 1280 and 390 px to `.screenshots/` (git-ignored), down to 2000 px for long pages. It also reports requests to other hosts, text heavier than 500, horizontal overflow, and whether Newsreader loaded, and exits with 1 if anything is wrong.

## Known issues

- `npm audit` reports a moderate advisory in `postcss-selector-parser` 6.0.10, pinned by `@tailwindcss/typography` 0.5.20 (the latest). It only runs at build time, on Tailwind's own selectors. Don't run `npm audit fix --force`: it downgrades typography to 0.5.4.

## Development

When starting the dev server, use background mode:

```
astro dev --background
```

Manage the background server with `astro dev stop`, `astro dev status`, and `astro dev logs`.

## Documentation

Full documentation: https://docs.astro.build

Consult these guides before working on related tasks:

- [Adding pages, dynamic routes, or middleware](https://docs.astro.build/en/guides/routing/)
- [Working with Astro components](https://docs.astro.build/en/basics/astro-components/)
- [Adding or managing content](https://docs.astro.build/en/guides/content-collections/)
- [Adding styles or using Tailwind](https://docs.astro.build/en/guides/styling/)
