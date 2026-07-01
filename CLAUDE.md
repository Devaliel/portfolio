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

- **`js/data.js`** — single source of truth for all portfolio content: `COMP.data.{profile, skills, experience, projects, featured, awards, contact, player, demons}`. `player` holds the summoner's battle stats (hp/mp/atk/skills); each `demons` entry carries battle stats (`hp`, `atk`) plus flavor + a `section` id. Also defines `COMP.rooms` (the section list used by both the nav menu and the dungeon gates). Edit this file to change any text, add a project, or add a battle "demon".
- **`js/world.js`** — the dungeon as a tile grid (`0`=floor, `1`=wall). Builds a hub room + 6 themed rooms connected by corridors, and derives `COMP.world.gates` (tile coordinates mapped to section ids) from the room layout. Exposes `isWallTile`, `gateAt`, `spawnTile`.
- **`js/engine.js`** — the first-person renderer and movement/input loop. Player state is grid-based (`{tx, ty, facing}`), not pixel-based: forward/back steps one tile, left/right turns 90°, with a short tween animation (skipped under `prefers-reduced-motion`). Renders the perspective corridor view on `<canvas id="gameCanvas">` using procedurally generated tile patterns (brick wall texture, floor texture, noise/grain overlay) built once via `buildPatterns()` — there are no external image/audio assets anywhere in this project. Lighting/atmosphere is layered on top each frame: a warm player torch light (`drawTorchLight`, additive), wall-mounted torches (`drawWallTorches`), drifting dust motes, a `flick` flicker multiplier, and a soft vignette — all skipped/steadied under `prefers-reduced-motion`. Detects when the player is facing/standing on a section gate and exposes that via `setInteractHandler`/`setRoomChangeHandler`/`setStepHandler` callbacks rather than calling into UI directly.
- **`js/ui.js`** — all DOM overlays: title screen, the section content panel (`COMP.ui.openSection(id)` renders one of the `templates` built from `COMP.data`), the Esc command menu (teleports the engine player to a gate and opens that section), Read Mode (renders *all* sections as one scrollable page — the accessible, non-game path), and the HUD (room label, minimap, mute/encounters/read-mode toggles).
- **`js/encounter.js`** — random **turn-based battle** overlay (SMT-lite), triggered by `engine.js`'s step handler every 4–8 corridor steps (not while standing on a gate). The summoner (`COMP.data.player`) fights a demon (`COMP.data.demons`) via ATTACK / SKILL (EXPLOIT/FIREWALL, MP-gated) / TALK (peaceful recruit) / RUN. Win or successful TALK recruits the demon and calls `COMP.ui.openSection(demon.section)`; losing soft-retreats to the hub via `engine.teleportTo('hub')`. Toggling BGM to battle mode is done here via `COMP.audio.setBattle(true/false)`. A `busy` flag locks input while a turn resolves.
- **`js/audio.js`** — all SFX **and BGM** are synthesized via Web Audio (no audio files). SFX play through `master`; BGM plays through a separate `bgmGain` node driven by a `setInterval` note scheduler with two modes (`ambient` dungeon drone / `battle` arp), switched by `setBattle()`. Unlocked on first user gesture (`start()` kicks off BGM); mute state persists in `localStorage` and gates both SFX and BGM.

### Pause coordination

Several independent overlays (section panel, Esc menu, encounter, Read Mode) can be open at once in principle; `engine.js`'s `setPaused()` is the single switch that stops dungeon movement/input. Each overlay in `ui.js`/`encounter.js` is responsible for calling `setPaused(true)` on open and `setPaused(false)` on close **only if no other overlay is still open** — check existing open/close functions for this pattern before adding a new overlay.

### Theming

All colors are CSS custom properties in `css/style.css` (`--void`, `--blood`, `--bone`, `--gold`, `--teal`, etc.) — change the palette there. The canvas renderer in `engine.js` does **not** read CSS variables (canvas can't); its procedural texture/fog colors are hardcoded RGB literals near the top of the file and must be kept in sync by hand if the CSS palette changes.

### Previous versions

This is the third major visual iteration of the site. Earlier versions are kept as sibling `.bak` files (not deleted) so they can be restored by copying back over the active files:
- `*.cyber.*.bak` — original neon "hacker terminal" scrolling site.
- `*.dungeon2d.bak` — top-down (not first-person) explorable dungeon.

Don't delete `.bak` files casually; they're intentional history, not stray clutter.
