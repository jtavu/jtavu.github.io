/* Professional Development add-on: the lace "pixel" stencil (pd-stencil2.svg) breaks into pixels that fly out of the
   stencil window into the empty black space and re-form as a big lace stencil, each pixel coloured from the photo
   behind it (pd-a2). Cursor / finger pushes the pixels apart, a tap sends a shockwave, they always spring back.
   A faint halftone grid fills the rest of the black and swells around the pointer. Only runs while in view. */
(() => {
  const hero = document.querySelector(".pd-hero");
  const art = hero && hero.querySelector(".art");
  const mask = art && art.querySelector('img[src*="pd-mask"]');
  if (!art || !mask) return;
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Canvas covers the left part of the hero in Figma px (0..940 x 0..898), between the mask and the right photo.
  const FW = 940, FH = 898;
  const cv = document.createElement("canvas");
  cv.className = "abs pd-pixels"; cv.setAttribute("aria-hidden", "true");
  cv.style.cssText = `--x:0;--y:0;--w:${FW};--h:${FH}`;
  mask.after(cv);
  const ctx = cv.getContext("2d");

  const load = (src) => new Promise((ok, no) => { const i = new Image(); i.decoding = "async"; i.onload = () => ok(i); i.onerror = no; i.src = src; });
  Promise.all([load("/img/pd-stencil2.svg"), load("/img/pd-a2.jpg").catch(() => null)]).then(([sv, photo]) => {
    // 1. sample the stencil into pixels
    const SW = 281, SH = 437, STEP = 3;
    const off = document.createElement("canvas"); off.width = SW; off.height = SH;
    const o = off.getContext("2d", { willReadFrequently: true });
    o.drawImage(sv, 0, 0, SW, SH);
    const a = o.getImageData(0, 0, SW, SH).data;
    // photo colours, cover-fitted to the stencil box
    let pc = null;
    if (photo) {
      o.clearRect(0, 0, SW, SH);
      const s = Math.max(SW / photo.naturalWidth, SH / photo.naturalHeight);
      const w = photo.naturalWidth * s, h = photo.naturalHeight * s;
      o.drawImage(photo, (SW - w) / 2, (SH - h) / 2.6, w, h);
      pc = o.getImageData(0, 0, SW, SH).data;
    }
    const P = [];
    for (let y = 0; y < SH; y += STEP) for (let x = 0; x < SW; x += STEP) {
      let hit = 0;
      for (let dy = 0; dy < STEP; dy++) for (let dx = 0; dx < STEP; dx++) if (a[((y + dy) * SW + x + dx) * 4 + 3] > 100) hit++;
      if (hit < 3) continue;
      const i = ((y + 1) * SW + x + 1) * 4;
      let r = 255, g = 244, b = 232;
      if (pc) { const lift = 60; r = Math.min(255, pc[i] * .85 + lift); g = Math.min(255, pc[i + 1] * .85 + lift * .8); b = Math.min(255, pc[i + 2] * .85 + lift * .7); }
      const ang = Math.random() * Math.PI * 2;
      P.push({ sx: x, sy: y, x: 0, y: 0, vx: 0, vy: 0, c: `rgb(${r | 0},${g | 0},${b | 0})`,
        d: Math.random() * 900 + (x / SW) * 500, dx: Math.cos(ang), dy: Math.sin(ang), dr: 80 + Math.random() * 260, tw: Math.random() * 6.28 });
    }
    // stencil window in the mask (where the dots come from)
    const WX = 607, WY = 250;

    let k = 1, home = { x: 0, y: 0, s: 1 }, grid = [];
    const layout = () => {
      const r = cv.getBoundingClientRect();
      const dpr = Math.min(devicePixelRatio || 1, 2);
      cv.width = Math.max(1, Math.round(r.width * dpr)); cv.height = Math.max(1, Math.round(r.height * dpr));
      k = cv.width / FW;
      // Desktop: the title sits at y 600, so the lace fills 100..585. Phone: the title is below the photo, use the full height.
      const phone = innerWidth <= 700;
      const top = phone ? 40 : 100, bot = phone ? 860 : 585;
      const s = (bot - top) / SH;
      home = { s, x: (phone ? 300 : 330) - SW * s / 2, y: top };
      grid = [];
      const g = phone ? 34 : 22;
      for (let y = g; y < FH - g / 2; y += g) for (let x = g; x < 600; x += g) {
        if (!phone && y > 590 && x < 560) continue; // keep the title clean
        grid.push([x, y]);
      }
    };
    layout();
    addEventListener("resize", () => { layout(); if (still) frame(performance.now()); });

    // pointer in Figma px
    let px = -999, py = -999, lastMove = -1e9, shock = null;
    const toF = (cx, cy) => { const r = cv.getBoundingClientRect(); return [(cx - r.left) / r.width * FW, (cy - r.top) / r.height * FH]; };
    const move = (cx, cy) => { [px, py] = toF(cx, cy); lastMove = performance.now(); };
    hero.addEventListener("pointermove", (e) => move(e.clientX, e.clientY));
    hero.addEventListener("pointerleave", () => { px = py = -999; });
    hero.addEventListener("touchmove", (e) => { const t = e.touches[0]; if (t) move(t.clientX, t.clientY); }, { passive: true });
    hero.addEventListener("pointerdown", (e) => { move(e.clientX, e.clientY); shock = { x: px, y: py, t: performance.now() }; });

    let t0 = 0, scatter = 0;
    const frame = (now) => {
      if (!t0) t0 = now;
      const T = now - t0;
      const hr = hero.getBoundingClientRect();
      scatter = Math.min(1, Math.max(0, -hr.top / hr.height * 1.4));
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, cv.width, cv.height);
      ctx.setTransform(k, 0, 0, k, 0, 0);

      // autopilot "lens" drifts through the lace when nobody is touching it (keeps phones alive)
      let lx = px, ly = py;
      if (!still && now - lastMove > 2500) {
        const u = now / 1000;
        lx = home.x + SW * home.s * (.5 + .42 * Math.sin(u * .7));
        ly = home.y + SH * home.s * (.5 + .4 * Math.sin(u * .45 + 1));
      }

      // halftone field
      ctx.fillStyle = "#fff";
      for (const [x, y] of grid) {
        const dd = Math.hypot(x - lx, y - ly);
        const near = Math.max(0, 1 - dd / 170);
        const wave = still ? 0 : .5 + .5 * Math.sin(x * .02 + y * .015 - T / 900);
        ctx.globalAlpha = .07 + .1 * wave + .5 * near;
        const s = 1.2 + 3.2 * near + .6 * wave;
        ctx.fillRect(x - s / 2, y - s / 2, s, s);
      }

      // lace pixels
      const cell = STEP * home.s * .82;
      const sh = shock && now - shock.t < 700 ? shock : null;
      for (const p of P) {
        const hx = home.x + p.sx * home.s + p.dx * p.dr * scatter;
        const hy = home.y + p.sy * home.s + p.dy * p.dr * scatter;
        if (still) { p.x = hx; p.y = hy; }
        else {
          if (T < p.d) { p.x = WX + p.sx; p.y = WY + p.sy; ctx.globalAlpha = 0; continue; }
          if (!p.on) { p.on = 1; p.x = WX + p.sx; p.y = WY + p.sy; p.vx = (Math.random() - .5) * 6; p.vy = (Math.random() - .5) * 6; }
          // spring home
          p.vx += (hx - p.x) * .045; p.vy += (hy - p.y) * .045;
          // pointer pushes pixels away
          const ex = p.x - lx, ey = p.y - ly, d2 = ex * ex + ey * ey, R = 85;
          if (d2 < R * R && d2 > .01) { const d = Math.sqrt(d2), f = (1 - d / R) * 7; p.vx += ex / d * f; p.vy += ey / d * f; }
          if (sh) {
            const sx = p.x - sh.x, sy = p.y - sh.y, sd = Math.hypot(sx, sy) || 1, ring = (now - sh.t) * .5;
            if (Math.abs(sd - ring) < 40) { p.vx += sx / sd * 5; p.vy += sy / sd * 5; }
          }
          p.vx *= .8; p.vy *= .8; p.x += p.vx; p.y += p.vy;
        }
        const sp = Math.min(1, Math.hypot(p.vx, p.vy) / 8);
        ctx.globalAlpha = (still ? .9 : .78 + .22 * Math.sin(T / 400 + p.tw)) * (1 - scatter * .6);
        ctx.fillStyle = sp > .35 ? "#fff" : p.c;
        const z = cell * (1 + sp * .8);
        ctx.fillRect(p.x - z / 2, p.y - z / 2, z, z);
      }
      ctx.globalAlpha = 1;
    };

    if (still) { frame(performance.now()); return; }
    let raf = 0;
    const loop = (now) => { frame(now); raf = requestAnimationFrame(loop); };
    new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { if (!raf) raf = requestAnimationFrame(loop); }
      else { cancelAnimationFrame(raf); raf = 0; }
    }).observe(hero);
  }).catch(() => {});
})();
