/* ============================================================
   COMP DUNGEON — world/map definition
   Tile grid: 0=floor, 1=wall, 2=door(open floor between rooms)
   1 tile = TILE px. Hub in the center, 6 rooms around it.
   window.COMP.world: { TILE, cols, rows, grid, rooms, altars, isWall }
   ============================================================ */
(function () {
  const COMP = (window.COMP = window.COMP || {});

  const TILE = 32;
  const COLS = 60;
  const ROWS = 46;

  // Build grid: start all walls, carve rooms + corridors.
  const grid = [];
  for (let y = 0; y < ROWS; y++) {
    grid.push(new Array(COLS).fill(1));
  }

  function carveRect(x0, y0, w, h) {
    for (let y = y0; y < y0 + h; y++) {
      for (let x = x0; x < x0 + w; x++) {
        if (x >= 0 && x < COLS && y >= 0 && y < ROWS) grid[y][x] = 0;
      }
    }
  }

  // Room rects: { x, y, w, h } in tiles. Hub center, 6 rooms in a ring.
  const HUB = { x: 24, y: 17, w: 12, h: 12 };
  const ROOM_W = 14;
  const ROOM_H = 10;

  const layout = {
    about: { x: 2, y: 4, w: ROOM_W, h: ROOM_H }, // top-left
    skills: { x: 23, y: 2, w: ROOM_W, h: ROOM_H }, // top-center
    experience: { x: 44, y: 4, w: ROOM_W, h: ROOM_H }, // top-right
    awards: { x: 2, y: 32, w: ROOM_W, h: ROOM_H }, // bottom-left
    projects: { x: 23, y: 34, w: ROOM_W, h: ROOM_H }, // bottom-center
    contact: { x: 44, y: 32, w: ROOM_W, h: ROOM_H }, // bottom-right
  };

  carveRect(HUB.x, HUB.y, HUB.w, HUB.h);
  Object.values(layout).forEach((r) => carveRect(r.x, r.y, r.w, r.h));

  // Corridors connecting hub to each room (straight lines, 2-tile wide)
  function carveHCorridor(x0, x1, y) {
    const x = Math.min(x0, x1);
    const w = Math.abs(x1 - x0) + 2;
    carveRect(x, y, w, 2);
  }
  function carveVCorridor(y0, y1, x) {
    const y = Math.min(y0, y1);
    const h = Math.abs(y1 - y0) + 2;
    carveRect(x, y, 2, h);
  }

  const hubCx = HUB.x + Math.floor(HUB.w / 2);
  const hubCy = HUB.y + Math.floor(HUB.h / 2);

  // top-left (about) -> hub
  carveHCorridor(layout.about.x + ROOM_W - 1, hubCx, layout.about.y + ROOM_H - 1);
  carveVCorridor(layout.about.y + ROOM_H - 1, HUB.y, hubCx);

  // top-center (skills) -> hub (straight down)
  carveVCorridor(layout.skills.y + ROOM_H, HUB.y, layout.skills.x + Math.floor(ROOM_W / 2));

  // top-right (experience) -> hub
  carveHCorridor(hubCx, layout.experience.x + 1, layout.experience.y + ROOM_H - 1);
  carveVCorridor(layout.experience.y + ROOM_H - 1, HUB.y, hubCx + 4);

  // bottom-left (awards) -> hub
  carveHCorridor(layout.awards.x + ROOM_W - 1, hubCx, layout.awards.y + 1);
  carveVCorridor(HUB.y + HUB.h - 1, layout.awards.y + 1, hubCx);

  // bottom-center (projects) -> hub (straight up)
  carveVCorridor(HUB.y + HUB.h - 1, layout.projects.y, layout.projects.x + Math.floor(ROOM_W / 2));

  // bottom-right (contact) -> hub
  carveHCorridor(hubCx, layout.contact.x + 1, layout.contact.y + 1);
  carveVCorridor(HUB.y + HUB.h - 1, layout.contact.y + 1, hubCx + 4);

  // Altars: interactable point at the center of each room, with the room id
  const altars = Object.keys(layout).map((id) => {
    const r = layout[id];
    return {
      id,
      x: (r.x + r.w / 2) * TILE,
      y: (r.y + r.h / 2) * TILE,
      radius: 46,
    };
  });

  // Gate tiles: each section's altar expressed in tile coords (for FP crawler)
  const gates = altars.map((a) => ({
    id: a.id,
    tx: Math.floor(a.x / TILE),
    ty: Math.floor(a.y / TILE),
  }));

  // Spawn point: hub center
  const spawn = { x: hubCx * TILE, y: hubCy * TILE };
  const spawnTile = { tx: hubCx, ty: hubCy };

  function isWallTile(tx, ty) {
    if (tx < 0 || ty < 0 || tx >= COLS || ty >= ROWS) return true;
    return grid[ty][tx] === 1;
  }
  function gateAt(tx, ty) {
    return gates.find((g) => g.tx === tx && g.ty === ty) || null;
  }

  function isWall(px, py) {
    const tx = Math.floor(px / TILE);
    const ty = Math.floor(py / TILE);
    if (tx < 0 || ty < 0 || tx >= COLS || ty >= ROWS) return true;
    return grid[ty][tx] === 1;
  }

  COMP.world = {
    TILE,
    cols: COLS,
    rows: ROWS,
    grid,
    layout,
    hub: HUB,
    altars,
    gates,
    spawn,
    spawnTile,
    isWall,
    isWallTile,
    gateAt,
    pxWidth: COLS * TILE,
    pxHeight: ROWS * TILE,
  };
})();
