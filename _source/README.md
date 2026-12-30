# Updating soumilray.github.io

Add content in the three folders at the top of the project. In VS Code Source Control, stage only the files you intend to publish, commit, and push to `master`. [Publish website](https://github.com/SoumilRay/soumilray.github.io/actions/workflows/pages.yml) builds and deploys the site. A failed build leaves the previous version online. Removing a source entry removes its page on the next successful deployment.

**This repository is public.** Only add material you want to share. Export photos without private location data before committing. The build strips metadata from web images, but the originals and their Git history remain public. Apple Journal is separate.

## Books

Create `books/shoe-dog/` with a single `cover.jpg` and a file called `notes.md`. Use lowercase letters, digits and hyphens for the folder name. This example creates `/bookshelf/shoe-dog.html`.

```md
---
title: "Shoe Dog"
author: "Phil Knight"
---

Write your notes here.

Leave a blank line between paragraphs.
```

No date needed. The bookshelf shuffles on each page load. With JavaScript disabled, it uses the optional `order` field and then the title. All covers share a display height and keep their original proportions. Crop any unwanted margins before uploading. No width field is needed. JPEG, PNG, WebP, AVIF and SVG covers are supported.

## Photographs

Drop a JPEG, PNG, WebP or AVIF into `photographs/`. The filename without the extension is the caption. Quotation marks, ampersands and dates in the caption are fine. For example, `A walk in Philly, May 2026.jpg` displays “A walk in Philly, May 2026”. Keep captions short. Export HEIC as JPEG first. The build preserves full resolution. Each photo fits inside its Polaroid without cropping or stretching, with paper visible around non-square photos.

To give different photos the same caption, use a different number followed by two underscores for each file. Both `07__Kolkata.jpg` and `08__Kolkata.jpg` display “Kolkata”. The prefix also sets the display order. Unnumbered photos appear first, alphabetically by caption. Numbered photos follow in ascending order.

For an optional screen reader description, match the full filename stem, including the prefix. For example, use `07__Kolkata.alt.txt` for `07__Kolkata.jpg`. Rename or remove it with its photo.

Local builds and GitHub Actions each keep a separate cache of lossless WebP copies in `.cache/photos/`. The first build in each environment processes every photo. Subsequent builds reuse matching file contents, even after a rename. The build prints how many photos it reused and processed. Only current photos go into `_site/`.

The local cache is ignored by Git. Old copies can remain after edits or deletions. To reclaim space, delete `.cache/photos/` between builds. The next build recreates it automatically.

## Musings

Create a file like `musings/an-afternoon.md` using lowercase letters, digits and hyphens. Essays appear newest first. Dates use YYYY-MM-DD.

```md
---
title: "An afternoon"
date: 2026-12-28
---

Write your essay here.
```

Both books and essays support Markdown paragraphs, links, lists and emphasis. Keep the two lines of three dashes around the header. Quote titles containing a colon.

## Design and optional local preview

Edit `_source/bio.html` for the bio and `assets/portrait.jpg` for the portrait. Layouts and credits live in `_source/build.mjs`. Shared styles and interactions live in `assets/site.css` and `assets/site.js`.

For a local preview with Node 22, run these commands from the repository root.

```sh
npm ci --prefix _source --ignore-scripts
npm run preview --prefix _source
```

Open [the preview](http://127.0.0.1:4173/). Rebuild with `node _source/build.mjs` after editing, then refresh. Only generated output belongs in `_site/`. It is replaced on every build and excluded from Git. The Bio layout controls are available locally and through [preview mode](https://soumilray.github.io/?tune). Changes to these controls are local to the browser.
