# kamilov.io

Personal academic site of Ulugbek S. Kamilov, served at <https://kamilov.io>. Built with Astro and Tailwind CSS.

This is the public repository for kamilov.io. Work on the `master` branch: **every push to `master` rebuilds and
publishes the site** in a few minutes (`.github/workflows/deploy.yml`, GitHub Pages). Run `npm run check` and
`npm run build` before you push. The **Actions** tab on GitHub shows each deploy's status; if one fails, the live site
keeps its previous version (see [After you push](EDITING.md#after-you-push)). [LAUNCH.md](LAUNCH.md) records the
switch from the old al-folio site on 2026-12-15 and how to roll back.

- **New computer?** Follow [Setting up on a new computer](EDITING.md#setting-up-on-a-new-computer).
- **Changing content or design?** [EDITING.md](EDITING.md) has step-by-step instructions and templates for every
  common task (news, blog, publications, team, courses, CV, bio, colors, font), and explains build errors.

## Commands

Requires Node 22.23.4 or later (tested with Node 24, see `.nvmrc`). Run `npm install` once, then:

- `npm run dev`: local preview at <http://localhost:4321> that reloads on every save.
- `npm run build`: builds the site into `dist/`, including the search index (Pagefind); stops with a message naming the
  file if any content is invalid.
- `npm run check`: type-checks the code and data (`astro check`); must report 0 errors, warnings and hints.
- `npm run preview`: serves the built `dist/` folder locally.
- `npm run format`: formats all files with Prettier (`papers.bib` and `public/` are left alone).
- `npm run format:check`: lists files that `npm run format` would change, without changing them.
- `npm run screenshots`: screenshots of the main pages into `.screenshots/` (needs `npm run dev` running, and Chrome).
- `npm run icons`: regenerates the favicons in `public/` from the logo and colors.
- `npm run og-image`: regenerates the link-preview image `public/og-default.png` (needs Chrome).

## Where to edit

| What                                                            | File                                                                            |
| --------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| Name, affiliation, portrait, CV file, author highlight, links   | `src/data/site.yml`                                                             |
| Home page tagline, bio, number of news items                    | `src/content/about.md`                                                          |
| News (al-folio format)                                          | `src/content/news/*.md`                                                         |
| Blog posts (switched on or off by `blog: enabled:` in site.yml) | `src/content/blog/*.md`; images in `public/assets/img/blog/<post>/`             |
| Publications (al-folio BibTeX)                                  | `src/data/papers.bib`, venue links and selective flags in `src/data/venues.yml` |
| Courses (al-folio format)                                       | `src/content/teaching/*.md`                                                     |
| Team (PhD students and postdocs, current and former)            | `src/data/team.yml`; photos in `src/assets/team/`                               |
| PDFs and images at their old URLs                               | `public/assets/pdf/`, `public/assets/img/`                                      |
| Colors, fonts, sizes                                            | `src/styles/global.css`                                                         |
| Copyable examples of each file type                             | `templates/` (not part of the site)                                             |

News files and `papers.bib` stay compatible with al-folio. In `papers.bib`, `pdf` may be a full URL or a bare filename
in `public/assets/pdf/`.

See `AGENTS.md` for how the code is organized and the project rules, and `DESIGN.md` for the design brief.
