# VICE SIX — GTA VI fan wallpaper archive

A static, single-page wallpaper gallery built around the eight GTA VI samples you provided.
Browse by mood or format, preview in a lightbox, save favourites, and download the original file.

No build step, no dependencies, no backend.

## Live site

**<https://thejalajkamat-lgtm.github.io/vice-six-wallpapers/>**

Hosted on GitHub Pages from the `main` branch of this folder's repository. Push to
`main` to publish an update.

## Run it

**Easiest (Windows):** double-click `start.bat`. It starts a local server and opens
`http://127.0.0.1:8080/` in your browser.

**Manually:**

```powershell
cd "vice-vi-wallpapers"
python -m http.server 8080 --bind 127.0.0.1
```

Then open <http://127.0.0.1:8080/>.

Opening `index.html` directly also works, but a local server is recommended so the
download buttons reliably save files instead of opening them in a tab.

## What's inside

```
index.html              page structure and social preview meta
css/style.css           all styling (sunset-postcard theme, responsive)
js/wallpapers.js        wallpaper catalogue — edit this to add images
js/app.js               filtering, search, favourites, lightbox, downloads
assets/wallpapers/      original JPGs (what visitors download)
assets/thumbs/          WebP thumbnails used by the gallery grid
assets/og-cover.jpg     1200 × 630 social share card
assets/favicon.svg      VI mark
jalaj-kamat/            separate personal site, served at /jalaj-kamat/
.nojekyll               serve the folder as-is on GitHub Pages
```

## Personal site (subfolder)

`jalaj-kamat/` is a second, unrelated site — Jalaj Kamat's personal page —
served by the same Pages deployment at
<https://thejalajkamat-lgtm.github.io/vice-six-wallpapers/jalaj-kamat/>.

It has its own `css/`, `js/` and `assets/`, plus a README with its content
checklist. The gallery never loads anything from it, and its styles are scoped
to its own page, so the two can be edited independently.

## Adding a wallpaper

1. Drop the original image into `assets/wallpapers/` (JPG recommended).
2. Make a thumbnail in `assets/thumbs/` (WebP, around 720px wide).
3. Add an entry to the array in `js/wallpapers.js`:

```js
{
  id: "my-new-wallpaper",          // used for the download filename
  title: "My New Wallpaper",
  file: "assets/wallpapers/my-new-wallpaper.jpg",
  thumb: "assets/thumbs/my-new-wallpaper.webp",
  width: 1440,
  height: 2560,
  orientation: "portrait",         // "portrait", "landscape" or "square"
  kb: 512,
  tags: ["sunset", "cars"],        // used by the filters and search
  accent: "#ff2d8d",
  description: "One line shown in the preview."
}
```

The counts, filters and search update automatically.

## Notes

- Favourites are stored in the browser via `localStorage`; nothing is uploaded.
- The images shown are the samples you supplied, at their stored resolution
  (736px wide). Downloads are those same original files.
- This is an unofficial, non-commercial fan project. It is not affiliated with,
  endorsed by, or sponsored by Rockstar Games or Take-Two Interactive. Grand Theft
  Auto, GTA, Vice City and related marks are trademarks of their respective owners.
