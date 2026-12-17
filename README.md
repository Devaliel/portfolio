# Kennie Mandolang — Portfolio

Personal portfolio and résumé site for Kennie Mandolang, S.T. — fullstack engineer, Manado, Indonesia.

A single static page: plain **HTML + CSS + a small vanilla JS file**. No build step, no framework.
All content is written directly in `index.html`, so it is readable without JavaScript and by search engines.

## Run locally

```bash
python -m http.server 8000
# open http://localhost:8000
```

Opening `index.html` directly from disk also works.

## Project structure

```
portfolio/
├── index.html            # all content: hero, work, experience, expertise, background, contact
├── css/style.css         # theme (light + automatic dark mode), layout, responsive rules
├── js/main.js            # optional enhancements: mobile menu, active nav link, scroll reveal
├── assets/
│   ├── cv/               # downloadable CV (PDF) + its HTML source (cv-source.html)
│   ├── favicon.svg
│   └── og.png            # 1200×630 link-preview image
└── *.bak                 # previous versions (see below)
```

## Editing content

- **Text, projects, experience, skills, contact** → edit `index.html` directly. Each section is marked with a
  `<!-- ============ NAME ============ -->` comment.
- **Add a project** → copy an `<article class="project">` block inside `.project-grid`. An odd number of cards is fine:
  the last one stretches to full width automatically.
- **Colors and fonts** → CSS custom properties at the top of `css/style.css` (`--accent`, `--bg`, `--ink`, …).
  The dark palette is in the `prefers-color-scheme: dark` block right below.
- **CV** → edit `assets/cv/cv-source.html`, then re-print it to `assets/cv/Kennie-Mandolang-CV.pdf` (see below).

## Updating the CV

The CV PDF is generated from `assets/cv/cv-source.html` (A4, two pages). Open it in Chrome, press Ctrl+P,
choose "Save as PDF", paper size A4, margins "Default", and tick "Background graphics". Save it over
`assets/cv/Kennie-Mandolang-CV.pdf`. Keep it to two pages.

## Deploy (free)

- **GitHub Pages**: Settings → Pages → Source: branch `main`, folder `/root`.
- **Vercel**: import the repo → framework preset "Other" (no build command) → deploy.

After deploying, change `og:image` in `index.html` to the full URL (e.g. `https://your-domain/assets/og.png`) so
link previews on LinkedIn and WhatsApp show the image.

## Previous versions

Earlier designs are kept as `.bak` files and can be restored by copying them back over the active files:

- `*.cyber.*.bak` — neon "hacker terminal" scrolling site.
- `*.dungeon2d.bak` — top-down explorable 2D dungeon.
- `*.dungeon3d.bak` — first-person "COMP DUNGEON" crawler with turn-based battles
  (`index`, `css/style`, and `js/{data,audio,world,engine,ui,encounter,main}`).
