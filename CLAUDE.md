# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

A static, single-page portfolio site for Kennie Mandolang ("darkzill"), themed as a **Shin Megami Tensei–style first-person grid-step dungeon crawler** ("COMP DUNGEON"). Plain HTML + Canvas + vanilla JS — **no build tool, no package.json, no framework**. Classic `<script>` tags, not ES modules, so `index.html` can be opened directly from disk or served statically.

## Commands

There is no build/lint/test tooling in this repo. The only relevant command is running a local static server:

```bash
python -m http.server 8000
# then open http://localhost:8000
```

A VS Code launch config for this already exists at `.claude/launch.json`. Opening `index.html` directly via `file://` also works since all scripts are classic (non-module).

## Architecture

### Global namespace, fixed load order

Every module attaches to a single global `window.COMP` object instead of using imports/exports. **Load order in `index.html` is load-bearing** — each script assumes the previous ones already populated `COMP`:

```
data.js → audio.js → world.js → engine.js → ui.js → encounter.js → main.js
```

`main.js` is the only bootstrap entry point (`DOMContentLoaded`): it calls `COMP.engine.init(canvas)`, pauses the engine until the title screen is dismissed, then `COMP.ui.init()` and `COMP.encounter.init()`.

### Module responsibilities

- **`js/data.js`** — single source of truth for all portfolio content: `COMP.data.{profile, skills, experience, projects, featured, awards, contact, demons}`. Also defines `COMP.rooms` (the section list used by both the nav menu and the dungeon gates). Edit this file to change any text, add a project, or add a random-encounter "demon".
- **`js/world.js`** — the dungeon as a tile grid (`0`=floor, `1`=wall). Builds a hub room + 6 themed rooms connected by corridors, and derives `COMP.world.gates` (tile coordinates mapped to section ids) from the room layout. Exposes `isWallTile`, `gateAt`, `spawnTile`.
- **`js/engine.js`** — the first-person renderer and movement/input loop. Player state is grid-based (`{tx, ty, facing}`), not pixel-based: forward/back steps one tile, left/right turns 90°, with a short tween animation (skipped under `prefers-reduced-motion`). Renders the perspective corridor view on `<canvas id="gameCanvas">` using procedurally generated tile patterns (brick wall texture, floor texture, noise/grain overlay) built once via `buildPatterns()` — there are no external image/audio assets anywhere in this project. Detects when the player is facing/standing on a section gate and exposes that via `setInteractHandler`/`setRoomChangeHandler`/`setStepHandler` callbacks rather than calling into UI directly.
- **`js/ui.js`** — all DOM overlays: title screen, the section content panel (`COMP.ui.openSection(id)` renders one of the `templates` built from `COMP.data`), the Esc command menu (teleports the engine player to a gate and opens that section), Read Mode (renders *all* sections as one scrollable page — the accessible, non-game path), and the HUD (room label, minimap, mute/encounters/read-mode toggles).
- **`js/encounter.js`** — random encounter ("demon negotiation") overlay, triggered by `engine.js`'s step handler while walking corridors (not while standing on a gate). Demons come from `COMP.data.demons`. No HP/combat — only TALK/ANALYZE/LEAVE.
- **`js/audio.js`** — all SFX are synthesized via Web Audio (no audio files). Unlocked on first user gesture; mute state persists in `localStorage`.

### Pause coordination

Several independent overlays (section panel, Esc menu, encounter, Read Mode) can be open at once in principle; `engine.js`'s `setPaused()` is the single switch that stops dungeon movement/input. Each overlay in `ui.js`/`encounter.js` is responsible for calling `setPaused(true)` on open and `setPaused(false)` on close **only if no other overlay is still open** — check existing open/close functions for this pattern before adding a new overlay.

### Theming

All colors are CSS custom properties in `css/style.css` (`--void`, `--blood`, `--bone`, `--gold`, `--teal`, etc.) — change the palette there. The canvas renderer in `engine.js` does **not** read CSS variables (canvas can't); its procedural texture/fog colors are hardcoded RGB literals near the top of the file and must be kept in sync by hand if the CSS palette changes.

### Previous versions

This is the third major visual iteration of the site. Earlier versions are kept as sibling `.bak` files (not deleted) so they can be restored by copying back over the active files:
- `*.cyber.*.bak` — original neon "hacker terminal" scrolling site.
- `*.dungeon2d.bak` — top-down (not first-person) explorable dungeon.

Don't delete `.bak` files casually; they're intentional history, not stray clutter.
