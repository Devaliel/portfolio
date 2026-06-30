/* ============================================================
   COMP DUNGEON — first-person grid-step DRPG engine (SMT-style)
   Renders a perspective corridor on canvas; grid movement;
   step/turn transitions; section-gate detection; encounter steps.
   window.COMP.engine
   ============================================================ */
(function () {
  const COMP = (window.COMP = window.COMP || {});
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // facing: 0=N,1=E,2=S,3=W
  const DIRS = [
    { fx: 0, fy: -1 },
    { fx: 1, fy: 0 },
    { fx: 0, fy: 1 },
    { fx: -1, fy: 0 },
  ];
  const MAXD = 6;

  let canvas, ctx;
  let dpr = 1, viewW = 0, viewH = 0;

  let paused = false;
  let raf = null;

  const player = { tx: 0, ty: 0, facing: 0 };
  let activeGate = null;
  let currentRoom = "hub";

  // transition animation (commit-then-arrive)
  let anim = null; // { kind:'move'|'turn', t, dirSign }
  const ANIM_MS = prefersReduced ? 0 : 150;

  let interactHandler = null;
  let roomChangeHandler = null;
  let stepHandler = null;

  function resize() {
    if (!canvas) return;
    viewW = canvas.clientWidth;
    viewH = canvas.clientHeight;
    dpr = Math.max(1, window.devicePixelRatio || 1);
    canvas.width = Math.floor(viewW * dpr);
    canvas.height = Math.floor(viewH * dpr);
  }

  /* ---------------- grid logic ---------------- */

  function leftVec() { return DIRS[(player.facing + 3) % 4]; }
  function rightVec() { return DIRS[(player.facing + 1) % 4]; }
  function fwdVec() { return DIRS[player.facing]; }

  function cellAt(depth, lateral) {
    const f = fwdVec();
    const l = rightVec(); // lateral>0 = right
    return {
      tx: player.tx + f.fx * depth + l.fx * lateral,
      ty: player.ty + f.fy * depth + l.fy * lateral,
    };
  }

  function updateContext() {
    const w = COMP.world;
    // gate on current tile or directly ahead
    let g = w.gateAt(player.tx, player.ty);
    if (!g) {
      const ahead = cellAt(1, 0);
      g = w.gateAt(ahead.tx, ahead.ty);
    }
    const newGate = g ? g.id : null;
    if (newGate !== activeGate) {
      activeGate = newGate;
      if (COMP.ui && COMP.ui.setPrompt) COMP.ui.setPrompt(activeGate);
    }
    // room label from layout rects
    let room = "hub";
    const L = w.layout;
    Object.keys(L).forEach((id) => {
      const r = L[id];
      if (player.tx >= r.x && player.tx < r.x + r.w && player.ty >= r.y && player.ty < r.y + r.h) {
        room = id;
      }
    });
    if (room !== currentRoom) {
      currentRoom = room;
      if (roomChangeHandler) roomChangeHandler(room);
    }
  }

  function tryMove(sign) {
    if (anim || paused) return;
    const f = fwdVec();
    const ntx = player.tx + f.fx * sign;
    const nty = player.ty + f.fy * sign;
    if (COMP.world.isWallTile(ntx, nty)) {
      if (COMP.audio) COMP.audio.back();
      return;
    }
    player.tx = ntx;
    player.ty = nty;
    if (COMP.audio) COMP.audio.step();
    anim = { kind: "move", t: 0, sign };
    updateContext();
    // encounter step (only in corridor, not on a gate)
    if (!activeGate && stepHandler) stepHandler();
  }

  function turn(dir) {
    if (anim || paused) return;
    player.facing = (player.facing + (dir > 0 ? 1 : 3)) % 4;
    if (COMP.audio) COMP.audio.turn();
    anim = { kind: "turn", t: 0, sign: dir };
    updateContext();
  }

  function attemptInteract() {
    if (paused || !activeGate) return;
    if (interactHandler) interactHandler(activeGate);
  }

  /* ---------------- input ---------------- */

  function onKeyDown(e) {
    if (paused) return;
    const k = e.key.toLowerCase();
    if (k === "arrowup" || k === "w") { tryMove(1); e.preventDefault(); }
    else if (k === "arrowdown" || k === "s") { tryMove(-1); e.preventDefault(); }
    else if (k === "arrowleft" || k === "a") { turn(-1); e.preventDefault(); }
    else if (k === "arrowright" || k === "d") { turn(1); e.preventDefault(); }
    else if (k === "enter" || k === " ") { attemptInteract(); e.preventDefault(); }
  }

  /* ---------------- procedural textures (built once) ---------------- */

  let brickPattern = null;
  let floorPattern = null;
  let noisePattern = null;

  function makeBrickCanvas() {
    const cols = 3, rows = 2;
    const bw = 40, bh = 26;
    const c = document.createElement("canvas");
    c.width = bw * cols;
    c.height = bh * rows;
    const g = c.getContext("2d");
    g.fillStyle = "#0c0c0e";
    g.fillRect(0, 0, c.width, c.height);
    for (let r = 0; r < rows; r++) {
      const offset = r % 2 === 0 ? 0 : bw / 2;
      for (let ci = -1; ci <= cols; ci++) {
        const x = ci * bw + offset;
        const y = r * bh;
        const shade = 58 + Math.floor(Math.random() * 22) - 11;
        const reddish = Math.random() < 0.1;
        g.fillStyle = reddish
          ? `rgb(${shade + 22},${shade - 8},${shade - 6})`
          : `rgb(${shade},${shade},${shade + 4})`;
        g.fillRect(x + 1.5, y + 1.5, bw - 3, bh - 3);
        // top-left highlight for a beveled/blocky look
        g.fillStyle = `rgba(255,255,255,0.05)`;
        g.fillRect(x + 1.5, y + 1.5, bw - 3, 2);
      }
    }
    return c;
  }

  function makeFloorCanvas() {
    const s = 44;
    const c = document.createElement("canvas");
    c.width = s;
    c.height = s;
    const g = c.getContext("2d");
    const shade = 30;
    g.fillStyle = `rgb(${shade},${shade},${shade + 2})`;
    g.fillRect(0, 0, s, s);
    g.fillStyle = `rgba(255,255,255,0.04)`;
    g.fillRect(2, 2, s - 4, s - 4);
    g.strokeStyle = "rgba(0,0,0,0.75)";
    g.lineWidth = 2.5;
    g.strokeRect(0, 0, s, s);
    return c;
  }

  function makeNoiseCanvas() {
    const n = 96;
    const c = document.createElement("canvas");
    c.width = n;
    c.height = n;
    const g = c.getContext("2d");
    const img = g.createImageData(n, n);
    for (let i = 0; i < n * n; i++) {
      const v = Math.random() < 0.5 ? 255 : 0;
      const a = Math.random() * 22;
      img.data[i * 4] = v;
      img.data[i * 4 + 1] = v;
      img.data[i * 4 + 2] = v;
      img.data[i * 4 + 3] = a;
    }
    g.putImageData(img, 0, 0);
    return c;
  }

  function buildPatterns() {
    brickPattern = ctx.createPattern(makeBrickCanvas(), "repeat");
    floorPattern = ctx.createPattern(makeFloorCanvas(), "repeat");
    noisePattern = ctx.createPattern(makeNoiseCanvas(), "repeat");
  }

  /* ---------------- perspective render ---------------- */

  function sliceDims(i) {
    const baseHW = viewW * 0.66;
    const baseHH = viewH * 0.62;
    const r = Math.pow(0.56, i);
    return { hw: baseHW * r, hh: baseHH * r };
  }

  function depthShade(i, base) {
    const f = Math.max(0.3, 1 - i * 0.14);
    return base.map((c) => Math.round(c * f));
  }
  function rgb(a) { return `rgb(${a[0]},${a[1]},${a[2]})`; }
  function fogAlpha(i) { return Math.min(0.8, i * 0.15); }

  function drawFloorGrid(cx, cy, dEnd) {
    ctx.strokeStyle = "rgba(225,225,235,0.14)";
    ctx.lineWidth = 1;
    const bottomY = viewH + 30;
    const far = sliceDims(Math.max(1, dEnd * 0.55));
    [-1, 1].forEach((side) => {
      ctx.beginPath();
      ctx.moveTo(cx + side * (viewW * 0.74), bottomY);
      ctx.lineTo(cx + side * far.hw, cy + far.hh);
      ctx.stroke();
    });
    for (let i = 0; i <= dEnd; i++) {
      const d = sliceDims(i);
      ctx.strokeStyle = `rgba(225,225,235,${Math.max(0.04, 0.16 - i * 0.018)})`;
      ctx.beginPath();
      ctx.moveTo(cx - d.hw, cy + d.hh);
      ctx.lineTo(cx + d.hw, cy + d.hh);
      ctx.stroke();
    }
  }

  function render() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, viewW, viewH);

    // arrive/turn transform
    ctx.save();
    if (anim && !prefersReduced) {
      const e = 1 - Math.pow(1 - anim.t, 3); // easeOutCubic
      if (anim.kind === "move") {
        const s = 1 + 0.08 * (1 - e);
        ctx.translate(viewW / 2, viewH / 2);
        ctx.scale(s, s);
        ctx.translate(-viewW / 2, -viewH / 2);
      } else {
        const dx = anim.sign * viewW * 0.18 * (1 - e);
        ctx.translate(dx, 0);
      }
    }

    const cx = viewW / 2;
    const cy = viewH * 0.48;

    // ceiling + floor (textured, with depth gradient on top for fog falloff)
    ctx.fillStyle = floorPattern || "#1e1e21";
    ctx.fillRect(-40, cy, viewW + 80, viewH - cy + 40);
    const ceil = ctx.createLinearGradient(0, 0, 0, cy);
    ceil.addColorStop(0, "#020203");
    ceil.addColorStop(1, "#222226");
    ctx.fillStyle = ceil;
    ctx.fillRect(-40, -40, viewW + 80, cy + 40);
    ctx.globalAlpha = 0.5;
    ctx.fillStyle = floorPattern || "#1e1e21";
    ctx.fillRect(-40, -40, viewW + 80, cy + 40);
    ctx.globalAlpha = 1;
    const flrFog = ctx.createLinearGradient(0, cy, 0, viewH);
    flrFog.addColorStop(0, "rgba(2,2,3,0.55)");
    flrFog.addColorStop(1, "rgba(2,2,3,0)");
    ctx.fillStyle = flrFog;
    ctx.fillRect(-40, cy, viewW + 80, viewH - cy + 40);

    // find forward wall distance
    let dEnd = MAXD;
    for (let i = 1; i <= MAXD; i++) {
      const c = cellAt(i, 0);
      if (COMP.world.isWallTile(c.tx, c.ty)) { dEnd = i; break; }
    }

    drawFloorGrid(cx, cy, dEnd);

    // wireframe depth rings — bright grey edge + red accent for clarity
    for (let i = 0; i <= dEnd; i++) {
      const d = sliceDims(i);
      ctx.strokeStyle = `rgba(225,225,235,${Math.max(0.08, 0.32 - i * 0.04)})`;
      ctx.lineWidth = 1;
      ctx.strokeRect(cx - d.hw, cy - d.hh, d.hw * 2, d.hh * 2);
      ctx.strokeStyle = `rgba(209,17,37,${Math.max(0.06, 0.4 - i * 0.06)})`;
      ctx.lineWidth = 0.75;
      ctx.strokeRect(cx - d.hw, cy - d.hh, d.hw * 2, d.hh * 2);
    }

    // walls far -> near, brick-textured with depth fog
    for (let i = dEnd; i >= 0; i--) {
      const near = sliceDims(i);
      const fog = fogAlpha(i);
      if (i === dEnd) {
        // front (dead-end) wall
        const w = near.hw * 2, h = near.hh * 2;
        ctx.fillStyle = brickPattern || rgb(depthShade(i, [70, 70, 78]));
        ctx.fillRect(cx - near.hw, cy - near.hh, w, h);
        ctx.fillStyle = `rgba(6,6,8,${fog})`;
        ctx.fillRect(cx - near.hw, cy - near.hh, w, h);
        ctx.strokeStyle = `rgba(225,225,235,${Math.max(0.18, 0.55 - i * 0.07)})`;
        ctx.lineWidth = 1.5;
        ctx.strokeRect(cx - near.hw, cy - near.hh, w, h);
        ctx.strokeStyle = `rgba(255,59,78,${Math.max(0.25, 0.85 - i * 0.1)})`;
        ctx.lineWidth = 1.5;
        ctx.strokeRect(cx - near.hw + 1.5, cy - near.hh + 1.5, w - 3, h - 3);
        continue;
      }
      // open cell i: check sides
      const far = sliceDims(i + 1);

      const leftCell = cellAt(i, -1);
      if (COMP.world.isWallTile(leftCell.tx, leftCell.ty)) {
        ctx.beginPath();
        ctx.moveTo(cx - near.hw, cy - near.hh);
        ctx.lineTo(cx - far.hw, cy - far.hh);
        ctx.lineTo(cx - far.hw, cy + far.hh);
        ctx.lineTo(cx - near.hw, cy + near.hh);
        ctx.closePath();
        ctx.fillStyle = brickPattern || rgb(depthShade(i, [58, 58, 65]));
        ctx.fill();
        ctx.fillStyle = `rgba(6,6,8,${fog})`;
        ctx.fill();
        ctx.strokeStyle = `rgba(225,225,235,${Math.max(0.1, 0.3 - i * 0.04)})`;
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.strokeStyle = `rgba(209,17,37,${Math.max(0.08, 0.35 - i * 0.05)})`;
        ctx.lineWidth = 0.75;
        ctx.stroke();
      }
      const rightCell = cellAt(i, 1);
      if (COMP.world.isWallTile(rightCell.tx, rightCell.ty)) {
        ctx.beginPath();
        ctx.moveTo(cx + near.hw, cy - near.hh);
        ctx.lineTo(cx + far.hw, cy - far.hh);
        ctx.lineTo(cx + far.hw, cy + far.hh);
        ctx.lineTo(cx + near.hw, cy + near.hh);
        ctx.closePath();
        ctx.fillStyle = brickPattern || rgb(depthShade(i, [48, 48, 55]));
        ctx.fill();
        ctx.fillStyle = `rgba(6,6,8,${fog})`;
        ctx.fill();
        ctx.strokeStyle = `rgba(225,225,235,${Math.max(0.1, 0.3 - i * 0.04)})`;
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.strokeStyle = `rgba(209,17,37,${Math.max(0.08, 0.35 - i * 0.05)})`;
        ctx.lineWidth = 0.75;
        ctx.stroke();
      }
    }

    // gate sigil
    drawGate(cx, cy);

    ctx.restore();

    // film-grain texture overlay for atmosphere
    if (noisePattern) {
      ctx.globalAlpha = 0.5;
      ctx.fillStyle = noisePattern;
      ctx.fillRect(0, 0, viewW, viewH);
      ctx.globalAlpha = 1;
    }

    drawVignette();
  }

  function drawGate(cx, cy) {
    if (!activeGate) return;
    const onTile = COMP.world.gateAt(player.tx, player.ty);
    let gx = cx, gy, gr;
    if (onTile && onTile.id === activeGate) {
      gy = viewH * 0.7;
      gr = viewH * 0.16;
    } else {
      const d = sliceDims(1);
      gy = cy;
      gr = d.hh * 0.42;
    }
    const t = performance.now();
    const pulse = prefersReduced ? 1 : 0.85 + Math.sin(t / 300) * 0.15;

    const glow = ctx.createRadialGradient(gx, gy, 2, gx, gy, gr * 2.4 * pulse);
    glow.addColorStop(0, "rgba(255,59,78,0.55)");
    glow.addColorStop(1, "rgba(255,59,78,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(gx - gr * 2.6, gy - gr * 2.6, gr * 5.2, gr * 5.2);

    ctx.save();
    ctx.translate(gx, gy);
    ctx.rotate(prefersReduced ? 0 : t / 3000);
    ctx.strokeStyle = "#ff3b4e";
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let k = 0; k < 5; k++) {
      const a1 = (Math.PI * 2 * k) / 5 - Math.PI / 2;
      const a2 = (Math.PI * 2 * ((k + 2) % 5)) / 5 - Math.PI / 2;
      ctx.moveTo(Math.cos(a1) * gr, Math.sin(a1) * gr);
      ctx.lineTo(Math.cos(a2) * gr, Math.sin(a2) * gr);
    }
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, gr * 1.15, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  function drawVignette() {
    const g = ctx.createRadialGradient(
      viewW / 2, viewH / 2, viewH * 0.2,
      viewW / 2, viewH / 2, viewH * 0.72
    );
    g.addColorStop(0, "rgba(0,0,0,0)");
    g.addColorStop(1, "rgba(0,0,0,0.72)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, viewW, viewH);
  }

  /* ---------------- loop ---------------- */
  let last = 0;
  function loop(t) {
    raf = requestAnimationFrame(loop);
    if (!last) last = t;
    const dt = t - last;
    last = t;
    if (anim) {
      anim.t += ANIM_MS > 0 ? dt / ANIM_MS : 1;
      if (anim.t >= 1) anim = null;
    }
    if (canvas) render();
  }

  /* ---------------- public api ---------------- */
  const api = {
    init(canvasEl) {
      canvas = canvasEl;
      ctx = canvas.getContext("2d");
      buildPatterns();
      resize();
      window.addEventListener("resize", resize);

      player.tx = COMP.world.spawnTile.tx;
      player.ty = COMP.world.spawnTile.ty;
      player.facing = 2; // face south (into hub)

      window.addEventListener("keydown", onKeyDown);
      updateContext();
      if (!raf) raf = requestAnimationFrame(loop);
    },
    setPaused(v) { paused = !!v; },
    isPaused() { return paused; },
    command(cmd) {
      if (cmd === "forward") tryMove(1);
      else if (cmd === "back") tryMove(-1);
      else if (cmd === "left") turn(-1);
      else if (cmd === "right") turn(1);
      else if (cmd === "interact") attemptInteract();
    },
    setInteractHandler(fn) { interactHandler = fn; },
    setRoomChangeHandler(fn) { roomChangeHandler = fn; },
    setStepHandler(fn) { stepHandler = fn; },
    teleportTo(roomId) {
      anim = null;
      if (roomId === "hub") {
        player.tx = COMP.world.spawnTile.tx;
        player.ty = COMP.world.spawnTile.ty;
      } else {
        const g = COMP.world.gates.find((x) => x.id === roomId);
        if (g) { player.tx = g.tx; player.ty = g.ty; }
      }
      updateContext();
    },
    getPlayerPos() {
      const T = COMP.world.TILE;
      return { x: (player.tx + 0.5) * T, y: (player.ty + 0.5) * T };
    },
    getFacing() { return player.facing; },
    getNearAltar() { return activeGate; },
  };

  COMP.engine = api;
})();
