# Kennie Mandolang — Portfolio: "COMP DUNGEON" (darkzill)

An interactive portfolio styled as a **Shin Megami Tensei–inspired first-person dungeon crawler**.
Walk a grid-based occult dungeon lit by torchlight, inspect "section gates" to read content, and
fight **turn-based demon battles** to recruit demons and unlock sections. Built with plain
**HTML + Canvas + vanilla JS** — no build, no framework, no external audio/image assets
(all SFX and BGM are synthesized in the browser via Web Audio).

## Controls

| Action | Keyboard | Mobile |
|---|---|---|
| Step forward / back | `↑` `↓` / `W` `S` | ▲ / ▼ |
| Turn left / right | `←` `→` / `A` `D` | ↺ / ↻ |
| Inspect gate | `Enter` / `Space` | ● |
| Navigation menu | `Esc` | ☰ MENU |

**In a battle** (random demon encounter): `↑↓` choose · `Enter` select · `Esc` = RUN.
- **ATTACK** — basic strike. **SKILL** — EXPLOIT (heavy hit, costs MP) / FIREWALL (heal, costs MP).
- **TALK** — negotiate; the demon joins your compendium and reveals its section (the peaceful path).
- **RUN** — always flee. **Win** recruits the demon → opens its section. **Lose** = soft retreat to the entrance (no penalty). Battles are opt-out via the ENCOUNTERS toggle, and READ MODE skips them entirely.

## HUD toggles

- **📖 READ MODE** — shows all content as a plain scrollable page (no game). The fast path for recruiters.
- **⚔ ENCOUNTERS** — turn random battles on/off.
- **🔊 SFX** — mute/unmute synthesized sound + ambient BGM (remembered across visits).

## Run locally

```bash
python -m http.server 8000
# open http://localhost:8000
```

Opening `index.html` directly also works (scripts are classic, non-module).

## Project structure

```
fortofolio_darkzill/
├── index.html          # canvas + all overlays (title, panel, menu, encounter, read mode, HUD, dpad)
├── css/style.css       # Shin Megami Tensei theme
├── js/
│   ├── data.js         # ALL content + demon encounter pool (single source of truth)
│   ├── audio.js        # Web Audio SFX engine (synthesized, no asset files)
│   ├── world.js        # dungeon grid map, rooms, section gates, collision
│   ├── engine.js       # first-person grid-step renderer + movement + camera
│   ├── encounter.js    # random encounter / demon negotiation
│   ├── ui.js           # title screen, section panels, ESC menu, read mode, HUD, minimap
│   └── main.js         # bootstrap
├── assets/cv/          # downloadable CV (PDF)
└── *.bak               # previous versions (cyber theme, 2D top-down dungeon)
```

## Edit content

- **All text / projects / skills / experience / awards / contact** → `js/data.js`.
- **Demon encounter pool** → `COMP.data.demons` in `js/data.js`.
- **Dungeon layout** → `js/world.js` (room rectangles + corridors).
- **Colors** → CSS variables at the top of `css/style.css` (`--blood`, `--void`, `--bone`, …).
- **CV file** → replace `assets/cv/Kennie-Mandolang-CV.pdf`.

## Previous versions (kept as backups)

- `*.cyber.*.bak` — original neon "hacker terminal" scrolling site.
- `*.dungeon2d.bak` — top-down explorable 2D version.

To restore one, copy the relevant `.bak` back over `index.html` / `css/style.css` / `js/*`.

## Deploy (free)

- **GitHub Pages**: push repo → Settings → Pages → Source `main` `/root`.
- **Vercel**: import repo → framework preset "Other" (no build) → deploy.

## Accessibility & UX

- Keyboard-first; **Read Mode** gives full content without the game.
- Respects `prefers-reduced-motion` (intro auto-dismisses, transitions disabled).
- Encounters are always escapable and can be turned off.
- Mobile on-screen controls; very small screens default to Read Mode.
