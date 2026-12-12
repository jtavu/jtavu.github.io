/* Videography signature: the projector, with real footage.
   Past Works: the two strips run sideways with the scroll (opposite directions); the frame nearest the centre gate strikes on
   and is highlighted; every clip plays while its strip is on screen. Dragging (touch) or moving the mouse across any clip scrubs it.
   Semesterly Film: closed letterbox bars + blinking REC until the screen comes up, then the bars open, REC flips to PLAY and
   the film runs with a live timecode; the playhead can be dragged. Videos only play while in view; one fixed button pauses
   everything. Under reduced motion nothing here runs: the posters stay. */
(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
    // No effects, but the muted clips still play while on screen (John wants video running on phones).
    const vids = [...document.querySelectorAll(".vd-reel > video, .vd-frame > video, .vd-screen > video")];
    const io = "IntersectionObserver" in window && new IntersectionObserver((es) => es.forEach((e) => {
      const v = e.target; if (e.isIntersecting) { v.preload = "auto"; const p = v.play(); p && p.catch(() => {}); } else v.pause();
    }), { threshold: .25 });
    vids.forEach((v) => io && io.observe(v));
    return;
  }
  const root = document.documentElement;
  const strips = [...document.querySelectorAll(".vd-strip")];
  const screen = document.querySelector(".vd-screen");
  const hero = document.querySelector(".vd-reel > video");
  const btn = document.querySelector(".vd-pp");
  const heroSec = document.querySelector(".vd-hero");
  if (!strips.length && !screen && !hero) return;
  root.classList.add("vd-fx");

  let paused = false;                                   // user pressed Pause footage
  const vis = new Map();                                // element -> in view
  const want = new Map();                               // video -> should play (ignoring user pause / scrubbing)
  const scrubbing = new Set();

  const sync = (v) => {
    const go = !paused && want.get(v) && !scrubbing.has(v);
    if (go && v.paused) { v.preload = "auto"; const p = v.play(); p && p.catch(() => {}); }
    else if (!go && !v.paused) v.pause();
  };
  const all = [...document.querySelectorAll(".vd-reel > video, .vd-frame > video, .vd-screen > video")];
  const syncAll = () => all.forEach(sync);

  const pad = (n) => String(Math.floor(n)).padStart(2, "0");
  const tc = (t, long) => (long ? pad(t / 3600) + ":" : "") + pad((t / 60) % 60) + ":" + pad(t % 60) + ":" + pad((t % 1) * 24);   // [HH:]MM:SS:FF at 24 fps

  /* ---- Past Works strips ---- */
  const S = strips.map((el) => {
    const frames = [...el.querySelectorAll(".vd-frame:not(.vd-ghost)")].map((f) => ({ f, v: f.querySelector("video"), c: +f.style.getPropertyValue("--fx") + +f.style.getPropertyValue("--fw") / 2, tag: f.querySelector(".vd-tag em") }));
    return { el, frames, dir: +el.dataset.dir || 1, travel: +el.dataset.travel || 430, dx: 0, tx: 0, on: null, inView: false };
  });
  const target = (s) => {
    const r = s.el.getBoundingClientRect(), vh = innerHeight;
    const c = (r.top + r.height / 2 - vh / 2) / ((vh + r.height) / 2);   // +1 entering at the bottom .. -1 leaving at the top
    const k = Math.max(-1, Math.min(1, -c * 1.3));
    s.tx = -k * s.dir * s.travel;   // far enough that every frame passes the gate; ghost copies keep both ends filled
  };
  const gate = (s) => {
    let best = null, d = 1e9;
    s.frames.forEach((fr) => { const e = Math.abs(fr.c + s.dx - 720); if (e < d) { d = e; best = fr; } });
    if (best !== s.on) {
      if (s.on) s.on.f.classList.remove("is-on");   // John: every clip keeps running, the gate only highlights
      s.on = best;
      best.f.classList.add("is-on");
    }
  };
  const paint = (s) => { s.el.style.setProperty("--dx", s.dx.toFixed(1)); gate(s); };

  /* ---- Semesterly Film ---- */
  let armed = false, revealed = false, recT0 = 0;
  const timeEl = screen && screen.querySelector(".vd-time");
  const recEl = screen && screen.querySelector(".vd-rec em");
  const filmV = screen && screen.querySelector("video");
  if (screen && screen.getBoundingClientRect().top > innerHeight * 0.75) { armed = true; screen.classList.add("is-armed"); }
  const reveal = () => {
    if (revealed) return; revealed = true;
    setTimeout(() => {
      screen.classList.remove("is-armed"); screen.classList.add("is-lit");
      setTimeout(() => { screen.classList.add("is-play"); recEl.textContent = "PLAY"; want.set(filmV, !!vis.get(screen)); sync(filmV); }, armed ? 900 : 0);
    }, armed ? 650 : 0);
  };

  /* ---- render loop (only while something is in view) ---- */
  let raf = 0;
  const tick = (now) => {
    raf = 0; let more = false;
    S.forEach((s) => {
      if (!s.inView) return;
      target(s);
      const d = s.tx - s.dx;
      if (Math.abs(d) > 0.3) { s.dx += d * 0.12; more = true; } else s.dx = s.tx;
      paint(s);
      s.frames.forEach((fr) => { if (fr.f.classList.contains("is-on") || scrubbing.has(fr.v)) { const t = fr.v.currentTime || 0; fr.tag.textContent = tc(t); fr.f.style.setProperty("--p", fr.v.duration ? (t / fr.v.duration).toFixed(4) : 0); more = true; } });
    });
    if (screen && vis.get(screen)) {
      more = true;
      if (!screen.classList.contains("is-play")) { if (!recT0) recT0 = now; timeEl.textContent = tc((now - recT0) / 1000, true); }
      else { const t = filmV.currentTime || 0; timeEl.textContent = tc(t, true); screen.style.setProperty("--p", filmV.duration ? (t / filmV.duration).toFixed(4) : 0); }
    }
    if (tlStep()) more = true;
    if (more) raf = requestAnimationFrame(tick);
  };
  const kick = () => { if (!raf) raf = requestAnimationFrame(tick); };

  /* ---- the edit timeline: the playhead follows the scroll, the clip under it lights up ---- */
  const tl = document.querySelector(".vd-tl");
  const tlClips = tl ? [...tl.querySelectorAll(".vd-tl-row:not(.vd-tl-a) .vd-clip")].map((c) => ({ c, a: +c.style.getPropertyValue("--l") / 100, b: (+c.style.getPropertyValue("--l") + +c.style.getPropertyValue("--w")) / 100 })) : [];
  const tlTc = tl && tl.querySelector(".vd-tl-tc");
  let tlT = -1, tlCur = 0;
  const tlTarget = () => {
    const r = tl.getBoundingClientRect(), vh = innerHeight;
    return Math.max(0, Math.min(.995, (vh * .92 - r.top) / (vh * .92 - vh * .12 + r.height * .2)));  // enters near the bottom .. upper part of the screen
  };
  const tlPaint = (t) => {
    tl.style.setProperty("--t", t.toFixed(4));
    tlClips.forEach((x) => x.c.classList.toggle("is-hot", t >= x.a && t < x.b));
    tlTc.textContent = tc(t * 150, true);
  };
  const tlStep = () => {                                // eased toward the scroll position; returns true while moving
    if (!tl) return false;
    const r = tl.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) { tlT = -1; return false; }
    const g = tlTarget();
    if (tlT < 0) tlT = g;
    const d = g - tlT;
    tlT = Math.abs(d) < .0005 ? g : tlT + d * .14;
    tlPaint(tlT);
    return tlT !== g;
  };

  /* ---- scroll: set targets; the gate also updates here so it works without rAF ---- */
  const check = () => {
    S.forEach((s) => { if (s.inView) { target(s); gate(s); } });
    if (tl && tlT < 0) tlStep();
    if (screen && !revealed && screen.getBoundingClientRect().top < innerHeight * 0.7 && screen.getBoundingClientRect().bottom > 0) reveal();
    showBtn(); kick();
  };
  addEventListener("scroll", check, { passive: true });
  addEventListener("resize", check);

  /* ---- visibility ---- */
  const joinLink = document.querySelector(".dept-join .arrow-link");
  const showBtn = () => {
    if (!btn) return;
    const jr = joinLink && joinLink.getBoundingClientRect();
    const clash = jr && jr.top < innerHeight && jr.bottom > innerHeight - 90;     // keep clear of the Join link
    btn.classList.toggle("is-on", !clash && [...vis.values()].some(Boolean));
  };
  const io = new IntersectionObserver((es) => {
    es.forEach((e) => {
      const el = e.target, on = e.isIntersecting;
      vis.set(el, on);
      const s = S.find((x) => x.el === el);
      if (s) {
        s.inView = on;
        if (on) s.frames.forEach((fr) => { if (fr.v.preload === "none") fr.v.preload = "metadata"; });
        s.frames.forEach((fr) => { want.set(fr.v, on); sync(fr.v); });
      } else if (el === screen) {
        if (on && filmV.preload === "none") filmV.preload = "metadata";
        if (screen.classList.contains("is-play")) { want.set(filmV, on); sync(filmV); }
        if (on) check();
      } else if (hero && el === hero.parentElement) { want.set(hero, on); sync(hero); heroSec && heroSec.classList.toggle("is-vis", on); }
      else if (el === tl && on) { tlT = -1; tlStep(); }
    });
    showBtn(); kick();
  }, { threshold: 0.15 });
  S.forEach((s) => io.observe(s.el));
  if (screen) io.observe(screen);
  if (hero) io.observe(hero.parentElement);
  if (tl) io.observe(tl);

  /* ---- scrub: mouse hover-move, or press/touch and drag sideways ---- */
  const scrubber = (box, v, onEnd) => {
    let down = null;
    const seek = (x) => {
      const r = box.getBoundingClientRect(), p = Math.max(0, Math.min(1, (x - r.left) / r.width));
      box.style.setProperty("--p", p.toFixed(4));
      if (v.readyState < 1) { if (v.preload === "none") v.preload = "metadata"; if (v.networkState === 0 || v.networkState === 3) v.load(); return; }
      if (v.duration) v.currentTime = p * v.duration;
    };
    const start = () => { scrubbing.add(v); box.classList.add("is-scrub"); sync(v); kick(); };
    const end = () => { if (!scrubbing.has(v)) return; scrubbing.delete(v); box.classList.remove("is-scrub"); onEnd && onEnd(); sync(v); };
    box.addEventListener("pointerdown", (e) => { down = { x: e.clientX, y: e.clientY, id: e.pointerId, moved: false }; if (e.pointerType !== "mouse") return; start(); seek(e.clientX); });
    box.addEventListener("pointermove", (e) => {
      if (e.pointerType === "mouse") { if (!scrubbing.has(v)) start(); seek(e.clientX); return; }
      if (!down || down.id !== e.pointerId) return;
      if (!down.moved && Math.abs(e.clientX - down.x) > 8 && Math.abs(e.clientX - down.x) > Math.abs(e.clientY - down.y)) { down.moved = true; start(); try { box.setPointerCapture(e.pointerId); } catch (_) {} }
      if (down.moved) seek(e.clientX);
    });
    const up = (e) => { if (e.pointerType !== "mouse") { if (down && !down.moved && e.type === "pointerup") { start(); seek(e.clientX); setTimeout(end, 700); } else end(); } down = null; };
    box.addEventListener("pointerup", up);
    box.addEventListener("pointercancel", up);
    box.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") end(); });
  };
  S.forEach((s) => s.frames.forEach((fr) => scrubber(fr.f, fr.v)));
  if (screen) scrubber(screen, filmV);

  /* ---- the footage button ---- */
  if (btn) {
    btn.hidden = false;
    const label = btn.querySelector(".vd-pp-l");
    btn.addEventListener("click", () => {
      paused = !paused;
      btn.classList.toggle("is-paused", paused);
      root.classList.toggle("vd-paused", paused);
      label.textContent = paused ? "Play footage" : "Pause footage";
      syncAll();
    });
  }

  S.forEach((s) => { target(s); s.dx = 0; });
  check();
})();
