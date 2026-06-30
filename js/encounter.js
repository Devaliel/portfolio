/* ============================================================
   COMP DUNGEON — random encounter / demon negotiation
   window.COMP.encounter: { init(), maybeStep(), isEnabled, toggle() }
   ============================================================ */
(function () {
  const COMP = (window.COMP = window.COMP || {});
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let els = {};
  let enabled = localStorage.getItem("comp.encounters") !== "0";
  let stepsLeft = roll();
  let active = false;
  let menuIndex = 0;
  let currentDemon = null;

  function roll() {
    return 4 + Math.floor(Math.random() * 5); // 4..8 steps
  }

  function pickDemon() {
    const pool = COMP.data.demons;
    return pool[Math.floor(Math.random() * pool.length)];
  }

  /* ---------------- options ---------------- */
  const OPTIONS = ["TALK", "ANALYZE", "LEAVE"];

  function renderMenu() {
    els.menu.innerHTML = OPTIONS.map(
      (o, i) =>
        `<li class="enc-opt ${i === menuIndex ? "active" : ""}" data-i="${i}">
           <span class="enc-opt__cursor">▶</span>${o}
         </li>`
    ).join("");
    els.menu.querySelectorAll(".enc-opt").forEach((li) => {
      li.addEventListener("mouseenter", () => setIndex(+li.dataset.i, false));
      li.addEventListener("click", () => choose(+li.dataset.i));
    });
  }

  function setIndex(i, sfx) {
    menuIndex = (i + OPTIONS.length) % OPTIONS.length;
    [...els.menu.children].forEach((li, idx) => li.classList.toggle("active", idx === menuIndex));
    if (sfx && COMP.audio) COMP.audio.move();
  }

  function say(text) {
    els.dialog.textContent = text;
    els.dialog.classList.remove("flash");
    void els.dialog.offsetWidth;
    els.dialog.classList.add("flash");
  }

  function choose(i) {
    if (COMP.audio) COMP.audio.select();
    const opt = OPTIONS[i];
    if (opt === "TALK") {
      if (COMP.audio) COMP.audio.talk();
      say(currentDemon.talk);
    } else if (opt === "ANALYZE") {
      // open the related section panel
      close(true);
      if (currentDemon.section && COMP.ui) {
        setTimeout(() => COMP.ui.openSection(currentDemon.section), prefersReduced ? 0 : 120);
      }
    } else {
      say("The demon vanishes into the dark…");
      setTimeout(() => close(), prefersReduced ? 0 : 550);
    }
  }

  /* ---------------- open / close ---------------- */
  function start() {
    currentDemon = pickDemon();
    active = true;
    COMP.engine.setPaused(true);
    menuIndex = 0;

    els.name.textContent = `${currentDemon.name}`;
    els.epithet.textContent = currentDemon.epithet;
    els.race.textContent = currentDemon.race;
    els.glyph.textContent = currentDemon.glyph;
    els.dialog.textContent = `${currentDemon.name} ${currentDemon.epithet} appears!`;
    renderMenu();

    els.overlay.classList.add("open");
    els.overlay.setAttribute("aria-hidden", "false");
    if (COMP.audio) COMP.audio.encounter();
  }

  function close(silent) {
    active = false;
    els.overlay.classList.remove("open");
    els.overlay.setAttribute("aria-hidden", "true");
    stepsLeft = roll();
    if (!silent && COMP.audio) COMP.audio.back();
    // resume only if nothing else holds the pause
    if (!document.querySelector(".panel-overlay.open, .menu-overlay.open, .read-overlay.open")) {
      COMP.engine.setPaused(false);
    }
  }

  /* ---------------- step hook ---------------- */
  function maybeStep() {
    if (!enabled || active) return;
    stepsLeft--;
    if (stepsLeft <= 0) start();
  }

  /* ---------------- keyboard ---------------- */
  function onKey(e) {
    if (!active) return;
    if (e.key === "ArrowDown") { setIndex(menuIndex + 1, true); e.preventDefault(); }
    else if (e.key === "ArrowUp") { setIndex(menuIndex - 1, true); e.preventDefault(); }
    else if (e.key === "Enter" || e.key === " ") { choose(menuIndex); e.preventDefault(); }
    else if (e.key === "Escape") { close(); e.preventDefault(); }
  }

  /* ---------------- toggle ---------------- */
  function syncToggleBtn() {
    if (!els.toggleBtn) return;
    els.toggleBtn.textContent = enabled ? "⚔ ENCOUNTERS: ON" : "⚔ ENCOUNTERS: OFF";
    els.toggleBtn.setAttribute("aria-pressed", String(enabled));
  }
  function toggle() {
    enabled = !enabled;
    localStorage.setItem("comp.encounters", enabled ? "1" : "0");
    stepsLeft = roll();
    syncToggleBtn();
  }

  COMP.encounter = {
    init() {
      els = {
        overlay: document.getElementById("encOverlay"),
        name: document.getElementById("encName"),
        epithet: document.getElementById("encEpithet"),
        race: document.getElementById("encRace"),
        glyph: document.getElementById("encGlyph"),
        dialog: document.getElementById("encDialog"),
        menu: document.getElementById("encMenu"),
        toggleBtn: document.getElementById("btnEncounters"),
      };
      COMP.engine.setStepHandler(maybeStep);
      window.addEventListener("keydown", onKey);
      if (els.toggleBtn) els.toggleBtn.addEventListener("click", toggle);
      syncToggleBtn();
    },
    maybeStep,
    toggle,
    isActive() { return active; },
  };
})();
