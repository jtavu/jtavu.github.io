/* Show Production signature.
   Hero: the Fall 2026 recap plays inside the lens glass. It arrives out of focus and racks sharp while the focus ring
   turns once on entry.
   Behind the Scene: an LED video wall powers on panel by panel, then resolves from chunky LEDs into the show video as the
   section scrolls in; level meters laid over the wall follow the clip's real audio
   (levels pre-extracted to /media/sp-bts.levels.json and read at video.currentTime).
   Videos only play while on screen. Reduced motion: no effects, no autoplay, posters shown, Play button still works. */
(() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clamp = (v) => Math.min(1, Math.max(0, v));

  /* ---------- shared: play only in view, pause/play button ---------- */
  function control(video, button, holder) {
    if (!video || !button) return;
    let userPaused = false, inView = false;   // muted clips play on phones and with Reduce Motion too
    const label = () => {
      const paused = userPaused;
      button.classList.toggle("is-paused", paused);
      button.setAttribute("aria-label", paused ? "Play video" : "Pause video");
      button.querySelector(".sp-play-t").textContent = paused ? "Play" : "Pause";
    };
    const sync = () => {
      if (inView && !userPaused) { const p = video.play(); if (p && p.catch) p.catch(() => {}); }
      else if (!video.paused) video.pause();
      label();
    };
    video.addEventListener("playing", () => holder.classList.add("is-playing"));
    button.addEventListener("click", () => { userPaused = !userPaused; sync(); });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver((es) => es.forEach((e) => { inView = e.isIntersecting && e.intersectionRatio > .15; sync(); }),
        { threshold: [0, .15, .3, .6] }).observe(holder);
    } else { inView = true; sync(); }
    label();
  }

  /* ---------- hero: video through the lens ---------- */
  const lens = document.querySelector(".sp-lens");
  const vid = lens && lens.querySelector(".sp-vid");
  if (lens && vid) {
    control(vid, lens.querySelector(".sp-play"), lens);
    if (!reduce) {
      const ticks = lens.querySelector(".sp-ticks");
      let svg = "";
      for (let i = 0; i < 36; i++) {
        const a = (i / 36) * Math.PI * 2, long = i % 6 === 0, r0 = 84, r1 = long ? 90 : 87;
        const c = Math.cos(a), s = Math.sin(a), f = (n) => n.toFixed(2);
        svg += `<line${long ? ' class="l"' : ""} x1="${f(c * r0)}" y1="${f(s * r0)}" x2="${f(c * r1)}" y2="${f(s * r1)}"/>`;
      }
      ticks.innerHTML = svg;
      lens.classList.add("is-fx", "is-soft");
      vid.addEventListener("playing", () => {
        requestAnimationFrame(() => requestAnimationFrame(() => {
          lens.classList.remove("is-soft");
          lens.style.setProperty("--turn", "-44deg");
        }));
      }, { once: true });
    }
  }

  /* ---------- audio levels extracted from each clip ({fps, bands:[band][frame]}), fetched lazily ---------- */
  function loadLevels(url, done) {
    if (!window.fetch) return;
    fetch(url).then((r) => (r.ok ? r.json() : null)).then((j) => {
      if (j && j.fps > 0 && Array.isArray(j.bands) && j.bands.length && j.bands[0].length) done(j);
    }).catch(() => {});
  }
  // level 0..1 at clip time t for position p (0..1 across the bands), interpolated between frames and bands
  function levelAt(L, p, t) {
    const B = L.bands, n = B[0].length;
    const f = Math.min(n - 1, Math.max(0, (t || 0) * L.fps)), f0 = Math.floor(f), f1 = Math.min(n - 1, f0 + 1), ft = f - f0;
    const bp = clamp(p) * (B.length - 1), b0 = Math.floor(bp), b1 = Math.min(B.length - 1, b0 + 1), bt = bp - b0;
    const at = (b) => B[b][f0] * (1 - ft) + B[b][f1] * ft;
    return at(b0) * (1 - bt) + at(b1) * bt;
  }

  /* ---------- in-view rAF helper ---------- */
  function whileInView(el, frame) {
    if (reduce || !el) return;
    let on = false, raf = 0;
    const tick = (t) => { raf = 0; if (!on) return; frame(t); raf = requestAnimationFrame(tick); };
    const io = new IntersectionObserver((es) => es.forEach((x) => { on = x.isIntersecting; if (on && !raf) raf = requestAnimationFrame(tick); }));
    io.observe(el);
  }

  /* ---------- gallery: moving heads sweep with time and scroll ---------- */
  const rig = document.querySelector(".sp-rig");
  if (rig) {
    const heads = [...rig.children];
    const a0 = heads.map((h) => parseFloat(h.style.getPropertyValue("--a0")) || 0);
    whileInView(rig, (t) => {
      const r = rig.getBoundingClientRect();
      const p = clamp((innerHeight - r.top) / (innerHeight + r.height)); // 0..1 through the section
      heads.forEach((h, i) => {
        const dir = i % 2 ? -1 : 1;
        const a = a0[i] + dir * (p - .5) * 50 + 14 * Math.sin(t * .0005 * (1 + i * .22) + i * 2.1);
        h.style.setProperty("--a", a.toFixed(2) + "deg");
        h.style.setProperty("--k", (.55 + .45 * Math.sin(t * .0011 + i * 1.3)).toFixed(3));
      });
    });
  }

  /* ---------- Behind the Scene: LED wall ---------- */
  const stage = document.querySelector(".sp-bts");
  const art = stage && stage.querySelector(".art");
  const bv = stage && stage.querySelector(".sp-bts-video");
  if (!art || !bv) return;
  control(bv, art.querySelector(".sp-play"), art);
  if (reduce) return;

  const led = document.createElement("div");
  led.className = "sp-led";
  led.setAttribute("aria-hidden", "true");
  const cv = document.createElement("canvas");
  const tiles = document.createElement("div");
  tiles.className = "sp-tiles";
  for (let i = 0; i < 40; i++) { const t = document.createElement("i"); t.style.setProperty("--t", Math.round(Math.random() * 900) + "ms"); tiles.append(t); }
  led.append(cv, tiles);
  bv.after(led);
  // spectrum strip along the bottom edge: one bar per vertical slice of the picture
  const NB = 16;
  const spec = document.createElement("div");
  spec.className = "sp-spec";
  spec.setAttribute("aria-hidden", "true");
  const tc = document.createElement("span"); tc.className = "sp-spec-tc"; tc.textContent = "00:00:00";
  const m = document.createElement("div"); m.className = "sp-m";
  for (let i = 0; i < NB; i++) { const c = document.createElement("i"); c.innerHTML = "<s></s><b></b>"; m.append(c); }
  spec.append(tc, m);
  led.after(spec);
  const cols = [...m.children];
  const lv = new Float32Array(NB), pk = new Float32Array(NB), hold = new Float32Array(NB);
  const ctx = cv.getContext("2d", { alpha: false });

  const poster = new Image();
  poster.src = bv.getAttribute("poster");
  const phone = matchMedia("(max-width:700px)");
  let e = -1, live = false, raf = 0, done = false;

  const source = () => bv.readyState >= 2 ? [bv, bv.videoWidth, bv.videoHeight] : (poster.complete && poster.naturalWidth ? [poster, poster.naturalWidth, poster.naturalHeight] : null);
  const crop = (sw, sh, W, H) => { // same crop as object-fit: cover
    const s = Math.max(W / sw, H / sh), vw = W / s, vh = H / s;
    return [(sw - vw) * (phone.matches ? .42 : .5), (sh - vh) * .5, vw, vh];
  };
  let L = null, asked = false, lastT = -1; // Real audio levels of the clip.
  const draw = () => {
    const src = source();
    if (!src) { if (L) audioMeters(); return; }
    const W = art.clientWidth, H = art.clientHeight;
    if (!W || !H) return;
    const [sx, sy, sw, sh] = crop(src[1], src[2], W, H);
    if (!done) {
      const cols = Math.round((phone.matches ? 7 : 12) * Math.pow(phone.matches ? 11 : 13, e));
      const rows = Math.max(1, Math.round(cols * H / W));
      if (cv.width !== cols || cv.height !== rows) { cv.width = cols; cv.height = rows; }
      led.style.setProperty("--cw", (W / cols).toFixed(2) + "px");
      led.style.setProperty("--ch", (H / rows).toFixed(2) + "px");
      ctx.drawImage(src[0], sx, sy, sw, sh, 0, 0, cols, rows);
    }
    if (L) audioMeters();
    else stamp();
  };
  const stamp = () => {
    const s = Math.floor(bv.currentTime || 0), f = Math.floor(((bv.currentTime || 0) % 1) * 30);
    tc.textContent = `00:${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}:${String(f).padStart(2, "0")}`;
    spec.classList.toggle("is-paused", bv.paused);
  };
  const audioMeters = () => { // bars = the clip's own audio at video.currentTime, so loops, pauses and seeks stay in sync
    const t = bv.currentTime || 0, playing = !bv.paused;
    const jump = !playing || lastT < 0 || t < lastT || t - lastT > .25; // paused, looped or seeked: snap to that frame
    lastT = t;
    for (let c = 0; c < NB; c++) {
      const v = clamp(levelAt(L, NB > 1 ? c / (NB - 1) : 0, t));
      lv[c] = jump || v > lv[c] ? v : lv[c] * .72 + v * .28; // fast attack, short release
      if (jump) { pk[c] = lv[c]; hold[c] = 0; }
      else if (lv[c] >= pk[c]) { pk[c] = lv[c]; hold[c] = 18; } else if (hold[c] > 0) hold[c]--; else pk[c] = Math.max(lv[c], pk[c] - .02);
      cols[c].style.setProperty("--lv", lv[c].toFixed(3));
      cols[c].style.setProperty("--pk", pk[c].toFixed(3));
    }
    stamp();
  };
  const loop = () => { raf = 0; if (!live) return; draw(); if (!bv.paused) raf = requestAnimationFrame(loop); };
  const kick = () => { if (live && !raf) raf = requestAnimationFrame(loop); };
  const ease = (t) => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

  const update = () => {
    const r = stage.getBoundingClientRect(), vh = innerHeight;
    const on = r.bottom > -50 && r.top < vh + 50;
    if (on !== live) { live = on; led.classList.toggle("is-live", on); if (on) kick(); }
    if (on && !asked) { asked = true; loadLevels("/media/sp-bts.levels.json", (j) => { L = j; spec.classList.add("is-audio"); draw(); }); }
    if (!on) return;
    if (r.top < vh * .85) led.classList.add("is-on"); // panels power on once
    // 0 when the section's top is at 85% of the screen, 1 when it reaches 10%
    const ne = ease(clamp((vh * .85 - r.top) / (vh * .75)));
    if (Math.abs(ne - e) < .002) return;
    e = ne;
    const fade = clamp((e - .82) / .16);
    led.style.opacity = (1 - fade).toFixed(3);
    done = fade >= 1;
    led.style.visibility = done ? "hidden" : "";
    draw();
  };
  bv.addEventListener("playing", kick);
  bv.addEventListener("loadeddata", draw);
  bv.addEventListener("pause", draw);
  bv.addEventListener("seeked", draw);
  poster.addEventListener("load", draw);
  addEventListener("scroll", update, { passive: true });
  addEventListener("resize", () => { e = -1; update(); });
  update();
})();
