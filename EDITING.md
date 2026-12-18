# Editing the site

How to make everyday changes to kamilov.io by hand. Each task has numbered steps and a template to copy. The
`templates/` folder has the same templates with every field explained; they are never part of the site.

Every change follows the same loop: **edit a file → preview it → check that the site builds → commit and push.**

> **Pushing publishes.** This repository is the live site: every push to the `master` branch rebuilds kamilov.io and
> publishes it within a few minutes. Always run `npm run check` and `npm run build` and make sure both pass before you
> push.

For a new computer, start with [Setting up on a new computer](#setting-up-on-a-new-computer). Previewing is
described in [Preview your changes](#preview-your-changes), and committing in [The everyday loop](#5-the-everyday-loop).

**Contents**

- [Setting up on a new computer](#setting-up-on-a-new-computer)
- [Three rules for every file](#three-rules-for-every-file)
- [Preview your changes](#preview-your-changes)
- [Add a one-line news item](#add-a-one-line-news-item)
- [Add a full news post](#add-a-full-news-post)
- [Turn the blog on or off](#turn-the-blog-on-or-off)
- [Write a blog post](#write-a-blog-post)
- [Add a math shortcut](#add-a-math-shortcut)
- [Add a publication](#add-a-publication)
- [Add a venue](#add-a-venue)
- [Add a team member](#add-a-team-member)
- [Graduate a team member](#graduate-a-team-member)
- [Add a course](#add-a-course)
- [Replace the CV](#replace-the-cv)
- [Change the bio or tagline](#change-the-bio-or-tagline)
- [Change your name, profile links or other site settings](#change-your-name-profile-links-or-other-site-settings)
- [Change a color](#change-a-color)
- [Change the font](#change-the-font)
- [Change the column width](#change-the-column-width)
- [How search works](#how-search-works)
- [Keep files tidy (formatting)](#keep-files-tidy-formatting)
- [When the build fails](#when-the-build-fails)
- [All commands](#all-commands)

---

## Setting up on a new computer

Follow these steps once per computer. They are written for macOS; notes for Windows follow each step. Type the
commands in **Terminal** (macOS: Applications → Utilities → Terminal; Windows: **PowerShell**). Each step says what you
should see when it worked.

### 1. Install the tools

**Git** (keeps the history of the site and sends changes to GitHub):

```sh
git --version
```

You should see `git version 2.39.3` or later. On a Mac without Git, this command instead offers to install the
"command line developer tools": click **Install**, wait, and run it again.
_Windows:_ install from <https://git-scm.com/download/win> with the default options, then open a new PowerShell.

**Node.js** (runs the site's build tools). This repository needs **Node 22.23.4 or later**. It is tested with
**Node 24**, the version named in the `.nvmrc` file.

1. Download the **LTS** installer from <https://nodejs.org> (24.x) and run it with the default options. _Windows:_
   the same, with the Windows installer.
2. Close Terminal and open it again, then check:
   ```sh
   node -v
   npm -v
   ```
   You should see `v24.` followed by more numbers (any `v22.23.4` or later works), and an npm version such as `11.6.2`.

If you already use [nvm](https://github.com/nvm-sh/nvm), run `nvm install` inside the repository folder (after step 2
below) instead: it reads `.nvmrc` and installs the right version.

**Visual Studio Code** (the editor): download from <https://code.visualstudio.com>, open the downloaded file, and
drag **Visual Studio Code** into Applications. _Windows:_ run the installer.

**Google Chrome**: only needed for `npm run screenshots` and `npm run og-image`. Install it from
<https://www.google.com/chrome/> if it isn't there already. Everything else works without it.

### 2. Get access and download the repository

The site lives in the public repository [ukmlv/ukmlv.github.io](https://github.com/ukmlv/ukmlv.github.io). Anyone can
download it, but to push changes (and so publish them) the computer has to sign in to GitHub as `ukmlv`. The simplest
way is the GitHub command-line tool.

1. Install it. On a Mac with [Homebrew](https://brew.sh): `brew install gh`. Otherwise download it from
   <https://cli.github.com>. _Windows:_ `winget install --id GitHub.cli`, then open a new PowerShell.
2. Sign in:
   ```sh
   gh auth login
   ```
   Answer the questions: **GitHub.com**, **HTTPS**, **Yes** (authenticate Git with your GitHub credentials), **Login
   with a web browser**. Copy the one-time code it shows, press Enter, and approve in the browser. You should see
   `✓ Logged in as ukmlv`.
3. Go to the folder where you keep projects and download the repository:
   ```sh
   mkdir -p ~/Documents/GitHub
   cd ~/Documents/GitHub
   gh repo clone ukmlv/ukmlv.github.io
   cd ukmlv.github.io
   ```
   You should see `Cloning into 'ukmlv.github.io'...` and then a new `ukmlv.github.io` folder, on the `master`
   branch. _Windows:_ skip the
   `mkdir` line if the folder already exists.
4. Tell Git who you are (once per computer; this name and email appear in the history):
   ```sh
   git config --global user.name "Your Name"
   git config --global user.email "you@example.com"
   ```
   Commits must not carry a "Co-Authored-By" line; `.claude/settings.json` in the repository turns it off for Claude
   Code.

### 3. First run

1. Install the site's building blocks (this takes a minute, and creates a `node_modules` folder):
   ```sh
   npm install
   ```
   You should see `added … packages`. It is normal to also see `8 moderate severity vulnerabilities` (the number may
   differ) and a warning that starts `npm warn install-scripts` and mentions `fsevents`; see "Known issues" in
   `AGENTS.md`. Don't run `npm audit fix --force`: it installs older versions that break the site.
2. Start the preview:
   ```sh
   npm run dev
   ```
   You should see `astro  v7.4.2 ready in … ms` (the version may be newer) and `Local    http://localhost:4321/`.
   The preview keeps running until you stop it, so the terminal doesn't return to the prompt.
3. Open <http://localhost:4321> in the browser. You should see the home page with the name, portrait and news.
4. Open the folder in VS Code: **File → Open Folder…** → `Documents/GitHub/ukmlv.github.io`. When VS Code asks "Do you
   want to install the recommended extensions?", click **Install**. They add Astro support, Prettier (tidies files on
   save) and Tailwind CSS class suggestions. If you missed the prompt: Extensions panel → type `@recommended`.
5. Stop the preview with **Ctrl+C** in Terminal. From now on, you can run everything in VS Code's own terminal
   (**Terminal → New Terminal**), which opens in the repository folder.

### 4. Confirm that everything works

```sh
npm run check
npm run build
```

`npm run check` should end with `0 errors`, `0 warnings` and `0 hints`, and `npm run build` with `18 page(s) built`
(the number grows as you add news posts and courses) and `Complete!`.

### 5. The everyday loop

1. **Get the latest version** (important if you also edit on another computer):
   ```sh
   git pull
   ```
   You should see `Already up to date.` or a list of changed files.
2. **Edit** files in VS Code. The tasks below say which file to change.
3. **Preview** with `npm run dev` and check the page in the browser.
4. **Check** with `npm run check` and `npm run build` (see step 4). Don't skip this: the push in step 6 publishes.
5. **Commit** (save a named snapshot of your changes):
   ```sh
   git status
   git add -A
   git commit -m "Add ICLR 2027 paper"
   ```
   `git status` lists the files you changed, so check it shows only what you meant to change. The commit message is a
   short description of the change.
6. **Push** (send the commits to GitHub, which publishes them):
   ```sh
   git push
   ```
   You should see a line ending in `master -> master`.
7. **Watch the deploy** (see below) until it is green, then reload https://kamilov.io to see the change.

VS Code can do steps 5 and 6 without typing: open the **Source Control** panel (the branch icon on the left), write the
message, click **Commit**, then **Sync Changes**.

#### After you push

Each push to `master` starts the **Deploy to GitHub Pages** workflow, which builds the site on GitHub and publishes it
at kamilov.io, usually within two or three minutes.

- **See its status:** on GitHub, open the repository's **Actions** tab. The newest run is at the top, named after your
  commit message: a yellow dot means running, a green check means published, a red cross means failed. From the
  terminal, `gh run list --workflow deploy.yml --limit 3` lists the latest runs, and `gh run watch` follows one until
  it ends. If the page still shows the old version after a green run, reload it (a private window avoids the cache).
- **If it fails:** nothing is lost, and the live site keeps its previous version. Open the failed run, click the red
  job (**build** or **deploy**) and read the step that failed.
  - A **build** failure shows the same message `npm run build` would show on your computer (see
    [When the build fails](#when-the-build-fails)). Fix the file, check and build again, then commit and push: the new
    push starts a new deploy.
  - A **deploy** failure with a timeout or a GitHub error, when the build was green, is usually on GitHub's side:
    click **Re-run jobs → Re-run failed jobs**. GitHub's status page is <https://www.githubstatus.com>.
  - To take a change back off the site, undo its commit and push again: `git revert HEAD`, then `git push`.

### 6. Troubleshooting the first day

**Wrong Node version.** `npm install` warns `EBADENGINE Unsupported engine`, or `npm run dev` stops with
`Node.js v20.20.2 is not supported by Astro!` (with your version number). Check with `node -v`: it must be `v22.23.4`
or later. Install Node 24 as in step 1 (or run `nvm install` and `nvm use`), then open a new Terminal and run
`npm install` again.

**Port already in use.** If another preview is still running, `npm run dev` says
`Port 4321 is in use, trying another one...` and uses the next free port (look for `Local http://localhost:4322/`).
Open that address, or stop the other preview (Ctrl+C in its terminal) and start again.

**`npm install` fails.**

- `EACCES` or "permission denied": never use `sudo npm install`. Make sure you're inside the `ukmlv.github.io` folder
  you cloned (`pwd` shows the folder; `ls` should list `package.json`).
- Network errors (`ETIMEDOUT`, `ENOTFOUND`): check the internet connection, or the VPN, and run it again.
- Anything else: delete the installed packages and try once more:
  ```sh
  rm -rf node_modules
  npm install
  ```
  _Windows:_ `Remove-Item -Recurse -Force node_modules`.

**Permission denied on push.** Messages such as `Permission to ukmlv/ukmlv.github.io.git denied`, `403`, or
`Authentication failed` mean that Git isn't signed in as an account with access. Run `gh auth status`. If it doesn't
show `Logged in to github.com account ukmlv`, run `gh auth login` again (step 2), then `gh auth setup-git`, and push
again.

**Push rejected.** `Updates were rejected because the remote contains work that you do not have locally` means the
repository changed on GitHub (for example from another computer). Run `git pull`, then `git push`.

---

## Three rules for every file

- **Indentation matters** in `.yml` files and in the front matter (the block between the two `---` lines at the top of
  a `.md` file). Use two spaces, never tabs, and copy the indentation of the lines around you.
- **Put text in quotes if it contains a colon followed by a space**, e.g. `title: "Topics: Data Science"`. Otherwise
  the colon is read as the start of a new field.
- **File names:** lowercase, no spaces; use `-` or `_` between words. For news posts, blog posts and courses the file name becomes
  the page address, so don't rename a file once the page is public. If you must, see "Old addresses" below.

---

## Preview your changes

1. In VS Code, open a terminal: **Terminal → New Terminal** (or Ctrl+\`).
2. Start the preview server:
   ```sh
   npm run dev
   ```
3. Open <http://localhost:4321> in your browser. Every time you save a file, the page reloads by itself.
4. When you're done, stop the server with **Ctrl+C** in the terminal.

Before you commit, check that the whole site builds:

```sh
npm run check
npm run build
```

`npm run check` must end with `0 errors`, and `npm run build` with `Complete!`. If either stops with an error, see
[When the build fails](#when-the-build-fails).

Restart `npm run dev` (Ctrl+C, then run it again) if a change doesn't show up. This is needed after adding a file to
`src/data/` or changing `src/content.config.ts`.

---

## Add a one-line news item

A one-line item appears on the home page (among the latest ten) and on /news/, without a page of its own.

1. Create a file in `src/content/news/` named after the date and a few words, e.g.
   `src/content/news/20270115_iclr_accepted.md`.
2. Paste the template below and change the date and the text.
3. Preview the home page and /news/.

```markdown
---
layout: post
date: 2027-01-15 08:00:00-0400
inline: true
---

Our paper on [plug-and-play priors](https://arxiv.org/abs/2701.00000) was accepted to **ICLR 2027**.
```

- The date can also be just `2027-01-15`. The time only matters for two items on the same day.
- Items are sorted by date, so the file name doesn't affect the order.
- Commented version: `templates/news-one-line.md`.

---

## Add a full news post

A full post has a title. Lists show the title as a link, and the post gets its own page at `/news/<file name>/`.

1. Create a file in `src/content/news/`, e.g. `src/content/news/20270115_nsf_career.md`. The page will be
   `/news/20270115_nsf_career/`.
2. Paste the template and change the date, title and text.
3. Write the first sentence so it says what happened: it is used as the summary in search results and link previews.
4. Preview /news/ and the post's page.

```markdown
---
layout: post
date: 2027-01-15 08:00:00-0400
title: "NSF CAREER Award: learning-based imaging"
inline: false
related_posts: false
---

I received an [NSF CAREER Award](https://www.nsf.gov/) for research on learning-based computational imaging.

More paragraphs, separated by blank lines.

## A section heading

Use `##` for section headings.
```

- Titles of news items with their own page are written without a final period.
- The news lists (home page and /news/) add " →" after the title of every item with its own page automatically; don't
  type it into the title.
- **Images**: each item's images go in a folder of their own, `public/assets/img/news/<name>/`, named after the file
  without its date, with hyphens (`20261218_qist_award.md` → `public/assets/img/news/qist-award/`), as for blog images.
  Keep a photo under about 200 KB. Put it between paragraphs as one line of HTML, centered, at most 400 px wide (full
  width on a phone), with rounded corners; copy the line from `src/content/news/20261218_qist_award.md` and change
  `src`, `alt` (what the image shows, for screen readers), `width` and `height` (the file's size in pixels). For a
  tall image or one with a caption (small, muted, under the image), copy the `<figure>` line from
  `src/content/news/20261218_sciadv_published.md` instead (300 px wide). News pages always use the site's default
  link-preview image.
- Commented version: `templates/news-post.md`.

---

## Turn the blog on or off

Two lines in `src/data/site.yml` decide what of the blog is on the site:

```yaml
blog:
  enabled: false
  publish_posts: true
```

- **`enabled: true`**: the "Blog" menu item (between Teaching and CV), the list at /blog/, a page for each post and the
  feed at /feed.xml are built (`publish_posts` doesn't matter). If every post is still a draft, the menu item stays
  hidden and `npm run build` prints `[blog] blog.enabled is true in src/data/site.yml, but there are no published posts …`.
- **`enabled: false`, `publish_posts: true`** (as shipped): each published post (not a draft) gets its page at
  `/blog/<year>/<name>/`, is in the sitemap, can be found by search engines and by the site's search, but nothing on the
  site links to it: no menu item, no /blog/ list, no feed, and no "← All posts" link on the post. Share a post by its
  address.
- **`enabled: false`, `publish_posts: false`** (or the line left out): no "Blog" menu item, no /blog/ pages, no feed,
  no posts. Post files in `src/content/blog/` are kept and still checked for mistakes, but nothing of them is on the
  site.

After changing the line, restart `npm run dev` (Ctrl+C, then run it again).

---

## Write a blog post

Posts are listed on /blog/, newest first, and each has its own page at `/blog/<year>/<name>/`. The blog must be on,
or `publish_posts` set for pages without the list (see [Turn the blog on or off](#turn-the-blog-on-or-off)).

1. Create a file in `src/content/blog/` named after the date and a few words, e.g.
   `src/content/blog/2027-01-15-plug-and-play.md`. The page will be `/blog/2027/plug-and-play/`: the date at the start
   of the name is left out, and the year comes from `date:`.
2. Paste the template below. Keep `draft: true` while you write.
3. Preview it: with `npm run dev` running, open <http://localhost:4321/blog/>. Drafts show there (with a Blog menu
   item) but never on the built site.
4. To publish, delete the `draft: true` line, then check, build, commit and push as usual.

```markdown
---
title: "Plug-and-play priors: a short tour"
date: 2027-01-15
description: How a denoiser can stand in for a proximal operator, and when that converges.
draft: true
---

The first paragraph. Separate paragraphs with a blank line.

## A section heading

Inline math between single dollar signs: $f(x) = \tfrac{1}{2}\|Ax - y\|_2^2$.

$$
\widehat{x} = \operatorname*{arg\,min}_{x} \left\{ f(x) + \tau \|Dx\|_1 \right\}
$$
```

- **`description`** is one sentence. It appears under the title on /blog/, in link previews and in the feed.
- **`updated: 2027-01-20`** (optional) adds "Updated Jan 20, 2027" next to the date. It can't be before `date`.
- **`lang: ru`** (optional, default `en`) for a post written in Russian. It tells browsers, search engines and the
  site search the page's language and sets the link preview's locale; the menu, footer and date stay in English. The
  allowed values are in `src/utils/languages.ts`. Cyrillic text is shown in the site's font (Source Serif 4); its
  Cyrillic letters are downloaded only by pages that use them.
- **`image: /assets/img/blog/<name>/preview.jpg`** and **`image_alt: "What it shows"`** (optional, together) set the picture of
  the post's link preview (when shared on social media or in messengers). The file must be in `public/`. Without
  them the site's default preview image is used. A 2:1 picture about 1200 px wide or more works best.
- **Math** is written in LaTeX and turned into typeset math when the site is built (with KaTeX; no script runs in the
  reader's browser):
  - `$...$` for math inside a sentence; `$$` on a line of its own before and after for a displayed equation.
  - Several aligned lines: `\begin{aligned} ... \end{aligned}` inside `$$ ... $$`, with `&` where the lines line up and
    `\\` at the end of each line except the last.
  - A dollar sign that isn't math (`\$500,000`) needs a backslash before it. Otherwise two dollar amounts in one
    paragraph become a formula.
  - A LaTeX mistake stops the build with the file, the line and the problem, e.g.
    `src/content/blog/….md, line 12: this formula can't be rendered: KaTeX parse error: …`.
  - Not available: `\label`, `\ref` and `\eqref`; `\DeclareMathOperator` (write `\operatorname{name}` instead);
    `\intertext`; `\mathbbm`; `\usepackage`; TikZ; `algorithm` environments. Numbered environments (`align`,
    `equation`) count from (1) in every formula, so use the starred ones (`align*`) or `\tag{2}` for a number of your
    own. A `\newcommand` lasts for the formula it is in only (and `\R`, `\N`, `\Z` already exist).
  - Math works in blog posts only. In news, courses and the bio, `$` is plain text.
  - Shortcuts available in every post (see [Add a math shortcut](#add-a-math-shortcut)): `\prox`, `\E`,
    `\norm{x}`, `\abs{x}`, `\inner{x}{y}`, `A^\T`, and KaTeX's own `\argmin`, `\argmax`, `\R`, `\N`, `\Z`.
- **Code**: three backticks and the language name (`python`, `js`, `bash`, `matlab`, …) on the line before, three
  backticks after. Colors follow day and night mode.
- **Images**: each post's images go in a folder of their own, `public/assets/img/blog/<name>/`, named like the post's
  address without the date (for `2027-01-15-plug-and-play.md`: `public/assets/img/blog/plug-and-play/`). Copy the file
  there and write `![What the image shows](/assets/img/blog/plug-and-play/name.png "Caption below the image")`. A
  folder whose post isn't on the site (a draft, or the blog switched off) is left out of the build. The text in quotes
  becomes the caption; leave it out for an image without a caption. Images fill the text column with rounded corners; keep
  photos under about 250 KB (a JPEG 1280–1600 px wide at quality 75–80).
- **Footnotes**: `text[^1]` in the sentence and `[^1]: The note.` anywhere in the file. Notes are listed at the end.
- **Tables**: rows of `|`-separated cells, with a `| --- | --- |` line under the header row (`---:` aligns a column
  right).
- The draft `src/content/blog/2026-12-14-formatting-test.md` shows all of these; it is never published.
- Commented version: `templates/blog-post.md`.

---

## Add a math shortcut

Shortcuts (macros) that every blog post can use are in `src/markdown/math-macros.mjs`, one per line:

```js
export const macros = {
  "\\prox": "\\operatorname{prox}",
  "\\norm": "\\left\\lVert #1 \\right\\rVert",
  // add yours here
};
```

1. Add a line in the same form: the name in quotes, a colon, what it stands for in quotes, and a comma at the end.
2. Write **every backslash twice** (`"\\T"` for `\T`). This is a JavaScript file, where one backslash means
   something else.
3. `#1`, `#2`, … stand for the arguments: with the `\norm` line above, `\norm{Ax - y}` becomes ‖Ax − y‖.
4. Restart `npm run dev`, and use the shortcut in a post.

Every shortcut is tried out when the site builds, so a mistake stops the build with a message naming the file and the
shortcut, for example:

- `src/markdown/math-macros.mjs: the macro \norm ("\left\lVert #1 \right\rVert}") doesn't work: KaTeX parse error: Expected 'EOF', got '}' …`:
  a brace too many or too few in what it stands for.
- `src/markdown/math-macros.mjs: "prox" must be a backslash and letters`: the name lost its backslashes.
- `Parse failure … /src/markdown/math-macros.mjs:25:1`: a missing quote or comma near line 25.

A shortcut that only one post needs can stay in that post: `\newcommand{\x}{…}` inside a formula works for that
formula only.

---

## Add a publication

Publications are in `src/data/papers.bib` (BibTeX, in the same format as the al-folio site).

1. Open `src/data/papers.bib`. Lines such as `--- 2026` and `--- selective conference` divide it into sections. They
   are only signposts: the site ignores them.
2. Paste the entry in its year, in the section that matches its type, at the top of that section. Each year has up to
   three sections, in this order: `--- selective conference` (`@inproceedings` at a venue with `selective: true` in
   `src/data/venues.yml`), `--- journal` (`@article`) and `--- conference` (other `@inproceedings`). If the year
   doesn't have that section yet, add its signpost line in the right place. Within a year, papers appear on the site
   in the order they have in the file. A preprint goes under `--- Preprints`.
3. Make sure the `abbr` (the venue tab, e.g. `ICML`) exists in `src/data/venues.yml`. If it doesn't, the tab has no
   link and the build prints a warning. See [Add a venue](#add-a-venue).
4. For a PDF on this site, put the file in `public/assets/pdf/` and write just its name: `pdf={doe_2027_tci.pdf}`. A
   full URL also works.
5. Preview /publications/, search for the title, and click **Bib** to check the entry.

Conference paper:

```bibtex
@inproceedings{Doe.etal2027b,
  bibtex_show={true},
  author={Doe, J. and Kamilov, U. S.},
  title={A Conference Paper Title},
  booktitle={Proc. International Conference on Machine Learning (ICML)},
  address={Seoul, South Korea},
  year={2027},
  abbr={ICML},
  arxiv={2702.00000},
  code={https://github.com/uw-cig/example}
}
```

Journal article:

```bibtex
@article{Doe.etal2027,
  bibtex_show={true},
  author={Doe, J. and Roe, R. and Kamilov, U. S.},
  title={A Journal Article Title},
  journal={IEEE Transactions on Computational Imaging},
  volume={13},
  number={2},
  pages={101--115},
  year={2027},
  doi={10.1109/TCI.2027.0000000},
  abbr={TCI},
  html={https://ieeexplore.ieee.org/document/0000000}
}
```

- The key (`Doe.etal2027`) must be unique in the file. If the build warns about a duplicate key, add `b`, `c`, ….
- Authors are written `Last, F. M.` and joined with `and`. Your name is shown darker when it matches
  `highlight_author` in `src/data/site.yml` (`U. S. Kamilov`).
- **Which field makes which link** (shown in this order under the paper; the field names are al-folio's, only the
  labels on the site differ):

  | Field               | Link label | What it points to                                           |
  | ------------------- | ---------- | ----------------------------------------------------------- |
  | `website`           | Project    | Our project page for the paper                              |
  | `arxiv`             | arXiv      | The arXiv abstract page (write just the number)             |
  | `pdf`               | PDF        | A PDF, as a full URL or a file name in `public/assets/pdf/` |
  | `code`              | Code       | The code repository                                         |
  | `html` (else `doi`) | Publisher  | The official version at the publisher (IEEE Xplore, …)      |
  | (always)            | Bib        | Shows the BibTeX entry                                      |

- **When a preprint is published:** change `@article`/`journal` or `@inproceedings`/`booktitle` and `abbr` to the
  venue, then move the entry from `--- Preprints` to its year, in the section that matches its type (selective conference,
  journal, conference, in that order), at the top of that section; add the signpost line if the year doesn't have
  that section yet.
- How entries are grouped (journal, selective conference, conference, preprint), with every field explained:
  `templates/paper.bib`.

---

## Add a venue

Each `abbr` used in `papers.bib` should have an entry in `src/data/venues.yml`, which adds the tab's link.

1. Open `src/data/venues.yml` and add an entry at the end, with one blank line before it.
2. Write the abbr exactly as in `papers.bib`, in quotes.
3. Add `selective: true` only for highly selective conferences (ICML, ICLR, NeurIPS, CVPR, ICCV, ECCV). Their papers
   are then listed as "Selective conference" instead of "Conference".

```yaml
"ICASSP":
  url: https://2027.ieeeicassp.org/
```

```yaml
"ICML":
  url: https://icml.cc
  selective: true
```

The old `color` field on some entries is no longer used; leave it out of new entries.

---

## Add a team member

1. **Photo:** a square JPEG, at least 216×216 pixels, named `first-last.jpg` in lowercase (e.g. `jane-doe.jpg`). To
   make one on a Mac, open the photo in Preview, select a square with the rectangle tool (hold Shift while dragging),
   then **Tools → Crop**, and save as JPEG. A larger photo is fine: the site makes small copies automatically.
2. Put the photo in `src/assets/team/`.
3. Open `src/data/team.yml` and paste the entry under `Current PhD students` (or `Current postdocs`), with one blank
   line between entries.
4. Preview /team/. People are sorted by name automatically.

```yaml
- name: Jane Doe
  type: phd
  current: true
  institution: UW–Madison
  photo: jane-doe.jpg
  website: https://janedoe.github.io/
```

- For a postdoc, write `type: postdoc`. You can add `focus: diffusion models for MRI`.
- `website` is optional. Without it, the name isn't a link.
- If the photo file is missing or misspelled, the page shows a gray circle and the build prints
  `[WARN] [team] … photo "jane-doe.jpg" is not in src/assets/team/`.
- All fields are explained at the top of `team.yml`; more examples are in `templates/team-member.yml`.

---

## Graduate a team member

1. In `src/data/team.yml`, find the person's entry.
2. Delete the `current: true` line and the `institution:` line.
3. Add `year:` (the year they graduated or left), and for a PhD the `thesis:` title and, once it's online,
   `thesis_url:`.
4. Add `current_role:` with their new position. It is shown as "Now: …".
5. Cut the whole entry and paste it under `PhD alumni` (or `Postdoc alumni`). Alumni are sorted by year, newest first.
6. Preview /team/.

```yaml
- name: Jane Doe
  type: phd
  year: 2027
  photo: jane-doe.jpg
  website: https://janedoe.github.io/
  current_role: Research Scientist, Google
  thesis: Learning-Based Methods for Computational Imaging
  thesis_url: https://repository.library.wisc.edu/example
```

If someone holds two positions, list them on separate lines (only the first gets "Now:"):

```yaml
current_role:
  - Assistant Professor, Johns Hopkins University
  - Visiting Researcher, Google
```

---

## Add a course

1. Create a file in `src/content/teaching/` named `<year>-<season>-<course code>.md` in lowercase, e.g.
   `src/content/teaching/2027-fall-ece532.md`. The page will be `/teaching/2027-fall-ece532/`.
2. Paste the template and fill it in. `semester` is `Spring`, `Summer` or `Fall`, with a capital letter.
3. Preview /teaching/ and the course page. Courses are listed newest term first.

```markdown
---
layout: page
title: Matrix Methods in Machine Learning
course: ECE 532
institution: University of Wisconsin–Madison
description: Undergraduate course on linear algebra and optimization for machine learning.
year: 2027
semester: Fall
links:
  - { label: Canvas, url: https://canvas.wisc.edu/courses/000000 }
---

## Course Information

**Instructor:** [Ulugbek S. Kamilov](https://kamilov.io/)  
**Location:** Tuesday and Thursday, 1–2:15pm, Engineering Hall 1000

## Course Description

A paragraph about the course.
```

- `links` are the buttons under the title. Leave the whole `links:` block out if there are none.
- Two spaces at the end of a line keep the next line directly under it (as in "Course Information" above).
- Older course files also have `semester_id` and `semester_sort`. New files don't need them.
- Commented version: `templates/course.md`.

---

## Replace the CV

1. Save the new PDF as `public/assets/pdf/kamilov_cv.pdf`, replacing the old file. Keep the same name.
2. Preview: the **CV** item in the menu (and kamilov.io/cv/) opens it.

If you ever want a different file name, put the file in `public/assets/pdf/` and change `cv:` in
`src/data/site.yml` to the new name. The build stops if that file doesn't exist.

---

## Change the bio or tagline

Both are in `src/content/about.md`.

1. **Tagline** (the line under your name): the `tagline:` line in the front matter. It allows only
   `[links](https://…)` and `**bold**`.
2. **Bio:** the text below the second `---`. Separate paragraphs with a blank line. Links are written
   `[text](https://…)`.
3. **Number of news items on the home page:** `news_count:` (default 10).
4. Preview the home page.

```markdown
---
tagline: Professor of Computational Imaging at [**UW–Madison**](https://www.wisc.edu).
news_count: 10
---

First paragraph of the bio, with a [link](https://cig.ece.wisc.edu/).

Second paragraph.
```

To change the portrait, replace `public/assets/img/kamilov.jpg` with a square photo of at least 208×208 pixels, keeping
the name. A different file name needs `portrait:` changed in `src/data/site.yml`.

---

## Change your name, profile links or other site settings

These are all in `src/data/site.yml`; each field is explained at the top of that file.

| Setting                                                 | Field                                        |
| ------------------------------------------------------- | -------------------------------------------- |
| Name (header, home page, tab titles)                    | `name`                                       |
| University (link previews)                              | `affiliation`                                |
| Default description for search engines                  | `description`                                |
| Home page portrait file                                 | `portrait`                                   |
| CV file                                                 | `cv`                                         |
| Name highlighted in author lists                        | `publications: highlight_author`             |
| When author lists are shortened, and to how many        | `publications: authors_max`, `authors_shown` |
| Footer icons: Telegram, ORCID, Scholar, X, Threads, lab | `social:` (delete a line to hide that icon)  |
| Google Analytics measurement ID                         | `google_analytics`                           |
| Google Search Console verification token                | `google_site_verification`                   |

Analytics and the Search Console tag are added only to the built site (`npm run build`), never in `npm run dev`, and
Analytics runs only on kamilov.io itself, so your own previews aren't counted. Delete either line to turn it off.

After changing `name` or `affiliation`, regenerate the link-preview image: `npm run og-image`, then commit
`public/og-default.png`.

---

## Change a color

All colors are in `src/styles/global.css`.

1. Day colors are in the `@theme { … }` block at the top (`--color-accent: #1d4e9e;` and so on). Night colors are
   in the `[data-mode="night"] { … }` block below it, with the same names.
   `accent` (cobalt) colors links and interactive states; `highlight` (pomegranate) is used only for the logo's
   scalloped edge and center and the selective-conference venue tab. The logo's petals are `accent` and its ring is
   `ink`.
2. Change the value in both blocks if needed, then save. The preview updates immediately.
3. Keep text readable. Text colors need a contrast of at least 4.5:1 against the background (check at
   <https://webaim.org/resources/contrastchecker/>), and `--color-line-strong` at least 3:1.
4. If you changed `accent`, `highlight`, `ink` or `background`, regenerate the icons and link-preview image, which use the day
   colors:
   ```sh
   npm run icons
   npm run og-image
   ```
   Then commit the changed files in `public/`.
5. Update the color table in `DESIGN.md` so it stays the reference.

Never type a color directly into a page or component. Use the named colors (`text-accent`, `border-line`, …) so that
night mode keeps working.

---

## Change the font

The body font is Source Serif 4, installed from [Fontsource](https://fontsource.org) so that the site loads no fonts from
other servers.

1. Find the font on <https://fontsource.org> and install it, e.g. for a variable font:
   ```sh
   npm install @fontsource-variable/newsreader
   ```
2. In `src/styles/global.css`, replace the two `@import "@fontsource-variable/source-serif-4/…"` lines at the top with
   the import shown on the font's Fontsource page (include the italic file if there is one).
3. In the same file, change the first name in `--font-body` to the font's name as Fontsource gives it, e.g.
   `--font-body: "Newsreader Variable", Georgia, serif;`. Adjust `--text-body`, `--text-title` and
   `--text-heading` if the new font looks larger or smaller.
4. In `scripts/make-og-image.mjs`, set `FONT_FILE` to the new font's upright file (look in
   `node_modules/@fontsource-variable/<name>/files/` for one ending in `latin-opsz-normal.woff2` or
   `latin-wght-normal.woff2`), then run `npm run og-image`. The script reads the family name from `--font-body`.
5. Preview every page. The site uses only weights 400 and 500.
6. Once nothing uses the old font, remove it: `npm uninstall @fontsource-variable/source-serif-4`.

The monospace font for buttons and tags (IBM Plex Mono) is set the same way, through `--font-mono`.

---

## Change the column width

In `src/styles/global.css`, in the `@theme { … }` block:

| What                                         | Line                         |
| -------------------------------------------- | ---------------------------- |
| Width of the text column                     | `--container-column: 890px;` |
| Space at the left and right edges            | `--spacing-gutter: 28px;`    |
| Width of the date/term/venue column in lists | `--spacing-label: 104px;`    |
| Size of the home page portrait               | `--spacing-portrait: 104px;` |

Change the number, save, and check the pages at full width and in a narrow window. Update `DESIGN.md` to match.
The column is 890px so that the seven filter pills on /publications/ fit on one row in a 1280px-wide window; a
narrower column makes them wrap onto two rows.

## Old addresses (redirects)

The old al-folio site gave every news item a page at `/news/<file name>/`. Here only full posts have one, so
`src/redirects.mjs` sends each old address to the item's row on /news/ (`/news/#<file name>`). That happens
automatically for every news file, including ones you add or copy from al-folio later. `/cv/` and `/alumni/` are
redirects too.

- **If you rename a news file** after its page is public, add a line to `RENAMED_NEWS` in `src/redirects.mjs`: old
  name, then new name, both without `.md`. The build stops with a message if the new name doesn't exist.
- **To redirect another old address**, add it to `OTHER` in the same file, e.g. `"/old/": "/new/"`.
- Redirects are small pages that forward the browser (GitHub Pages can't do real redirects). They are left out of the
  sitemap and of search.

---

## How search works

The search button (magnifier) in the top bar, or Cmd+K (Mac) / Ctrl+K, searches the whole site. There is nothing to
maintain: `npm run build` rebuilds the search index (with [Pagefind](https://pagefind.app)) every time, from the
finished pages, and the build prints `[search-index] indexed … HTML files and … papers`.

- **What is searchable:** the main text of the home page (the bio, not the news list there), Team, Teaching and every
  course, News and every news post, and, when the blog is on, the blog and its published posts (never drafts).
  Results are labeled Page, Team, Course, News or Blog.
- **Papers:** each entry of `papers.bib` is its own result (labeled Paper), found by its title, authors, venue or year.
  Opening it shows /publications/ filtered to that paper (`/publications/?q="…title…"`). Under the title it shows the
  authors, venue and year. The publications page itself is not a result.
- **Results** come 10 at a time; **Show more** under the list adds the next 10.
- **Not searchable:** the header, menu and footer; the 404 page; the CV and other PDFs; math formulas in blog posts;
  dates, and the "code · institution · term" line of courses, so that excerpts read as sentences. A course's code and
  institution can still be found (searching "ECE 532" finds the course). To keep another part of a page out of search,
  add `data-pagefind-ignore` to its tag.
- **In `npm run dev` there is no index**: the search box says so. To try search, run `npm run build` and then
  `npm run preview`, and open the address it prints.
- The search files load only when someone opens the search, so they don't slow down the pages.
- On /publications/ the **/** key jumps to the publications filter.

---

## Keep files tidy (formatting)

The repository uses [Prettier](https://prettier.io) for consistent indentation and line breaks.

- In VS Code with the Prettier extension, files are formatted every time you save.
- From the terminal: `npm run format` formats every file. `npm run format:check` only lists files that need it.
- `papers.bib` and everything in `public/` are never reformatted.

Formatting never changes how the site looks.

---

## When the build fails

The build stops at the first problem it finds and prints a message in the terminal (and, while `npm run dev` is
running, on the page in the browser). To read it:

1. **Look for the line that names a file**, such as `src/data/team.yml` or `src/content/news/….md`. That is the file to
   fix. The message usually also gives the entry (a person, a paper key) and the field.
2. **Ignore the "Stack trace" lines** below it (`at getEntryData (…/node_modules/astro/…)`). They point into Astro's
   own code, not yours.
3. Fix the file, save, and run `npm run build` again.

Real examples:

| Message                                                                                                  | What to do                                                                                   |
| -------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| `src/data/team.yml: Nested mappings are not allowed in compact mappings at line 90, column 9`            | Indentation is off near line 90. Every field under `- name:` starts with exactly two spaces. |
| `Nested mappings are not allowed … title: Topics: Data Science` (with `Location: …/2026-fall-ece888.md`) | A colon inside a value. Put the value in quotes: `title: "Topics: Data Science"`.            |
| `src/data/venues.yml: Implicit keys need to be on a single line at line 53`                              | A missing quote or colon at line 53, e.g. `"ICML:` instead of `"ICML":`.                     |
| `team → jiaming-liu data does not match collection schema. year: … alumni … require "year"`              | An alumni entry (no `current: true`) needs `year:`.                                          |
| `teaching → 2026-fall-ece888 … semester: Invalid option: expected one of "Spring"\|"Summer"\|"Fall"`     | Write the season with a capital letter.                                                      |
| `src/content/news/….md: "date" must look like 2027-01-04 … and be a real day, got "2026-12-33"`          | Fix the date in that news file.                                                              |
| `src/data/papers.bib: Token mismatch, expected "}" … at line 22 … in "mastersthesis"`                    | The entry just before line 22 is missing its closing `}` (or has an extra `{`).              |
| `src/data/site.yml: "cv" is not a file in public/assets/pdf/`                                            | The file named in `cv:` doesn't exist. Check the spelling, or copy the PDF there.            |
| `src/content/blog/….md, line 9: this formula can't be rendered: KaTeX parse error: …`                    | A LaTeX mistake in that line's formula, often a missing `}`, or a lone `$` (write `\$`).     |

**Warnings** (`[WARN]`) don't stop the build, but something will look incomplete:

- `… abbr "XYZ" is not in src/data/venues.yml`: add the venue.
- `… pdf "name.pdf" is not in public/assets/pdf/`: copy the PDF there or fix the name.
- `… link "text" has an empty URL`: a `[text]()` link in a news file or the bio needs its address.
- `[WARN] [team] … photo "…" is not in src/assets/team/`: add the photo or fix the file name.
- `… duplicate BibTeX key`: two entries in `papers.bib` have the same key.

**Still stuck?** Undo your changes to see whether they are the cause:

- `git status` lists the files you changed; `git diff` shows the changes line by line.
- `git stash` sets all your changes aside (the site is back to the last commit), and `git stash pop` brings them back.
- `git restore src/data/team.yml` throws away your changes to that one file. This can't be undone.

---

## All commands

Run these in the VS Code terminal, in the repository folder.

| Command                | What it does                                                                                                                                     |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `npm run dev`          | Preview the site at <http://localhost:4321>, reloading on every save. Stop with Ctrl+C.                                                          |
| `npm run check`        | Check the code and data for mistakes. Must end with `0 errors`.                                                                                  |
| `npm run build`        | Build the finished site, with its search index, into `dist/`. Must end with `Complete!`.                                                         |
| `npm run preview`      | Serve the built site from `dist/` (run `npm run build` first).                                                                                   |
| `npm run format`       | Tidy the formatting of all files (Prettier).                                                                                                     |
| `npm run format:check` | List files whose formatting needs tidying, without changing them.                                                                                |
| `npm run screenshots`  | With `npm run dev` running in another terminal: save screenshots of the main pages to `.screenshots/` and report problems (needs Google Chrome). |
| `npm run icons`        | Redraw the favicons in `public/` after changing the logo or colors.                                                                              |
| `npm run og-image`     | Redraw the link-preview image `public/og-default.png` after changing the name, affiliation, colors or font (needs Google Chrome).                |
