# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

A static, single-page professional portfolio for Kennie Mandolang, S.T. (fullstack engineer, Manado, Indonesia). Plain HTML + CSS + one small vanilla JS file — **no build tool, no package.json, no framework**. `index.html` can be opened directly from disk or served statically.

The tone is deliberately classy and trustworthy (editorial layout, serif headings, restrained navy accent). Keep new content and styling in that register — no gimmicks.

## Commands

There is no build/lint/test tooling. To preview:

```bash
python -m http.server 8000
# then open http://localhost:8000
```

A VS Code launch config for this exists at `.claude/launch.json`.

## Architecture

- **`index.html`** — the single source of truth for site content (the CV in `assets/cv/cv-source.html` mirrors it; update both when content changes). Sections in order: hero (+ facts row), `#work` (featured project, `.project-grid` cards, "Earlier projects" `.archive` list), `#experience` (`.timeline`), `#expertise` (`.skills`), `#background` (education, certifications, recognition), `#contact`. Content is static HTML on purpose: the page must stay fully readable with JavaScript disabled and indexable by search engines. Don't move content into JS-rendered templates.
- **`css/style.css`** — all colors/fonts are CSS custom properties in `:root`; the dark palette overrides them in a `prefers-color-scheme: dark` block. Breakpoints: 960px, 820px (mobile nav appears), 600px. Includes a print stylesheet.
- **`js/main.js`** — progressive enhancement only: adds `.js` to `<html>`, mobile nav toggle, header border on scroll, footer year, scroll-spy for the active nav link, and a scroll reveal (`.reveal` / `.is-visible`, skipped under `prefers-reduced-motion`). The reveal styles only apply under `.js`, so nothing is hidden if the script fails.
- **`assets/`** — `cv/Kennie-Mandolang-CV.pdf` (generated from `cv/cv-source.html`; keep the two in sync and the PDF at two A4 pages), `favicon.svg`, `og.png` (1200×630 link preview). The owner asked for **no photos** on the site or the CV — don't add a portrait back.

## Content notes

- Most recent projects live in **private** repositories (hospital and client work). Their cards are labelled "Private repository" and must not link to the repos or expose internal details (hostnames, credentials, security findings).
- Earlier hospital projects link to the originals in the `RSUD-Dr-Sam-Ratulangi` GitHub organization rather than the personal forks.

## Previous versions

Earlier designs are kept as sibling `.bak` files (not deleted) so they can be restored by copying back over the active files:
- `*.cyber.*.bak` — original neon "hacker terminal" scrolling site.
- `*.dungeon2d.bak` — top-down explorable dungeon.
- `*.dungeon3d.bak` — first-person "COMP DUNGEON" crawler (its `CLAUDE.md`-era architecture: `js/{data,audio,world,engine,ui,encounter,main}`).

Don't delete `.bak` files casually; they're intentional history, not stray clutter.
