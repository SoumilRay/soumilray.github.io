# Editing Soumil’s site

The bio uses Soumil’s text. The portrait, photographs, captions, book selections, notes, essays and dates are samples. The build reads only files in this project. Nothing syncs with Apple Journal. Copy only material you want to make public into this repository.

## Preview and rebuild

Open `index.html` directly, or run the following from the repository root with Node.js 22. No package installation is needed.

```sh
node _source/build.mjs
node _source/preview.mjs 4173
```

Open [the preview](http://127.0.0.1:4173/). Run the build again after changing content, then refresh the browser. For styling or script changes, just refresh. Stop the server with Ctrl+C.

On the local Bio page, **Text start** moves the left edge of the text, measured in pixels from the left of the page. On phones, it adjusts the lines beside the photo. **Justify last lines** extends justification to the end of each paragraph. The controls save your choices in the current browser. **Reset** restores the site defaults. Add `?tune` to the Bio URL to use the controls on a hosted preview.

## Update content

- **Bio** — Edit `_source/bio.html` and replace `assets/portrait.jpg` with a portrait. The page crops it to 4:5.
- **Bookshelf** — Copy a file in `_source/books/`. The first five lines give the title, author, cover filename in `assets/covers/`, width as a percentage of the shelf (try 65), and display order (lowest first). Leave a blank line before the notes.
- **Musings** — Copy a file in `_source/musings/`. Put the title on line one and the date in YYYY-MM-DD format on line two. Leave a blank line before the essay. The newest entry appears first.
- **Photographs** — Add images to `assets/photos/` and edit `_source/photos.json` in display order. Each photo is cropped to a square. Omit `tile` for individual images. Only the sample contact sheet uses it.

```json
[
  {
    "file": "evening.jpg",
    "caption": "After tennis",
    "alt": "Two rackets beside a court at sunset"
  }
]
```

Use filenames like `a-day-in-philly.txt` for writing. The filename becomes the page address. Separate paragraphs with a blank line. The text files contain plain text, so HTML and Markdown characters appear literally.

## Site files

`_source/build.mjs` holds the shared layout. `assets/site.css` controls typography, spacing, textures and breakpoints. `assets/site.js` handles the selected tab animation replay and optional mouse dragging on the photo wall.

The four root HTML files, `bookshelf/`, `musings/`, `assets/` and `.nojekyll` make up the static site. Rebuild before publishing. If you rename or remove an entry, remove its old generated HTML page too. The builder only writes pages and leaves unrelated files alone.
