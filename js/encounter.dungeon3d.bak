/* ============================================================
   COMP DUNGEON — random encounter: SMT-lite turn-based battle
   Summoner (HP/MP) vs demon (HP). ATTACK / SKILL / TALK / RUN.
   Win → recruit + reveal section. Lose → soft retreat to hub.
   window.COMP.encounter: { init(), maybeStep(), toggle(), isActive() }
   ============================================================ */
(function () {
  const COMP = (window.COMP = window.COMP || {});
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const DELAY = prefersReduced ? 0 : 620;

  let els = {};
  let enabled = localStorage.getItem("comp.encounters") !== "0";
  let stepsLeft = roll();
  let active = false;
  let busy = false;         // true while a turn is resolving (input locked)
  let view = "main";        // 'main' | 'skill'
  let index = 0;
  let player = null;
  let demon = null;

  function roll() { return 4 + Math.floor(Math.random() * 5); } // 4..8 steps
  function rnd(n) { return Math.floor(Math.random() * n); }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  function pickDemon() {
    const pool = COMP.data.demons;
    return clone(pool[rnd(pool.length)]);
  }

  /* ---------------- menus ---------------- */
  function mainOptions() { return ["ATTACK", "SKILL", "TALK", "RUN"]; }
  function skillOptions() {
    return player.skills.map((s) => ({
      label: s.name, cost: s.cost, skill: s,
      disabled: player.mp < s.cost,
    })).concat([{ label: "← BACK", cost: 0, back: true }]);
  }

  function currentList() {
    return view === "main"
      ? mainOptions().map((o) => ({ label: o }))
      : skillOptions();
  }

  function renderMenu() {
    const list = currentList();
    els.menu.innerHTML = list
      .map((o, i) => {
        const cost = o.cost ? `<span class="enc-opt__cost">-${o.cost} MP</span>` : "";
        return `<li class="enc-opt ${i === index ? "active" : ""} ${o.disabled ? "disabled" : ""}" data-i="${i}">
          <span class="enc-opt__cursor">▶</span>${o.label}${cost}
        </li>`;
      })
      .join("");
    els.menu.querySelectorAll(".enc-opt").forEach((li) => {
      li.addEventListener("mouseenter", () => setIndex(+li.dataset.i, false));
      li.addEventListener("click", () => choose(+li.dataset.i));
    });
  }

  function setIndex(i, sfx) {
    const n = currentList().length;
    index = (i + n) % n;
    [...els.menu.children].forEach((li, idx) => li.classList.toggle("active", idx === index));
    if (sfx && COMP.audio) COMP.audio.move();
  }

  /* ---------------- dialog + bars ---------------- */
  function say(text) {
    els.dialog.textContent = text;
    els.dialog.classList.remove("flash");
    void els.dialog.offsetWidth;
    els.dialog.classList.add("flash");
  }
  function shake() {
    if (prefersReduced) return;
    els.box.classList.remove("shake");
    void els.box.offsetWidth;
    els.box.classList.add("shake");
  }
  function updateBars() {
    els.demonHp.style.width = `${Math.max(0, (demon.hp / demon.maxHp) * 100)}%`;
    els.playerHp.style.width = `${Math.max(0, (player.hp / player.maxHp) * 100)}%`;
    els.playerMp.style.width = `${Math.max(0, (player.mp / player.maxMp) * 100)}%`;
    els.playerHpNum.textContent = `${Math.max(0, player.hp)}/${player.maxHp}`;
    els.playerMpNum.textContent = `${Math.max(0, player.mp)}/${player.maxMp}`;
  }

  /* ---------------- turn resolution ---------------- */
  function playerTurnEnabled() { busy = false; view = "main"; index = 0; renderMenu(); }

  function damageDemon(dmg, line) {
    demon.hp -= dmg;
    if (COMP.audio) COMP.audio.hit();
    shake();
    say(line);
    updateBars();
    if (demon.hp <= 0) { setTimeout(win, DELAY); return; }
    setTimeout(demonTurn, DELAY);
  }

  function demonTurn() {
    const dmg = demon.atk + rnd(3);
    player.hp -= dmg;
    if (COMP.audio) { COMP.audio.enemyHit(); COMP.audio.hurt(); }
    shake();
    say(`${demon.name} strikes back — ${dmg} damage!`);
    updateBars();
    if (player.hp <= 0) { setTimeout(lose, DELAY); return; }
    setTimeout(playerTurnEnabled, DELAY);
  }

  function choose(i) {
    if (busy) return;
    const opt = currentList()[i];
    if (!opt) return;

    if (view === "skill") {
      if (opt.back) { if (COMP.audio) COMP.audio.back(); view = "main"; index = 0; renderMenu(); return; }
      if (opt.disabled) { if (COMP.audio) COMP.audio.back(); say("Not enough MP…"); return; }
      const s = opt.skill;
      if (COMP.audio) COMP.audio.select();
      player.mp -= s.cost;
      busy = true;
      if (s.kind === "heal") {
        player.hp = Math.min(player.maxHp, player.hp + s.power);
        if (COMP.audio) COMP.audio.heal();
        say(s.line);
        updateBars();
        setTimeout(demonTurn, DELAY);
      } else {
        damageDemon(s.power + rnd(4), s.line);
      }
      return;
    }

    // main menu
    if (COMP.audio) COMP.audio.select();
    if (opt.label === "ATTACK") {
      busy = true;
      damageDemon(player.atk + rnd(5), "You strike the demon!");
    } else if (opt.label === "SKILL") {
      view = "skill"; index = 0; renderMenu();
    } else if (opt.label === "TALK") {
      busy = true;
      say(demon.talk);
      setTimeout(() => {
        say(`${demon.name} is intrigued… negotiation successful. It joins your compendium!`);
        setTimeout(win, DELAY);
      }, DELAY);
    } else if (opt.label === "RUN") {
      flee();
    }
  }

  /* ---------------- outcomes ---------------- */
  function win() {
    say(`★ ${demon.name} ${demon.epithet} has been recruited!`);
    if (COMP.audio) COMP.audio.victory();
    const section = demon.section;
    setTimeout(() => {
      close(true);
      if (section && COMP.ui) COMP.ui.openSection(section);
    }, prefersReduced ? 0 : 900);
  }

  function lose() {
    say("You collapse… and retreat to the entrance to recover.");
    setTimeout(() => {
      close(true);
      if (COMP.engine) COMP.engine.teleportTo("hub");
    }, prefersReduced ? 0 : 900);
  }

  function flee() {
    if (COMP.audio) COMP.audio.flee();
    say("You slip away into the dark…");
    setTimeout(() => close(), prefersReduced ? 0 : 500);
  }

  /* ---------------- open / close ---------------- */
  function start() {
    player = clone(COMP.data.player);
    demon = pickDemon();
    demon.maxHp = demon.hp;
    active = true;
    busy = false;
    view = "main";
    index = 0;
    COMP.engine.setPaused(true);
    if (COMP.audio) COMP.audio.setBattle(true);

    els.name.textContent = demon.name;
    els.epithet.textContent = demon.epithet;
    els.race.textContent = demon.race;
    els.glyph.textContent = demon.glyph;
    say(`${demon.name} ${demon.epithet} appears!`);
    updateBars();
    renderMenu();

    els.overlay.classList.add("open");
    els.overlay.setAttribute("aria-hidden", "false");
    if (COMP.audio) COMP.audio.encounter();
  }

  function close(silent) {
    active = false;
    busy = false;
    els.overlay.classList.remove("open");
    els.overlay.setAttribute("aria-hidden", "true");
    stepsLeft = roll();
    if (COMP.audio) COMP.audio.setBattle(false);
    if (!silent && COMP.audio) COMP.audio.back();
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
    if (e.key === "ArrowDown") { setIndex(index + 1, true); e.preventDefault(); }
    else if (e.key === "ArrowUp") { setIndex(index - 1, true); e.preventDefault(); }
    else if (e.key === "Enter" || e.key === " ") { choose(index); e.preventDefault(); }
    else if (e.key === "Escape") {
      if (busy) return;
      if (view === "skill") { view = "main"; index = 0; renderMenu(); }
      else flee();
      e.preventDefault();
    }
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
        box: document.querySelector("#encOverlay .enc-box"),
        name: document.getElementById("encName"),
        epithet: document.getElementById("encEpithet"),
        race: document.getElementById("encRace"),
        glyph: document.getElementById("encGlyph"),
        dialog: document.getElementById("encDialog"),
        menu: document.getElementById("encMenu"),
        demonHp: document.getElementById("encDemonHp"),
        playerHp: document.getElementById("encPlayerHp"),
        playerMp: document.getElementById("encPlayerMp"),
        playerHpNum: document.getElementById("encPlayerHpNum"),
        playerMpNum: document.getElementById("encPlayerMpNum"),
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
