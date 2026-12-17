/* ============================================================
   COMP DUNGEON — UI overlays: title, section panels, ESC menu,
   read mode, HUD, minimap, dpad.
   window.COMP.ui: { init() }
   ============================================================ */
(function () {
  const COMP = (window.COMP = window.COMP || {});
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let els = {};
  let menuOpen = false;
  let menuIndex = 0;
  let panelOpen = false;
  let readModeOpen = false;

  /* ---------------- content templates ---------------- */

  function tplAbout() {
    const p = COMP.data.profile;
    return `
      <div class="panel__stats">
        <div><span>RACE</span><strong>${p.race}</strong></div>
        <div><span>LV</span><strong>${p.level}</strong></div>
        <div><span>ALIGNMENT</span><strong>${p.alignment}</strong></div>
        <div><span>ORIGIN</span><strong>${p.origin}</strong></div>
      </div>
      <div class="panel__bio">
        ${p.bio.map((t) => `<p>${t}</p>`).join("")}
      </div>
      <div class="panel__dims">
        ${p.dimensions
          .map(
            (d) => `
          <div class="dim-card">
            <span class="dim-card__icon">${d.icon}</span>
            <h4>${d.title}</h4>
            <p>${d.desc}</p>
          </div>`
          )
          .join("")}
      </div>`;
  }

  function tplSkills() {
    return `
      <div class="panel__skills">
        ${COMP.data.skills
          .map(
            (g) => `
          <div class="affinity">
            <h4>${g.label} <span class="affinity__kana" aria-hidden="true">${g.kana}</span></h4>
            <ul class="tags">${g.items.map((i) => `<li>${i}</li>`).join("")}</ul>
          </div>`
          )
          .join("")}
      </div>`;
  }

  function tplExperience() {
    return `
      <div class="panel__quest">
        ${COMP.data.experience
          .map(
            (e) => `
          <div class="quest">
            <span class="quest__date">${e.date}</span>
            <h4>${e.role}</h4>
            <p class="quest__org">${e.org}</p>
            <ul>${e.points.map((pt) => `<li>${pt}</li>`).join("")}</ul>
          </div>`
          )
          .join("")}
      </div>`;
  }

  function tplProjects() {
    const f = COMP.data.featured;
    const years = [...new Set(COMP.data.projects.map((p) => p.year))].sort((a, b) => b - a);
    const groups = years
      .map((year) => {
        const items = COMP.data.projects.filter((p) => p.year === year);
        const cards = items
          .map(
            (p) => `
          <article class="demon-card">
            <div class="demon-card__top">
              <span>▤</span>
              <span class="demon-card__links">
                <a href="${p.repo}" target="_blank" rel="noopener">⌥ Code</a>
                ${p.demo ? `<a href="${p.demo}" target="_blank" rel="noopener">⇗ Demo</a>` : ""}
              </span>
            </div>
            <h5>${p.name}</h5>
            <p>${p.desc}</p>
            <div class="tags">${p.tags.map((t) => `<span>${t}</span>`).join("")}</div>
          </article>`
          )
          .join("");
        return `<div class="demon-year"><h4>${year}</h4><div class="demon-grid">${cards}</div></div>`;
      })
      .join("");

    return `
      <article class="boss-card">
        <div class="boss-card__badges">
          <span class="badge badge--star">★ BOSS</span>
          <span class="badge">${f.version}</span>
          <span class="badge badge--muted">🔒 Private Repository</span>
        </div>
        <h4>${f.name} <span>— ${f.subtitle}</span></h4>
        <p>${f.desc}</p>
        <ul class="boss-card__features">${f.features.map((x) => `<li>${x}</li>`).join("")}</ul>
        <div class="boss-card__stack tags">${f.stack.map((s) => `<span>${s}</span>`).join("")}</div>
        <div class="boss-card__swatches">
          ${f.swatches.map((c) => `<span class="swatch" style="--swatch:${c}"></span>`).join("")}
        </div>
      </article>
      ${groups}`;
  }

  function tplAwards() {
    const a = COMP.data.awards;
    return `
      <div class="panel__trophies">
        <div class="trophy-col"><h4>🏆 Achievements</h4><ul>${a.achievements.map((x) => `<li>${x}</li>`).join("")}</ul></div>
        <div class="trophy-col"><h4>📜 Certifications</h4><ul>${a.certifications.map((x) => `<li>${x}</li>`).join("")}</ul></div>
        <div class="trophy-col"><h4>🎓 Education</h4><ul>${a.education.map((x) => `<li>${x}</li>`).join("")}</ul></div>
      </div>`;
  }

  function tplContact() {
    const c = COMP.data.contact;
    return `
      <p class="panel__contract-intro">${c.intro}</p>
      <div class="contract-grid">
        ${c.methods
          .map((m) =>
            m.href
              ? `<a class="contract-item" href="${m.href}" target="_blank" rel="noopener"><span>${m.glyph}</span><strong>${m.key}</strong><em>${m.value}</em></a>`
              : `<div class="contract-item contract-item--static"><span>${m.glyph}</span><strong>${m.key}</strong><em>${m.value}</em></div>`
          )
          .join("")}
      </div>
      <a class="btn-rpg btn-rpg--accent" href="${c.cv}" download>⬇ DOWNLOAD CV</a>`;
  }

  const templates = {
    about: { title: "ANALYSIS", sub: "Subject Profile", render: tplAbout },
    skills: { title: "AFFINITIES", sub: "Skill Matrix", render: tplSkills },
    experience: { title: "HISTORY", sub: "Quest Log", render: tplExperience },
    projects: { title: "COMPENDIUM", sub: "Demon Registry", render: tplProjects },
    awards: { title: "TROPHIES", sub: "Honors & Records", render: tplAwards },
    contact: { title: "CONTRACT", sub: "Negotiation", render: tplContact },
  };

  /* ---------------- panel ---------------- */

  function openPanel(id) {
    const tpl = templates[id];
    if (!tpl) return;
    panelOpen = true;
    COMP.engine.setPaused(true);
    els.panelEyebrow.textContent = COMP.rooms.find((r) => r.id === id)?.code || "";
    els.panelTitle.textContent = tpl.title;
    els.panelSub.textContent = tpl.sub;
    els.panelBody.innerHTML = tpl.render();
    els.panelOverlay.classList.add("open");
    els.panelOverlay.setAttribute("aria-hidden", "false");
    if (COMP.audio) COMP.audio.open();
    els.panelClose.focus();
  }

  function closePanel() {
    panelOpen = false;
    els.panelOverlay.classList.remove("open");
    els.panelOverlay.setAttribute("aria-hidden", "true");
    if (!menuOpen && !readModeOpen) COMP.engine.setPaused(false);
    if (COMP.audio) COMP.audio.back();
  }

  /* ---------------- ESC / command menu ---------------- */

  function buildMenu() {
    els.menuList.innerHTML = COMP.rooms
      .map(
        (r, i) => `<li class="menu-item" data-id="${r.id}" data-i="${i}">
          <span class="menu-item__cursor">▶</span>
          <span class="menu-item__code">${r.code}</span>
          <span class="menu-item__label">${r.label}</span>
        </li>`
      )
      .join("");
    els.menuItems = [...els.menuList.querySelectorAll(".menu-item")];
    els.menuItems.forEach((li) => {
      li.addEventListener("mouseenter", () => setMenuIndex(+li.dataset.i, false));
      li.addEventListener("click", () => chooseMenuIndex(+li.dataset.i));
    });
  }

  function setMenuIndex(i, sfx) {
    menuIndex = (i + els.menuItems.length) % els.menuItems.length;
    els.menuItems.forEach((li, idx) => li.classList.toggle("active", idx === menuIndex));
    if (sfx && COMP.audio) COMP.audio.move();
  }

  function chooseMenuIndex(i) {
    const room = COMP.rooms[i];
    if (!room) return;
    if (COMP.audio) COMP.audio.select();
    closeMenu();
    COMP.engine.teleportTo(room.id);
    if (room.id !== "hub") {
      setTimeout(() => openPanel(room.id), prefersReduced ? 0 : 120);
    }
  }

  function openMenu() {
    if (panelOpen) closePanel();
    menuOpen = true;
    COMP.engine.setPaused(true);
    els.menuOverlay.classList.add("open");
    els.menuOverlay.setAttribute("aria-hidden", "false");
    setMenuIndex(0, false);
    if (COMP.audio) COMP.audio.open();
  }

  function closeMenu() {
    menuOpen = false;
    els.menuOverlay.classList.remove("open");
    els.menuOverlay.setAttribute("aria-hidden", "true");
    if (!panelOpen && !readModeOpen) COMP.engine.setPaused(false);
  }

  /* ---------------- read mode ---------------- */

  function buildReadMode() {
    const order = ["about", "skills", "experience", "projects", "awards", "contact"];
    els.readModeContent.innerHTML = order
      .map((id, i) => {
        const tpl = templates[id];
        return `
        <section class="read-section reveal">
          <h2><span>${String(i + 1).padStart(2, "0")}.</span> ${tpl.title} <small>${tpl.sub}</small></h2>
          ${tpl.render()}
        </section>`;
      })
      .join("");
  }

  function openReadMode() {
    if (panelOpen) closePanel();
    if (menuOpen) closeMenu();
    readModeOpen = true;
    COMP.engine.setPaused(true);
    els.readModeOverlay.classList.add("open");
    els.readModeOverlay.setAttribute("aria-hidden", "false");
    els.btnReadMode.setAttribute("aria-pressed", "true");
    els.btnReadMode.textContent = "✕ EXIT READ MODE";
  }

  function closeReadMode() {
    readModeOpen = false;
    els.readModeOverlay.classList.remove("open");
    els.readModeOverlay.setAttribute("aria-hidden", "true");
    els.btnReadMode.setAttribute("aria-pressed", "false");
    els.btnReadMode.textContent = "📖 READ MODE";
    COMP.engine.setPaused(false);
  }

  function toggleReadMode() {
    if (readModeOpen) closeReadMode();
    else openReadMode();
  }

  /* ---------------- title screen ---------------- */

  function startGame() {
    COMP.audio.unlock();
    COMP.audio.start();
    els.titleScreen.classList.add("fade-out");
    setTimeout(() => {
      els.titleScreen.style.display = "none";
    }, prefersReduced ? 0 : 650);
    COMP.engine.setPaused(false);

    if (window.innerWidth < 480) {
      openReadMode();
    }
  }

  /* ---------------- HUD: room label + minimap ---------------- */

  function onRoomChange(roomId) {
    const r = COMP.rooms.find((x) => x.id === roomId) || COMP.rooms[0];
    els.hudRoom.textContent = `${r.code} // ${r.name.toUpperCase()}`;
  }

  function setPrompt(altarId) {
    if (altarId) {
      const r = COMP.rooms.find((x) => x.id === altarId);
      els.prompt.querySelector(".prompt__label").textContent = r ? r.label : "";
      els.prompt.classList.add("show");
    } else {
      els.prompt.classList.remove("show");
    }
  }

  function drawMinimap() {
    if (!els.minimapCtx) return;
    const w = COMP.world;
    const ctx2 = els.minimapCtx;
    const W = els.minimapCanvas.width;
    const H = els.minimapCanvas.height;
    ctx2.clearRect(0, 0, W, H);
    ctx2.fillStyle = "rgba(7,6,10,0.85)";
    ctx2.fillRect(0, 0, W, H);
    const sx = W / w.pxWidth;
    const sy = H / w.pxHeight;

    ctx2.fillStyle = "rgba(209,17,37,0.35)";
    w.altars.forEach((a) => {
      ctx2.beginPath();
      ctx2.arc(a.x * sx, a.y * sy, 3, 0, Math.PI * 2);
      ctx2.fill();
    });

    const pos = COMP.engine.getPlayerPos();
    const facing = COMP.engine.getFacing ? COMP.engine.getFacing() : 0;
    const ang = [-Math.PI / 2, 0, Math.PI / 2, Math.PI][facing];
    ctx2.save();
    ctx2.translate(pos.x * sx, pos.y * sy);
    ctx2.rotate(ang);
    ctx2.fillStyle = "#ff3b4e";
    ctx2.beginPath();
    ctx2.moveTo(5, 0);
    ctx2.lineTo(-3, -3.4);
    ctx2.lineTo(-3, 3.4);
    ctx2.closePath();
    ctx2.fill();
    ctx2.restore();

    requestAnimationFrame(drawMinimap);
  }

  /* ---------------- dpad (mobile) ---------------- */

  function wireDpad() {
    // FP semantics: up=forward, down=back, left/right=turn
    const map = { up: "forward", down: "back", left: "left", right: "right" };
    els.dpad.querySelectorAll("[data-dir]").forEach((btn) => {
      btn.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        COMP.engine.command(map[btn.dataset.dir]);
      });
    });
    els.dpadAction.addEventListener("click", () => COMP.engine.command("interact"));
  }

  /* ---------------- mute ---------------- */

  function syncMuteBtn() {
    els.btnMute.textContent = COMP.audio.isMuted() ? "🔇 SFX OFF" : "🔊 SFX ON";
    els.btnMute.setAttribute("aria-pressed", String(COMP.audio.isMuted()));
  }

  /* ---------------- global key handling ---------------- */

  function onGlobalKey(e) {
    if (COMP.encounter && COMP.encounter.isActive()) return; // encounter owns keys
    if (e.key === "Escape") {
      if (readModeOpen) closeReadMode();
      else if (panelOpen) closePanel();
      else if (menuOpen) closeMenu();
      else openMenu();
      return;
    }
    if (!menuOpen) return;
    if (e.key === "ArrowDown") { setMenuIndex(menuIndex + 1, true); e.preventDefault(); }
    if (e.key === "ArrowUp") { setMenuIndex(menuIndex - 1, true); e.preventDefault(); }
    if (e.key === "Enter" || e.key === " ") { chooseMenuIndex(menuIndex); e.preventDefault(); }
  }

  /* ---------------- init ---------------- */

  function cacheEls() {
    els = {
      titleScreen: document.getElementById("titleScreen"),
      titleStart: document.getElementById("titleStart"),
      titleSkip: document.getElementById("titleSkip"),
      hudRoom: document.getElementById("hudRoom"),
      minimapCanvas: document.getElementById("minimapCanvas"),
      prompt: document.getElementById("prompt"),
      panelOverlay: document.getElementById("panelOverlay"),
      panelEyebrow: document.getElementById("panelEyebrow"),
      panelTitle: document.getElementById("panelTitle"),
      panelSub: document.getElementById("panelSub"),
      panelBody: document.getElementById("panelBody"),
      panelClose: document.getElementById("panelClose"),
      menuOverlay: document.getElementById("menuOverlay"),
      menuList: document.getElementById("menuList"),
      menuClose: document.getElementById("menuClose"),
      readModeOverlay: document.getElementById("readModeOverlay"),
      readModeContent: document.getElementById("readModeContent"),
      btnReadMode: document.getElementById("btnReadMode"),
      btnMute: document.getElementById("btnMute"),
      btnMenu: document.getElementById("btnMenu"),
      dpad: document.getElementById("dpad"),
      dpadAction: document.getElementById("dpadAction"),
    };
    els.minimapCtx = els.minimapCanvas ? els.minimapCanvas.getContext("2d") : null;
  }

  const api = {
    init() {
      cacheEls();
      buildMenu();
      buildReadMode();

      COMP.engine.setRoomChangeHandler(onRoomChange);
      COMP.engine.setInteractHandler((id) => openPanel(id));

      els.titleStart.addEventListener("click", startGame);
      els.titleSkip.addEventListener("click", () => {
        startGame();
      });
      window.addEventListener("keydown", (e) => {
        if (els.titleScreen.style.display !== "none" && (e.key === "Enter" || e.key === " ")) {
          startGame();
        }
      });

      els.panelClose.addEventListener("click", closePanel);
      els.panelOverlay.addEventListener("click", (e) => {
        if (e.target === els.panelOverlay) closePanel();
      });

      els.menuClose.addEventListener("click", closeMenu);
      els.menuOverlay.addEventListener("click", (e) => {
        if (e.target === els.menuOverlay) closeMenu();
      });

      els.btnMenu.addEventListener("click", () => (menuOpen ? closeMenu() : openMenu()));
      els.btnReadMode.addEventListener("click", toggleReadMode);
      els.btnMute.addEventListener("click", () => {
        COMP.audio.toggleMute();
        syncMuteBtn();
      });
      syncMuteBtn();

      wireDpad();
      window.addEventListener("keydown", onGlobalKey);

      requestAnimationFrame(drawMinimap);

      if (prefersReduced) {
        els.titleScreen.classList.add("reduced");
      }
    },
    setPrompt,
    openSection: openPanel,
  };

  COMP.ui = api;
})();
