# Launch checklist: switching kamilov.io to this site

> **Done on 2026-12-15.** kamilov.io is served from the `master` branch of this repository,
> [ukmlv/ukmlv.github.io](https://github.com/ukmlv/ukmlv.github.io), through the **Deploy to GitHub Pages** workflow
> (Pages source "GitHub Actions"); the launch commit is 4fca4b9. This file is kept as a record of how the switch was
> made and of how to undo it. For everyday work, see [EDITING.md](EDITING.md).
>
> **Backups of the old al-folio site** (all in this repository, keep them until you are sure you won't roll back):
>
> - branch `al-folio-master` (848c85e): the al-folio source, the old `master`;
> - tag `al-folio-gh-pages` (626ede9): the built al-folio site, the old `gh-pages`;
> - branch `gh-pages` (626ede9): unchanged since 2026-12-04.
>
> To go back to the al-folio site, see [7. Rollback](#7-rollback-back-to-the-al-folio-site).

The checklist below is as it was followed, written before the switch: "this repository" there means the private
working copy ukmlv/kamilov-site (now retired), and "today" means before the launch. Corrections from the launch are
marked **At launch**.

Before the launch, kamilov.io was served from the al-folio site in the public repository
[ukmlv/ukmlv.github.io](https://github.com/ukmlv/ukmlv.github.io). This checklist moved it to the Astro site from the
private repository ukmlv/kamilov-site. It was followed by hand, top to bottom: the deploy workflow runs only once the
code is in ukmlv/ukmlv.github.io.

The plan in one paragraph: back up the current `master` branch, push this code to a new branch, replace `master` with
it, switch GitHub Pages from "deploy from the gh-pages branch" to "GitHub Actions", and check the live site. The
`gh-pages` branch, which holds the built al-folio site, is never touched, so going back is two settings changes and one
push (see Rollback).

Allow an hour. Commands are for the Terminal on your Mac; replace nothing unless a step says so.

---

## How kamilov.io is set up today

What I could see from the two repositories, from GitHub's API for the repository (read-only), and from DNS, on
2026-12-15:

| What                       | Value today                                                                                                       |
| -------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| Pages source               | **Deploy from a branch**: `gh-pages`, folder `/ (root)` ("legacy" build type)                                     |
| How gh-pages is made       | al-folio's `.github/workflows/deploy.yml` on `master` builds with Jekyll and pushes the result to `gh-pages`      |
| Custom domain (setting)    | `kamilov.io`, **Enforce HTTPS** on                                                                                |
| CNAME file                 | `kamilov.io` on `gh-pages` (none on `master`)                                                                     |
| HTTPS certificate          | approved, for `kamilov.io` and `www.kamilov.io`, renewed by GitHub (current one expires 2027-01-21)               |
| DNS                        | `kamilov.io` A records 185.199.108.153, .109, .110, .111 (GitHub Pages); `www.kamilov.io` CNAME `ukmlv.github.io` |
| Custom 404 page            | yes                                                                                                               |
| `github-pages` environment | exists; deployments allowed from branches `master` and `gh-pages`                                                 |
| Branch protection          | none on `master`; no rulesets                                                                                     |
| Actions                    | enabled, all actions allowed                                                                                      |
| Last commits               | `master` 848c85e (2026-12-03), `gh-pages` 626ede9 (2026-12-04)                                                    |

With "GitHub Actions" as the Pages source, the custom domain comes from the setting, not from a CNAME file. The new
site still ships `public/CNAME` (kamilov.io) so the domain is written down in the code. DNS does not change.

---

## 1. Before you switch

On GitHub, in ukmlv/ukmlv.github.io → **Settings** → **Pages**, check and write down:

- [ ] **Source** is "Deploy from a branch", branch `gh-pages`, folder `/ (root)`. (You need this for rollback.)
- [ ] **Custom domain** shows `kamilov.io` with a green "DNS check successful".
- [ ] **Enforce HTTPS** is ticked.
- [ ] Optional but recommended: verify kamilov.io for your account (your profile → **Settings** → **Pages** →
      **Add a domain**). It stops anyone else's repository from claiming the domain. The API shows it is not verified
      today.

In ukmlv/ukmlv.github.io → **Settings** → **Environments** → **github-pages**:

- [ ] Under **Deployment branches and tags**, `master` is allowed (it is today).

On your computer, in this repository (`kamilov-site`):

- [ ] `git status` says "nothing to commit", and `git log -1` is the version you want to publish.
- [ ] `npm ci`, `npm run check` (0 errors, warnings, hints) and `npm run build` all pass.
- [ ] `src/data/site.yml`: `blog: enabled:` is what you want at launch (currently `false`), and `google_analytics` and
      `google_site_verification` are set.

## 2. Back up the current al-folio site

In your clone of the old site:

```sh
cd ~/Documents/GitHub/ukmlv.github.io
git fetch origin
git branch al-folio-master origin/master
git push origin al-folio-master
git tag al-folio-gh-pages origin/gh-pages
git push origin al-folio-gh-pages
```

- [ ] On GitHub, the branch list shows `al-folio-master`, and the tags list shows `al-folio-gh-pages`.
- [ ] Note the two commit IDs: `git rev-parse --short origin/master origin/gh-pages` (848c85e and 626ede9 unless
      something changed).

## 3. Push this code to a new branch

```sh
cd ~/Documents/GitHub/kamilov-site
git remote add public https://github.com/ukmlv/ukmlv.github.io.git
git push public main:astro
```

Nothing is built or published: the workflow only runs for `master`.

- [ ] On GitHub, ukmlv/ukmlv.github.io has a branch `astro` with this repository's files (`astro.config.mjs`,
      `src/`, `.github/workflows/deploy.yml`).

## 4. Replace master

```sh
git push --force-with-lease=master:848c85e public main:master
```

(Use the `master` commit ID from step 2 if it differs. `--force-with-lease` refuses if `master` changed meanwhile.)

What happens:

- The old al-folio workflows are gone from `master`, so `gh-pages` is no longer rebuilt.
- The new **Deploy to GitHub Pages** workflow starts (Actions tab). Its **build** job should pass, and its **deploy**
  job can succeed as soon as `master` is replaced, before the source switch in step 5. Be ready for the new site to go
  live at this step.

**At launch:** the push of 4fca4b9 to `master` ran both jobs green within a minute (run 49548430917:
build 13:14:14–13:14:42 UTC, deploy done 13:14:56). The checklist had expected the deploy job to fail
here; it did not. Step 5's re-run (run 49548932001, 13:16 UTC) was then green too.

- [ ] The **build** job is green. If it is red, stop and read its log; the live site is unaffected.
- [ ] If the **deploy** job is green too, go straight on to step 5 to check the settings, then step 6.

## 5. Switch Pages to GitHub Actions

1. ukmlv/ukmlv.github.io → **Settings** → **Pages** → **Build and deployment** → **Source**: choose
   **GitHub Actions**.
2. Check that **Custom domain** still shows `kamilov.io` and **Enforce HTTPS** is still ticked. If the domain field is
   empty, type `kamilov.io`, **Save**, wait for the DNS check, then tick **Enforce HTTPS**.
3. **Actions** → **Deploy to GitHub Pages** → open the run from step 4 → **Re-run all jobs** (or **Run workflow** on
   `master`).

- [ ] Both jobs are green, and the deploy job shows `https://kamilov.io/`.

## 6. Check the live site

Use a private window so nothing is cached. If a page still looks like al-folio, wait a few minutes and reload.

**Pages**

- [ ] https://kamilov.io/ (name, tagline, portrait, bio, latest news), /publications/, /team/, /teaching/, /news/
- [ ] Every course page from /teaching/ and every full news post from /news/ opens
- [ ] /cv/ opens the CV PDF
- [ ] https://kamilov.io/no-such-page/ shows the site's own 404 page
- [ ] http://kamilov.io/ goes to https://, and https://www.kamilov.io/ goes to https://kamilov.io/
- [ ] The tab icon is the rosette (a red scalloped edge around a dark ring with blue petals; at tab size the petals
      merge into a blue disc), and the link preview (paste https://kamilov.io/ into a chat) shows the rosette above
      your name and "University of Wisconsin–Madison". Browsers keep old icons for a while; a private window helps.
- [ ] https://kamilov.io/sitemap.xml and https://kamilov.io/sitemap-index.xml both open (the same sitemap index)

**Old addresses (redirects)**

- [ ] /news/20240617_announcement/ → /news/ with that item at the top of the window
- [ ] /news/20260710_new_paper_DenseAR/, /news/20250425_-inauguration_snyder/, /news/20250729_naturecomms_accepted/,
      /news/20251129_ac_cvpr/ → their rows on /news/
- [ ] /alumni/ → /team/, scrolled to Alumni
- [ ] Every old address at once (in the old site's clone; it reads the al-folio sitemap kept on `gh-pages`):

  ```sh
  cd ~/Documents/GitHub/ukmlv.github.io
  git show origin/gh-pages:sitemap.xml | grep -o '<loc>[^<]*' | sed 's/<loc>//' | while read -r url; do
    echo "$(curl -s -o /dev/null -w '%{http_code}' "$url") $url"
  done | sort
  ```

  Expected: `200` for all of them except seven `404`s that have no new home on purpose: `/blog/`, `/blog/2026/`,
  `/blog/2026/blog-template/`, `/blog/tag/formatting/`, `/blog/tag/template/` (al-folio's sample post; the blog is
  switched off), `/repositories/` (an empty al-folio page) and `/_pages/dropdown/` (already a 404 page today).

**Search**

- [ ] Click the magnifier (or press Cmd+K), type `computational`: results labeled Paper, News, Course and Team, a
      result count, and **Show more** under the list
- [ ] Open a Paper result: /publications/ shows just that paper
- [ ] Escape closes the search

**Day and night**

- [ ] The moon/sun button switches modes and the choice survives a reload; check the home page and /publications/ in
      both
- [ ] On your phone: the menu wraps under the logo, the search opens full width

**Google Analytics**

- [ ] Open https://kamilov.io/ in a normal browser window with ad blockers off. In Google Analytics (property with
      measurement ID G-JRCPT6HKBW) → **Reports** → **Realtime**, you appear within a minute or two.

**Google Search Console** (property kamilov.io)

- [ ] The property is still verified. (The site has the same `google-site-verification` tag as before; **View page
      source** on the home page and search for it.)
- [ ] **Sitemaps**: keep the existing `https://kamilov.io/sitemap.xml` entry; the new site serves its sitemap index
      at that address too. Open the entry (or submit `sitemap.xml` again) and check that its status is "Success"
      and that the discovered pages are the new ones (17 pages). No need to add `sitemap-index.xml` separately.
- [ ] **URL inspection** of `https://kamilov.io/`: **Test live URL** works; **Request indexing**.

## 7. Rollback (back to the al-folio site)

Do these in order. Step 1 alone already brings the old site back, because `gh-pages` was never changed.

1. ukmlv/ukmlv.github.io → **Settings** → **Pages** → **Source**: **Deploy from a branch**, branch `gh-pages`, folder
   `/ (root)`, **Save**. Check that **Custom domain** is `kamilov.io` and **Enforce HTTPS** is ticked. Within a few
   minutes kamilov.io shows the al-folio site again.
2. Put the al-folio code back on `master`. This replaces the Astro site on `master`, including every commit made
   since the launch, so save it to the `astro` branch first (`astro` holds the launch commit, and `master` builds on
   it, so this is a plain update):

   ```sh
   cd ~/Documents/GitHub/ukmlv.github.io
   git fetch origin
   git push origin origin/master:refs/heads/astro
   git push --force origin al-folio-master:master
   ```

   This also brings back al-folio's workflows, and its deploy workflow rebuilds `gh-pages` from that same code.

3. If `gh-pages` was changed by mistake, restore it from the tag:
   `git push --force origin al-folio-gh-pages:gh-pages`.

The `astro` branch stays in ukmlv/ukmlv.github.io for a later attempt; the archived ukmlv/kamilov-site is unaffected.

## 8. After the switch

**At launch:** done on 2026-12-15, except archiving kamilov-site (step 3), which is done by hand on GitHub. This
folder (`~/Documents/GitHub/ukmlv.github.io`) is the working copy, on `master`. Step 2 was checked on GitHub: the
only branch of kamilov-site, `main`, is at 4fca4b9, the launch commit, which is on `master` here; it has no tags. The
docs (step 4) were updated in the commit "Post-launch: docs for the public repository". Nothing was deleted (step 5).

Once the live site checks out, the public repository ukmlv/ukmlv.github.io becomes the **single working copy**, on
branch `master`. Every push to `master` there rebuilds kamilov.io within a few minutes (the **Actions** tab shows
progress and errors). This private repository, kamilov-site, is archived.

1. **Make a fresh clone of the public repository** and work there from now on:

   ```sh
   cd ~/Documents/GitHub
   mv ukmlv.github.io ukmlv.github.io-al-folio   # the old al-folio clone, kept for reference
   git clone https://github.com/ukmlv/ukmlv.github.io.git
   cd ukmlv.github.io
   npm ci
   npm run build
   ```

   Open this folder in VS Code instead of `kamilov-site`.

2. **Check nothing is left only in the private repository**: in `kamilov-site`, `git status` is clean and
   `git log public/master..main` prints nothing (every commit is on the public `master`).
3. **Archive kamilov-site**: on GitHub, ukmlv/kamilov-site → **Settings** → **General** → **Danger Zone** →
   **Archive this repository**. It becomes read-only and stays available for reference. Keep the local folder or
   delete it once you are used to the new one.
4. **Post-launch task: update the docs for the new working copy.** In ukmlv/ukmlv.github.io, update:
   - `EDITING.md`, "Setting up on a new computer": clone `https://github.com/ukmlv/ukmlv.github.io.git` into
     `ukmlv.github.io` instead of kamilov-site, and open that folder;
   - `EDITING.md`, the everyday loop (edit, preview, commit, push): the branch is `master`, so a push ends in
     `master -> master`, and "What happens after a push" becomes "the site is rebuilt and published in a few
     minutes";
   - `README.md` and `AGENTS.md`: the repository is public and publishes kamilov.io from `master`; drop "private"
     and "nothing publishes from it". The repository guard in `.github/workflows/deploy.yml` stays as it is.

   Commit and push to `master`; the site rebuilds, and the docs change nothing visible.

5. Keep `al-folio-master`, the `al-folio-gh-pages` tag and the `gh-pages` branch until you are sure you won't roll
   back. After that they can be deleted, and Pages no longer needs the `gh-pages` entry under **Environments** →
   **github-pages**.

## What could not be checked in advance

**At launch:** the workflow ran green on its first push; the deploy job did not fail in step 4 but succeeded straight
away (see step 4); the custom domain `kamilov.io` and **Enforce HTTPS** were kept with the "GitHub Actions" source.
The notes below are as written before the launch.

- The workflow has never run on GitHub: it only runs in ukmlv/ukmlv.github.io. A fresh clone of this repository
  installs and builds locally with Node 24 (the version the workflow uses), and the lockfile includes the Linux
  builds of the tools that need them, but the first real run is step 4.
- That the deploy job fails harmlessly in step 4 (before the source switch), and that switching the source in step 5
  keeps the old site online until the first Actions deployment finishes. Expect, at worst, a few minutes of an old or
  missing page between steps 5 and the green deploy job.
- That the custom domain setting is kept when the source changes. I expect it to be, since it is a repository
  setting; step 5.2 covers it either way.
- Google Analytics realtime and Search Console: these can only be checked on the live domain. Locally, the
  Analytics tag is in the built pages and loads gtag.js only at kamilov.io.
