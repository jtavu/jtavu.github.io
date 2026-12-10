/* Show Production signature.
   Hero: the Fall 2026 recap plays inside the lens glass. It arrives out of focus and racks sharp while the focus ring
   turns, re-racks on every loop, and "hunts" focus (brief blur, ring spins) when you scroll fast.
   Behind the Scene: an LED video wall powers on panel by panel, then resolves from chunky LEDs into the show video as the
   section scrolls in; level meters laid over the wall follow the clip's real audio
   (levels pre-extracted to /media/sp-bts.levels.json and read at video.currentTime; picture brightness is the fallback).
   Videos only play while on screen. Reduced motion: no effects, no autoplay, posters shown, Play button still works. */
(() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clamp = (v) => Math.min(1, Math.max(0, v));

  /* ---------- shared: play only in view, pause/play button ---------- */
  function control(video, button, holder) {
    if (!video || !button) return;
    let userPaused = reduce, inView = false;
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
      for (let i = 0; i < 90; i++) {
        const a = (i / 90) * Math.PI * 2, long = i % 6 === 0, r0 = 84, r1 = long ? 91 : 87.5;
        const c = Math.cos(a), s = Math.sin(a), f = (n) => n.toFixed(2);
        svg += `<line${long ? ' class="l"' : ""} x1="${f(c * r0)}" y1="${f(s * r0)}" x2="${f(c * r1)}" y2="${f(s * r1)}"/>`;
      }
      ticks.innerHTML = svg;
      lens.classList.add("is-fx", "is-soft");
      const hero = lens.closest(".stage");
      let base = 0, lastY = scrollY, hunt = 0;
      const setTurn = () => lens.style.setProperty("--turn", (base + scrollY * .12).toFixed(1) + "deg");
      const rack = (blur, turn) => { // pull focus: soft -> sharp with the ring turning
        vid.style.transition = "opacity .9s ease, filter 1.5s cubic-bezier(.2,.8,.2,1)";
        lens.style.setProperty("--blur", blur + "px");
        lens.classList.remove("is-soft");
        requestAnimationFrame(() => requestAnimationFrame(() => {
          lens.style.setProperty("--blur", "0px"); base += turn; setTurn();
          lens.classList.remove("is-glint"); void lens.offsetWidth; lens.classList.add("is-glint");
          setTimeout(() => { vid.style.transition = ""; }, 1600);
        }));
      };
      let first = true, lastT = 0;
      vid.addEventListener("playing", () => { if (first) { first = false; setTimeout(() => rack(18, -150), 120); } });
      vid.addEventListener("timeupdate", () => { // loop wrapped: rack-focus pulse
        if (vid.currentTime + .5 < lastT) rack(10, 90);
        lastT = vid.currentTime;
      });
      const onScroll = () => {
        const r = hero.getBoundingClientRect();
        const y = scrollY, dy = y - lastY; lastY = y;
        if (r.bottom < 0 || r.top > innerHeight) return;
        lens.style.setProperty("--push", (1 + .14 * clamp(-r.top / r.height)).toFixed(4));
        setTurn();
        const b = Math.min(10, Math.abs(dy) * .12);
        if (b > 1.5 && !first) { // focus hunting on fast scroll, then snaps back
          lens.classList.add("is-hunting");
          lens.style.setProperty("--blur", b.toFixed(1) + "px");
          clearTimeout(hunt);
          hunt = setTimeout(() => { lens.classList.remove("is-hunting"); lens.style.setProperty("--blur", "0px"); }, 140);
        }
      };
      addEventListener("scroll", onScroll, { passive: true });
      onScroll();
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

  /* ---------- hero: lighting desk, faders ride with scroll + a slow cue fade ---------- */
  const desk = document.querySelector(".sp-desk");
  if (desk) {
    const fs = [...desk.querySelectorAll(".sp-f")];
    const base = fs.map((f) => parseFloat(f.style.getPropertyValue("--v")) || .5);
    const cur = base.slice();
    let lensL = null, askedL = false;
    whileInView(desk, (t) => {
      if (!askedL) { askedL = true; loadLevels("/media/sp-lens.levels.json", (j) => { lensL = j; }); }
      const sp = scrollY * .004;
      const snd = lensL && vid && !vid.paused; // the four "Sounds" faders ride the lens clip's audio
      fs.forEach((f, i) => {
        const target = snd && i >= 4 && i < 8 ? clamp(.08 + .88 * levelAt(lensL, (i - 4) / 3, vid.currentTime)) : clamp(base[i] + .28 * Math.sin(t * .0006 * (1 + i % 3 * .35) + i * 1.7 + sp * (i % 2 ? 1 : -1.3)));
        cur[i] += (target - cur[i]) * (snd && i >= 4 && i < 8 ? .3 : .08);
        f.style.setProperty("--v", cur[i].toFixed(3));
      });
    });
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
  const NB = matchMedia("(max-width:700px)").matches ? 16 : 32;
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
  const PW = NB, PH = 12;
  const ctx = cv.getContext("2d", { alpha: false });
  const probe = document.createElement("canvas"); probe.width = PW; probe.height = PH;
  const pctx = probe.getContext("2d", { willReadFrequently: true });

  const poster = new Image();
  poster.src = bv.getAttribute("poster");
  const phone = matchMedia("(max-width:700px)");
  let e = -1, live = false, raf = 0, prevLuma = null, done = false;

  const source = () => bv.readyState >= 2 ? [bv, bv.videoWidth, bv.videoHeight] : (poster.complete && poster.naturalWidth ? [poster, poster.naturalWidth, poster.naturalHeight] : null);
  const crop = (sw, sh, W, H) => { // same crop as object-fit: cover
    const s = Math.max(W / sw, H / sh), vw = W / s, vh = H / s;
    return [(sw - vw) * (phone.matches ? .42 : .5), (sh - vh) * .5, vw, vh];
  };
  let L = null, asked = false, lastT = -1; // real audio levels of the clip; until they load the bars follow the picture
  const draw = () => {
    const src = source();
    if (!src) { if (L) meters(null); return; }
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
    meters(src, sx, sy, sw, sh);
  };
  let prevMean = -1;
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
  const meters = (src, sx, sy, sw, sh) => {
    if (L) return audioMeters();
    pctx.drawImage(src[0], sx, sy, sw, sh, 0, 0, PW, PH);
    const d = pctx.getImageData(0, 0, PW, PH).data;
    const luma = new Float32Array(PW * PH);
    for (let i = 0, j = 0; i < d.length; i += 4, j++) luma[j] = (d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11) / 255;
    let mean = 0; luma.forEach((l) => { mean += l; }); mean /= luma.length;
    const cut = prevMean >= 0 && Math.abs(mean - prevMean) > .06; // cut or flash: every bar spikes
    prevMean = mean;
    const playing = !bv.paused;
    for (let c = 0; c < PW; c++) {
      let br = 0, mo = 0, top = 0;
      for (let r = 0; r < PH; r++) { const k = r * PW + c, l = luma[k]; br += l; top = Math.max(top, l); if (prevLuma) mo += Math.abs(l - prevLuma[k]); }
      br /= PH; mo /= PH;
      let v = clamp(br * .55 + top * .35 + mo * 7 + (cut ? .45 : 0));
      if (!playing) v *= .6;
      lv[c] = v > lv[c] ? v : lv[c] * .88 + v * .12; // fast attack, slow release
      if (lv[c] >= pk[c]) { pk[c] = lv[c]; hold[c] = 24; } else if (hold[c] > 0) hold[c]--; else pk[c] = Math.max(lv[c], pk[c] - .015);
      cols[c].style.setProperty("--lv", lv[c].toFixed(3));
      cols[c].style.setProperty("--pk", pk[c].toFixed(3));
    }
    prevLuma = luma;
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
