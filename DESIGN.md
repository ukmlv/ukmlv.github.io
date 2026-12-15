# Design brief: kamilov.io

Personal academic site of Ulugbek S. Kamilov. This file records the design decisions.
Follow it for every visual change. If a request conflicts with it, ask before deviating.

## Principles

- Compact, single column, with generous whitespace. Everything on a page in one scroll.
- One text typeface, plus a monospace for buttons and tags; one accent color.
  The only decoration is the ikat diamond logo.
- No decorative pattern bands, hero sections, call-to-action buttons, or cards.
- Easy to edit: every color, font, and size is a named token in one place
  (`src/styles/global.css`). Content lives in Markdown, YAML, and BibTeX, never in page code.

## Layout

- Reading column: max-width 820px, side padding 28px.
- Top bar: logo at the left, nav at the right (About, Publications, Team, Teaching, CV),
  then the day/night toggle (moon/sun icon button). No border under the top bar.
- Home page: the logo stands alone. Every other page: the logo is followed by
  "Ulugbek S. Kamilov" (weight 500); logo and name together link to `/`.
- Current nav item: ink color with a 1px accent underline. Other nav items: muted.
- Footer: thin top border, centered row of social icons (Telegram, ORCID, Google Scholar,
  X, Threads, lab site), each a 44px target with an aria-label, then a small muted
  copyright line.

## Color tokens

| Token        | Day       | Night     | Use                        |
| ------------ | --------- | --------- | -------------------------- |
| background   | `#FFFFFF` | `#14162A` | page                       |
| ink          | `#20222F` | `#F1EADF` | text                       |
| muted        | `#666672` | `#A9A6B8` | dates, authors, captions   |
| accent       | `#B3263A` | `#F0768A` | links, current nav, focus  |
| accent-hover | `#8E1D2D` | `#F7A3B1` | link hover                 |
| line         | `#E6E6EA` | `#2B2E47` | hairlines, dividers        |
| line-strong  | `#94949E` | `#626278` | outlines of controls (3:1) |
| surface      | `#F7F7F9` | `#0F1122` | rare panel backgrounds     |
| gold         | `#8B6508` | `#E9B95A` | award text                 |

- Night mode is a full theme, switched by `data-mode="night"` on `<html>`.
  Default to the system preference; the toggle overrides it and the choice is remembered.
- Links: accent color, no underline; underline on hover.
  Exception: thesis titles on the Team page are in ink italics (linked or not), and
  turn accent with an underline on hover or focus when they are links. Names stay in accent.
- Body text and link text must keep a contrast ratio of at least 4.5:1 in both modes.

## Typography

- Typeface: Newsreader for all text (weights 400 and 500), self-hosted
  (Fontsource, variable font with its optical-size axis), no requests to Google.
  Fallback: `Georgia, serif`.
  Keep the family in a single token so switching is a one-line change
  (IBM Plex Sans at 14.5px body was the alternative considered).
- Body: 16px, line-height 1.65, lining tabular numerals.
- Name (home page h1) and page titles: 31px, weight 500, line-height 1.2.
- Section headings (h2): 22px, weight 500.
- Emphasis within text (paper titles, the name next to the logo): weight 500.
  Do not use weights above 500.
- Tagline under the name: body size, muted.
- Monospace: IBM Plex Mono (weights 400 and 500), self-hosted (Fontsource), in the
  `--font-mono` token, for buttons and tags only. Labels are 12.5px (monospace looks
  larger than the serif), normal letter spacing; weight 500 for venue tabs and the
  selected filter pill, 400 otherwise. Used for:
  - venue tabs on Publications (including the thesis tabs);
  - filter pills and their counts;
  - per-paper link labels (arXiv, PDF, HTML, Code, Website, Bib) and the Bib panel's Copy;
  - the keyboard hint in the search box;
  - award labels;
  - link buttons on course pages (e.g. Canvas) and the 404 page's Search button;
  - BibTeX code (`pre`/`code`).

  Not for prose, headings, nav links, links inside sentences, the search field's
  text and placeholder, the "Showing X of Y" line, or "and N more authors".

## Home page

- Name and tagline at the left; round portrait (104px) at the right, vertically centered.
  On phones the portrait goes above the name.
- Bio: justified with automatic hyphenation. Left-aligned on phones (under 560px).
- News: two-column rows. Date at the left (104px column, muted, same font and size as the
  item, baseline-aligned). Item text at the right, left-aligned, never justified.
- No "hanging words": a paragraph, news item, or publication title must never end with a
  line holding a single word. Use `text-wrap: pretty`, and also bind the last two words
  with a non-breaking space when rendering.

## Publications page

- Title, then a one-line muted intro with the Google Scholar link.
- Search box ("Search publications") with a search icon and a ⌘K hint; Cmd/Ctrl+K focuses it.
  Keep the existing behavior: matches title, authors, venue, year; syncs `?q=` and `?type=`.
- Type filters as pill buttons with counts, then "Showing X of Y". The selected pill is
  filled with ink (background = ink, text = background).
- Entries: venue tab in the left column (same 104px column as news dates). At the right:
  title (weight 500), authors (muted, the highlighted author from site.yml, "U. S. Kamilov", in ink, weight 500), venue line
  (muted), then plain text links in accent (arXiv, PDF, HTML, Code, Website, Bib).
- Venue tabs: soft tinted background with darker text, radius 6px, weight 500, slightly
  smaller than body. Colored by family, not per venue:

| Family               | Day bg / text         | Night bg / text       |
| -------------------- | --------------------- | --------------------- |
| Preprint             | `#FBE9EA` / `#B3263A` | `#3A1A28` / `#F0768A` |
| Journal              | `#DFF3EF` / `#0F6B5C` | `#12352F` / `#6FD3BF` |
| Selective conference | `#E8EAF8` / `#3B459E` | `#23284F` / `#A9B2F5` |
| Conference           | `#EEEEF1` / `#4A4D5E` | `#2B2E47` / `#C9C7D6` |
| Thesis               | `#FBF0D9` / `#8A5A00` | `#3A2C10` / `#E9B95A` |

## Logo: ikat diamond

A stepped diamond with slightly offset rows, like the feathered edge of ikat cloth.
Outer shape in accent, middle in ink, core in background, so it adapts to both modes.
Use it at 32px in the top bar and as the favicon.

```html
<svg viewBox="0 0 80 80" aria-hidden="true">
  <g fill="var(--color-accent)">
    <rect x="37" y="10" width="8" height="6" />
    <rect x="29" y="16" width="20" height="6" />
    <rect x="25" y="22" width="32" height="6" />
    <rect x="17" y="28" width="44" height="6" />
    <rect x="13" y="34" width="56" height="6" />
    <rect x="11" y="40" width="56" height="6" />
    <rect x="19" y="46" width="44" height="6" />
    <rect x="23" y="52" width="32" height="6" />
    <rect x="31" y="58" width="20" height="6" />
    <rect x="35" y="64" width="8" height="6" />
  </g>
  <g fill="var(--color-ink)">
    <rect x="37" y="22" width="8" height="6" />
    <rect x="29" y="28" width="20" height="6" />
    <rect x="25" y="34" width="32" height="6" />
    <rect x="23" y="40" width="32" height="6" />
    <rect x="31" y="46" width="20" height="6" />
    <rect x="35" y="52" width="8" height="6" />
  </g>
  <g fill="var(--color-background)">
    <rect x="37" y="34" width="8" height="6" />
    <rect x="35" y="40" width="8" height="6" />
  </g>
</svg>
```

## Accessibility

- Interactive targets at least 44px in the footer and top bar; visible focus ring in accent.
- Icon-only links and buttons carry an aria-label; decorative icons are aria-hidden.
- The site must be fully usable at phone width: nav wraps, two-column rows stack.

## Migration constraints (do not break)

- URLs stay as on the current site: `/`, `/publications/`, `/team/`, `/teaching/`, `/cv/`,
  `/news/`, always with a trailing slash. Files under `/assets/pdf/` and `/assets/img/`
  keep their paths.
- Google Analytics ID `G-JRCPT6HKBW` and the Search Console verification from the
  al-folio `_config.yml` are added only at launch, not during development.
- News files and `papers.bib` stay al-folio compatible.
