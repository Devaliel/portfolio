/* ============================================================
   COMP DUNGEON — SFX engine (Web Audio, synthesized, no assets)
   window.COMP.audio: { unlock, move, select, back, footstep, door, open,
                        setMuted, isMuted, toggleMute }
   ============================================================ */
(function () {
  const COMP = (window.COMP = window.COMP || {});

  let ctx = null;
  let master = null;
  let bgmGain = null;
  let muted = localStorage.getItem("comp.muted") === "1";

  // BGM scheduler state
  let bgmTimer = null;
  let bgmMode = "ambient"; // 'ambient' | 'battle'
  let nextNoteTime = 0;
  let step16 = 0;

  function ensure() {
    if (ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.18;
    master.connect(ctx.destination);
    bgmGain = ctx.createGain();
    bgmGain.gain.value = 0.55; // BGM sits under SFX
    bgmGain.connect(master);
  }

  // Single blip: type=square/triangle/sine, freq sweep, short envelope
  function blip({ freq = 440, freq2 = null, dur = 0.08, type = "square", vol = 1 }) {
    if (muted || !ctx) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (freq2) osc.frequency.exponentialRampToValueAtTime(Math.max(1, freq2), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g);
    g.connect(master);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  /* ---------------- BGM (procedural, scheduled) ---------------- */

  // A single BGM voice played into bgmGain (so it can't be muted by SFX vol)
  function voice({ freq, dur, type = "triangle", vol = 0.5, at }) {
    if (!ctx || !bgmGain) return;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, at);
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(vol, at + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    osc.connect(g);
    g.connect(bgmGain);
    osc.start(at);
    osc.stop(at + dur + 0.02);
  }

  // note tables (Hz). Ambient = slow minor drone; Battle = driving minor arp.
  const AMBIENT_BASS = [55, 55, 82.41, 55, 65.41, 55, 73.42, 65.41]; // A1-ish minor wander
  const AMBIENT_PAD = [220, 0, 261.63, 0, 293.66, 0, 246.94, 0];
  const BATTLE_ARP = [110, 164.81, 220, 261.63, 220, 164.81, 130.81, 196]; // Am drive
  const BATTLE_BASS = [55, 55, 55, 55, 43.65, 43.65, 49, 49];

  function scheduleStep() {
    if (!ctx) return;
    const spb = bgmMode === "battle" ? 0.16 : 0.42; // seconds per 16th step
    while (nextNoteTime < ctx.currentTime + 0.15) {
      const s = step16 % 8;
      if (bgmMode === "ambient") {
        voice({ freq: AMBIENT_BASS[s], dur: 0.9, type: "sine", vol: 0.5, at: nextNoteTime });
        if (AMBIENT_PAD[s]) voice({ freq: AMBIENT_PAD[s], dur: 1.4, type: "triangle", vol: 0.12, at: nextNoteTime });
      } else {
        voice({ freq: BATTLE_ARP[s], dur: 0.14, type: "square", vol: 0.16, at: nextNoteTime });
        voice({ freq: BATTLE_BASS[s], dur: 0.2, type: "sawtooth", vol: 0.22, at: nextNoteTime });
      }
      nextNoteTime += spb;
      step16++;
    }
  }

  function startBgm() {
    if (!ctx || bgmTimer) return;
    nextNoteTime = ctx.currentTime + 0.1;
    step16 = 0;
    bgmTimer = setInterval(scheduleStep, 50);
  }
  function stopBgm() {
    if (bgmTimer) { clearInterval(bgmTimer); bgmTimer = null; }
  }
  function fadeBgm(target, ms) {
    if (!ctx || !bgmGain) return;
    const now = ctx.currentTime;
    bgmGain.gain.cancelScheduledValues(now);
    bgmGain.gain.setValueAtTime(Math.max(0.0001, bgmGain.gain.value), now);
    bgmGain.gain.linearRampToValueAtTime(Math.max(0.0001, target), now + ms / 1000);
  }

  const api = {
    // Must be called from a user gesture to satisfy autoplay policy
    unlock() {
      ensure();
      if (ctx && ctx.state === "suspended") ctx.resume();
    },
    // BGM control
    startBgm() {
      if (muted) return;
      startBgm();
    },
    stopBgm,
    setBattle(on) {
      bgmMode = on ? "battle" : "ambient";
      step16 = 0;
      if (ctx) nextNoteTime = ctx.currentTime + 0.05;
    },
    isMuted() {
      return muted;
    },
    setMuted(v) {
      muted = !!v;
      localStorage.setItem("comp.muted", muted ? "1" : "0");
      if (muted) {
        stopBgm();
      } else if (ctx) {
        startBgm();
        fadeBgm(0.55, 200);
      }
    },
    toggleMute() {
      api.setMuted(!muted);
      return muted;
    },
    move() {
      blip({ freq: 320, type: "square", dur: 0.045, vol: 0.6 });
    },
    footstep() {
      blip({ freq: 110, freq2: 70, type: "triangle", dur: 0.05, vol: 0.4 });
    },
    select() {
      blip({ freq: 520, freq2: 880, type: "square", dur: 0.12, vol: 0.9 });
    },
    back() {
      blip({ freq: 440, freq2: 220, type: "square", dur: 0.1, vol: 0.7 });
    },
    open() {
      // ritual chord-ish: two quick tones
      blip({ freq: 196, type: "sine", dur: 0.5, vol: 0.7 });
      setTimeout(() => blip({ freq: 294, type: "sine", dur: 0.5, vol: 0.6 }), 60);
      setTimeout(() => blip({ freq: 392, type: "sine", dur: 0.6, vol: 0.5 }), 120);
    },
    door() {
      blip({ freq: 150, freq2: 60, type: "sawtooth", dur: 0.22, vol: 0.5 });
    },
    start() {
      blip({ freq: 262, freq2: 1047, type: "square", dur: 0.35, vol: 1 });
      // kick off ambient BGM once we're past the title (has a user gesture)
      bgmMode = "ambient";
      if (!muted) startBgm();
    },
    step() {
      blip({ freq: 90, freq2: 60, type: "triangle", dur: 0.07, vol: 0.4 });
    },
    turn() {
      blip({ freq: 240, type: "square", dur: 0.05, vol: 0.4 });
    },
    encounter() {
      // ominous descending sting
      blip({ freq: 440, freq2: 110, type: "sawtooth", dur: 0.5, vol: 0.8 });
      setTimeout(() => blip({ freq: 330, freq2: 82, type: "sawtooth", dur: 0.5, vol: 0.7 }), 120);
    },
    talk() {
      blip({ freq: 180, type: "square", dur: 0.04, vol: 0.5 });
    },
    // ---- battle SFX ----
    hit() {
      // player strikes: sharp noisy down-sweep
      blip({ freq: 900, freq2: 180, type: "sawtooth", dur: 0.12, vol: 0.9 });
      blip({ freq: 300, freq2: 90, type: "square", dur: 0.1, vol: 0.6 });
    },
    enemyHit() {
      // demon strikes back: heavier thud
      blip({ freq: 200, freq2: 50, type: "sawtooth", dur: 0.18, vol: 0.9 });
    },
    hurt() {
      blip({ freq: 160, freq2: 70, type: "triangle", dur: 0.14, vol: 0.7 });
    },
    heal() {
      blip({ freq: 523, freq2: 784, type: "sine", dur: 0.18, vol: 0.7 });
      setTimeout(() => blip({ freq: 784, freq2: 1047, type: "sine", dur: 0.2, vol: 0.6 }), 90);
    },
    victory() {
      const notes = [523, 659, 784, 1047];
      notes.forEach((f, i) =>
        setTimeout(() => blip({ freq: f, type: "square", dur: 0.16, vol: 0.8 }), i * 110)
      );
    },
    flee() {
      blip({ freq: 660, freq2: 120, type: "square", dur: 0.28, vol: 0.7 });
    },
  };

  COMP.audio = api;
})();
