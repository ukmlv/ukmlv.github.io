# kamilov-site

Personal academic site of Ulugbek S. Kamilov, to be served at <https://kamilov.io>. Built with Astro and Tailwind CSS. This repository is private and has no deployment yet.

## Development

Requires Node 22 or later. Run `npm install` once, then:

- `npm run dev` starts a local server with live reload (<http://localhost:4321>).
- `npm run check` type-checks the site (`astro check`).
- `npm run build` builds the site into `dist/`. Content errors fail the build with a message naming the file and entry.

## Where to edit

| What                                                 | File                                                                            |
| ---------------------------------------------------- | ------------------------------------------------------------------------------- |
| Name, description, profile links                     | `src/data/site.yml`                                                             |
| Home page tagline, bio, number of news items         | `src/content/about.md`                                                          |
| News (al-folio format)                               | `src/content/news/*.md`                                                         |
| Publications (al-folio BibTeX)                       | `src/data/papers.bib`, venue links and selective flags in `src/data/venues.yml` |
| Courses (al-folio format)                            | `src/content/teaching/*.md`                                                     |
| Team (PhD students and postdocs, current and former) | `src/data/team.yml`; photos in `src/assets/team/`                               |
| PDFs and images at their old URLs                    | `public/assets/pdf/`, `public/assets/img/`                                      |

News files and `papers.bib` stay compatible with al-folio. In `papers.bib`, `pdf` may be a full URL or a bare filename in `public/assets/pdf/`.

See `AGENTS.md` for how the code is organized and the project rules, and `DESIGN.md` for the design brief.
