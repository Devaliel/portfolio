/* ============================================================
   COMP DUNGEON — SFX engine (Web Audio, synthesized, no assets)
   window.COMP.audio: { unlock, move, select, back, footstep, door, open,
                        setMuted, isMuted, toggleMute }
   ============================================================ */
(function () {
  const COMP = (window.COMP = window.COMP || {});

  let ctx = null;
  let master = null;
  let muted = localStorage.getItem("comp.muted") === "1";

  function ensure() {
    if (ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.18;
    master.connect(ctx.destination);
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

  const api = {
    // Must be called from a user gesture to satisfy autoplay policy
    unlock() {
      ensure();
      if (ctx && ctx.state === "suspended") ctx.resume();
    },
    isMuted() {
      return muted;
    },
    setMuted(v) {
      muted = !!v;
      localStorage.setItem("comp.muted", muted ? "1" : "0");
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
  };

  COMP.audio = api;
})();
