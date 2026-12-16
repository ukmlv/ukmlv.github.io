# Design brief: kamilov.io

Personal academic site of Ulugbek S. Kamilov. This file records the design decisions.
Follow it for every visual change. If a request conflicts with it, ask before deviating.

## Principles

- Compact, single column, with generous whitespace. Everything on a page in one scroll.
- One text typeface, plus a monospace for buttons and tags; one accent color (cobalt
  blue, after Uzbek tilework) for links and interactive states. Pomegranate is a second,
  rare color, used only in the logo (scalloped edge and center) and the
  selective-conference venue tab. The only decoration is the suzani rosette logo.
- No decorative pattern bands, hero sections, call-to-action buttons, or cards.
- Easy to edit: every color, font, and size is a named token in one place
  (`src/styles/global.css`). Content lives in Markdown, YAML, and BibTeX, never in page code.

## Layout

- Reading column: max-width 890px, side padding 28px. The width is the narrowest
  (in 10px steps from 820px) at which the seven filter pills on Publications fit on one
  row in a 1280px-wide window. With the full label "Selective conference" they did not fit
  even at 900px, so that pill shows "Selective conf." (screen readers hear the full label).
- Top bar: logo at the left, nav at the right (About, Publications, Team, Teaching, CV),
  then the day/night toggle (moon/sun icon button). No border under the top bar.
- Home page: the logo stands alone. Every other page: the logo is followed by
  "Ulugbek S. Kamilov" (weight 500); logo and name together link to `/`.
- Current nav item: ink color with a 1px accent underline. Other nav items: muted.
- Footer: thin top border, centered row of social icons (Telegram, ORCID, Google Scholar,
  X, Threads, lab site), each a 44px target with an aria-label, then a small muted
  copyright line.

## Color tokens

Palette "Cobalt with pomegranate".

| Token        | Day       | Night     | Use                                                                  |
| ------------ | --------- | --------- | -------------------------------------------------------------------- |
| background   | `#FFFFFF` | `#10172A` | page                                                                 |
| ink          | `#1A2233` | `#EEE9DF` | text, logo ring                                                      |
| muted        | `#5F6675` | `#A0A8B8` | dates, authors, captions                                             |
| accent       | `#1D4E9E` | `#7FB0F5` | cobalt: links, link hover, current-nav underline, focus, logo petals |
| accent-hover | `#163C7A` | `#A9CBFA` | link hover                                                           |
| highlight    | `#B3263A` | `#F0768A` | pomegranate: logo edge and center, selective-conference tab only     |
| line         | `#E4E7EC` | `#262E45` | hairlines, dividers                                                  |
| line-strong  | `#9095A1` | `#5C6477` | outlines of controls (3:1)                                           |
| surface      | `#F6F7F9` | `#0B1120` | rare panel backgrounds                                               |
| gold         | `#8B6508` | `#E9B95A` | award text                                                           |

- line-strong is the lightest value on the line→muted scale that reaches 3:1 against
  the background.
- highlight (pomegranate) is used in exactly two places: the logo (its scalloped edge and
  center) and the selective-conference venue tab. Nowhere else.
- accent (cobalt) is for links and interactive states, and also colors the logo's eight
  petals. ink colors the logo's ring.

- Night mode is a full theme, switched by `data-mode="night"` on `<html>`.
  Default to the system preference; the toggle overrides it and the choice is remembered.
- Links: accent color, no underline; underline on hover.
  Exception: thesis titles on the Team page are in ink italics (linked or not), without an
  underline. A linked title is followed by a small muted "↗" (hidden from screen readers),
  and turns accent with an underline on hover or focus. Names stay in accent.
- Body text and link text must keep a contrast ratio of at least 4.5:1 in both modes.

## Typography

- Typeface: Source Serif 4 for all text (weights 400 and 500), self-hosted
  (Fontsource, variable font with its optical-size axis, roman and italic), no requests
  to Google. Fallback: `Georgia, serif`.
  Keep the family in a single token so switching is a one-line change
  (Newsreader at 16px body was used before; IBM Plex Sans at 14.5px was also considered).
- Body: 15px (Source Serif runs larger than Newsreader), line-height 1.65, lining
  tabular numerals.
- Name (home page h1) and page titles: 30px, weight 500, line-height 1.2.
- Section headings (h2): 21px, weight 500.
- Emphasis within text (paper titles, the name next to the logo): weight 500.
  Do not use weights above 500.
- Tagline under the name: body size, muted.
- Monospace: IBM Plex Mono (weights 400 and 500), self-hosted (Fontsource), in the
  `--font-mono` token, for buttons and tags only. Labels are 12.5px (monospace looks
  larger than the serif), normal letter spacing; weight 500 for venue tabs and the
  selected filter pill, 400 otherwise. Used for:
  - venue tabs on Publications (including the thesis tabs);
  - filter pills and their counts;
  - per-paper link labels (Project, arXiv, PDF, Code, Publisher, Bib) and the Bib panel's Copy;
  - the keyboard hint in the publications search box;
  - the kind label (Paper, News, Course, Team, Blog, Page) on site search results;
  - award labels;
  - link buttons on course pages (e.g. Canvas) and the 404 page's Search button;
  - BibTeX code (`pre`/`code`);
  - code in blog posts: code blocks (in the BibTeX panel's box: surface background,
    hairline border, 12px) and inline code (a small surface-colored chip), weight 400.

  Not for prose, headings, nav links, links inside sentences, the search field's
  text and placeholder, the "Showing X of Y" line, or "and N more authors".

## Home page

- Name and tagline at the left; round portrait (104px) at the right, vertically centered.
  On phones the portrait goes above the name.
- Bio: left-aligned at all widths, no justification, no hyphenation.
- News: two-column rows. Date at the left (104px column, muted, same font and size as the
  item, baseline-aligned). Item text at the right, left-aligned, never justified.
- No "hanging words": a paragraph, news item, or publication title must never end with a
  line holding a single word. Use `text-wrap: pretty`, and also bind the last two words
  with a non-breaking space when rendering.

## Publications page

- Title, then a one-line muted intro with the Google Scholar link.
- Search box ("Search publications") with a search icon and a "/" hint; the "/" key focuses it
  (Cmd/Ctrl+K is the site search).
  Keep the existing behavior: matches title, authors, venue, year; syncs `?q=` and `?type=`.
- Type filters as pill buttons with counts, then "Showing X of Y". The selected pill is
  filled with ink (background = ink, text = background). Pills have 8px
  horizontal padding (30px tall) and a 6px gap; in a 1280px-wide window all seven fit on
  one row, with the selective-conference pill labeled "Selective conf.". On phones they
  may wrap.
- Entries: venue tab in the left column (same 104px column as news dates). At the right:
  title (weight 500), authors (muted, the highlighted author from site.yml, "U. S. Kamilov", in ink, weight 500), venue line
  (muted), then plain text links in accent, in this order: Project (our project page),
  arXiv, PDF, Code, Publisher (the official version at the publisher), Bib. Each link and
  the Bib button has an `aria-label` and a matching `title` tooltip that starts with the
  visible label and names the paper ("Project page for <title>", "Publisher's version of
  <title>").
- Venue tabs: soft tinted background with darker text, radius 6px, weight 500, slightly
  smaller than body. Colored by family, not per venue: gray for unpublished work, cool
  colors for regular venues, pomegranate (highlight) for the standout venues.

| Family               | Day bg / text         | Night bg / text       |
| -------------------- | --------------------- | --------------------- |
| Preprint             | `#EEEFF2` / `#4A5060` | `#262E45` / `#C5CAD6` |
| Conference           | `#DFF3EF` / `#0F6B5C` | `#12352F` / `#6FD3BF` |
| Journal              | `#E4ECF8` / `#1D4E9E` | `#182C4D` / `#7FB0F5` |
| Selective conference | `#FBE9EA` / `#B3263A` | `#3A1A28` / `#F0768A` |
| Thesis               | `#FBF0D9` / `#8A5A00` | `#3A2C10` / `#E9B95A` |

## Blog

- List (/blog/): the news rows. Date at the left (104px column, muted); at the right the
  title (weight 500, accent link) and the one-sentence description (muted). Newest first.
- Post: title, muted date (and "· Updated …"), the body in the same Prose style as news
  posts and course pages, then "← All posts".
- Inside posts: code highlighted with day and night token colors (GitHub's light and dark
  themes, with the light comment gray darkened to pass 4.5:1 on surface); math typeset
  with KaTeX in the text color at 1.1em (its x-height matching the body text's), display equations scrolling sideways on phones; figure
  captions muted below the image; tables with hairline rows (line-strong under the
  header), scrolling sideways when too wide; footnotes below a hairline at the end.
- Nav: "Blog" between Teaching and CV, only when the blog is switched on and has a
  published post.

## Logo: suzani rosette

A rosette like the medallions of suzani embroidery, the traditional Uzbek needlework; a
sibling of the Olimlar Atlas mark, in this site's colors. Round, centered on the origin
(viewBox `-112 -112 224 224`), drawn back to front:

1. Scalloped edge: twelve circles (`cy="-78" r="20"`) rotated about the origin by 0°, 30°,
   … 330°. highlight (pomegranate).
2. Ring: `r="76"`. ink.
3. Field: `r="62"`. background.
4. Eight petals: the path `M0 -58C17 -45 17 -24 0 -12C-17 -24 -17 -45 0 -58Z` rotated by
   0°, 45°, … 315°. accent (cobalt).
5. Center: `r="13"`. highlight (pomegranate).

All fills are color tokens, so the mark adapts to both modes. Smooth curves: no
crisp-edges rendering. `src/components/Logo.astro` is the only copy of the drawing; it
generates the repeated circles and petals with a loop.

The mark appears in exactly three places, and nowhere else (not in the footer):

- the top bar, at 32px: alone on the home page, followed by the name elsewhere;
- the favicons and the link-preview image;
- the page-not-found page, at 104px, centered above the "Page not found" heading,
  decorative (aria-hidden). That page is centered (mark, heading, message, links and the
  search box), the one exception to the left-aligned layout.

```html
<svg viewBox="-112 -112 224 224" aria-hidden="true">
  <!-- twelve of these, rotate(0) … rotate(330) in steps of 30 -->
  <circle cy="-78" r="20" transform="rotate(0)" fill="var(--color-highlight)" />
  <circle r="76" fill="var(--color-ink)" />
  <circle r="62" fill="var(--color-background)" />
  <!-- eight of these, rotate(0) … rotate(315) in steps of 45 -->
  <path d="M0 -58C17 -45 17 -24 0 -12C-17 -24 -17 -45 0 -58Z" transform="rotate(0)" fill="var(--color-accent)" />
  <circle r="13" fill="var(--color-highlight)" />
</svg>
```

## Site search

- A search icon button in the top bar, before the day/night toggle (same 44px round
  button, muted, ink on hover). Hidden without JavaScript.
- It opens a dialog over a plain dim (`scrim` token: ink at 40% in day; in night, where ink is
  light, a dark navy at 60%), no blur: background color,
  line-strong outline, 6px radius, at most 576px wide, 10vh from the top; full width minus
  the gutters on phones. A search field like the publications one, with a close button.
- Status line (muted): "N results, showing 10.", "N results." once all are shown, or
  "No results for “…”".
- Each result: title (ink, weight 500), the kind label at the right (monospace label,
  muted), then a short excerpt (muted) with the matched words in ink at weight 500. The
  selected result (arrow keys) and the hovered one get the surface background. Papers show
  authors, venue and year instead of an excerpt (never the title twice). Dates and course
  code lines are kept out of excerpts so they read as sentences.
- Under the results, while more remain: an outlined mono "Show more" button that adds the
  next 10.

## Accessibility

- Interactive targets at least 44px in the footer and top bar; visible focus ring in accent.
- Icon-only links and buttons carry an aria-label; decorative icons are aria-hidden.
- The site must be fully usable at phone width: nav wraps, two-column rows stack.

## Migration constraints (do not break)

- URLs stay as on the current site: `/`, `/publications/`, `/team/`, `/teaching/`, `/cv/`,
  `/news/`, always with a trailing slash. The PDFs under `/assets/pdf/` (CV and theses)
  and the portrait `/assets/img/kamilov.jpg` keep their paths. Other old image files
  (alumni photos, resized portrait copies, the old favicon) are not carried over.
- Google Analytics ID `G-JRCPT6HKBW` and the Search Console verification from the
  al-folio `_config.yml` are set in `src/data/site.yml` and emitted only in production
  builds, never by `npm run dev`; Analytics loads only at the real address (kamilov.io).
- News files, blog posts and `papers.bib` stay al-folio compatible. Blog post URLs follow
  al-folio's `/blog/<year>/<name>/`.
