# Jalaj Kamat — personal site

A single-page site for Jalaj Kamat: agentic coding taught on YouTube, and
installed in small businesses.

Static: one HTML file, one stylesheet, one script. No build step, no
dependencies, no tracking.

## Preview

From this folder:

```powershell
python -m http.server 8080 --bind 127.0.0.1
```

Then open <http://127.0.0.1:8080/>. (A `file://` open mostly works, but
serving it is closer to the real thing.)

## What's here

| Path | What it is |
|------|------------|
| `index.html` | All markup, inline SVG icons, the booking dialog |
| `css/style.css` | Design tokens at the top, layout, responsive rules at the bottom |
| `js/app.js` | Hero run animation, booking dialog, form validation |
| `assets/fonts/` | Self-hosted woff2: Bricolage Grotesque, Instrument Sans, JetBrains Mono |
| `assets/favicon.svg` | Registration-mark monogram |

## Replace before going live

These are demo values. Everything is in `index.html` (plus one `mailto` in
`js/app.js` for the no-dialog fallback):

1. **YouTube** — replace the three `https://www.youtube.com/@jalajkamat` links.
   The two video cards under "The channel is where I show the work" should
   point at specific videos.
2. **Email** — replace `hello@jalajkamat.com` (two links, plus the fallback
   in `js/app.js`).
3. **Video thumbnails** — the two cards draw their own thumbnails in CSS
   (`.video__shot`). Swap in real YouTube stills if you prefer, keeping the
   16:9 crop.
4. **Demo links** — "Watch the 4-minute demo" currently jumps to the YouTube
   section. Point it at the actual video.
5. **Booking** — the dialog form validates and confirms on the client, but
   sends nothing. Wire `#book-form` to a calendar (Cal.com, Calendly) or a
   form endpoint, or replace the dialog button with your booking URL.
6. **Meta** — the canonical and `og:url` tags point at the live Pages URL.
   Add an `og:image` (1200 × 630) when you have one.

## Design system

- **Palette** — paper `#F4F0E6`, ink `#12141A`, cobalt `#1E36D8`, amber
  `#FFB627`. Cobalt does the work; amber is only for attention (time badge,
  tags, focus rings).
- **Type** — Bricolage Grotesque for display, Instrument Sans for body,
  JetBrains Mono only inside the run log and terminal artifacts.
- **Print cues** — hard offset shadows instead of soft ones, 1.5px ink
  borders, ruled-paper hero, subtle grain overlay, one big registration
  circle. This is the intentional look; keep it if you extend the page.
- **Motion** — one orchestrated moment, the hero run. Everything else
  responds to the cursor. `prefers-reduced-motion` skips the animation and
  shows the finished log.

## Accessibility

- Lighthouse 100 across accessibility, best practices and SEO (local run).
- Skip link, visible focus rings (cobalt on paper, amber on dark), semantic
  landmarks, native `<dialog>` for the booking flow.
- No color-only meaning: tags, states and the run log all carry text.
- Tested at 320, 360, 390, 414, 560, 768, 834, 1024, 1280 and 1440 px with
  no horizontal overflow.

## Deploy

This folder is published from the wallpaper repository, at
<https://thejalajkamat-lgtm.github.io/vice-six-wallpapers/jalaj-kamat/>.

It is a subfolder of `vice-six-wallpapers`, not its own repo: GitHub Pages
builds `main` at the root, so anything pushed there under `jalaj-kamat/` goes
live within a minute.

All internal URLs are relative, so the `/jalaj-kamat/` path works without
changes. If you move the folder or add a custom domain, update the canonical
and `og:url` tags in `index.html` at the same time.
