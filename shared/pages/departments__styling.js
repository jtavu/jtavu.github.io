/* Styling signature: the Past Works mood board. Each look flies in lifted off the board, lands, and gets taped down.
   Tap (or click) a look to peel it up and pin it back at a fresh angle. Plain JS; nothing runs under reduced motion. */
(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const board = document.querySelector(".st-board");
  if (!board) return;
  const pins = [...board.querySelectorAll(".st-pin")];
  document.documentElement.classList.add("st-fx");

  // lift every look that is still below the fold; ones already on screen stay put
  const vh = () => window.innerHeight || document.documentElement.clientHeight;
  pins.forEach((p, i) => {
    p.style.setProperty("--fx", (i % 2 ? 9 : -9) + "%");
    if (p.getBoundingClientRect().top > vh() * 0.92) p.classList.add("st-up");
  });

  // land looks as they scroll into view (checked on scroll, no rAF, so quick jumps never leave a look hidden)
  let waiting = pins.filter((p) => p.classList.contains("st-up"));
  const check = () => {
    if (!waiting.length) return;
    const line = vh() * 0.86;
    let k = 0;
    waiting = waiting.filter((p) => {
      if (p.getBoundingClientRect().top < line) {
        const pin = p;
        setTimeout(() => pin.classList.remove("st-up"), 90 * k++);
        return false;
      }
      return true;
    });
    if (!waiting.length) { removeEventListener("scroll", check); removeEventListener("resize", check); }
  };
  addEventListener("scroll", check, { passive: true });
  addEventListener("resize", check, { passive: true });
  addEventListener("load", check);
  setTimeout(check, 60);

  // tap a look: peel it up, then tape it back down at a new angle
  pins.forEach((p) => {
    p.setAttribute("tabindex", "0");
    p.setAttribute("role", "button");
    p.setAttribute("aria-label", (p.querySelector("img")?.alt || "Look") + ". Re-pin");
    let busy = false;
    const repin = () => {
      if (busy || p.classList.contains("st-up")) return;
      busy = true;
      p.classList.add("st-peel");
      setTimeout(() => {
        const r = (Math.random() * 3.2 - 1.6);
        p.style.setProperty("--r", (Math.abs(r) < .4 ? (r < 0 ? -.8 : .8) : r).toFixed(2) + "deg");
        p.classList.remove("st-peel");
        setTimeout(() => (busy = false), 900);
      }, 520);
    };
    p.addEventListener("click", repin);
    p.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); repin(); } });
  });
})();

/* Styling, part 2: the hero swatch fan, the pixel rose, and the scroll-driven marquee band, and the legs strip effect.
   Everything starts only under html.st-fx (never under reduced motion) and only runs while on screen. */
(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const root = document.documentElement;
  root.classList.add("st-fx");
  const vh = () => window.innerHeight || root.clientHeight;
  const watch = (el, cb, margin = "0px") => {
    if (!("IntersectionObserver" in window)) return cb(true);
    new IntersectionObserver((es) => es.forEach((e) => cb(e.isIntersecting)), { rootMargin: margin }).observe(el);
  };

  /* 1. swatch fan in the hero: fans open and shut while visible; tap to flick the front look to the back */
  const fan = document.querySelector(".st-fan");
  if (fan) {
    const cards = [...fan.querySelectorAll(".st-sw")];
    watch(fan, (on) => fan.classList.toggle("st-on", on));
    fan.addEventListener("click", () => {
      cards.forEach((c) => c.style.setProperty("--i", (+c.style.getPropertyValue("--i") + 1) % cards.length));
    });
  }

  /* 2. pixel rose: read the lace image's dots, scatter them as loose pixels, let them assemble, push them from the finger/cursor */
  const rose = (img, wide) => {
    const stage = img.closest(".stage"), art = img.closest(".art");
    if (!stage || !art) return;
    const cv = document.createElement("canvas");
    cv.className = "st-rose";
    cv.setAttribute("aria-hidden", "true");
    const ctx = cv.getContext("2d");
    let seeds = [], P = [], box = null, dpr = 1, lw = 1, on = false, raf = 0, started = false, t0 = 0, ptr = null;
    const SW = 900;

    const read = () => {
      const sh = Math.round(SW * img.naturalHeight / img.naturalWidth);
      const c = document.createElement("canvas"); c.width = SW; c.height = sh;
      const x = c.getContext("2d", { willReadFrequently: true });
      x.fillStyle = "#fff"; x.fillRect(0, 0, SW, sh); x.drawImage(img, 0, 0, SW, sh);
      let d;
      try { d = x.getImageData(0, 0, SW, sh).data; } catch (e) { return false; }
      const dark = new Uint8Array(SW * sh);
      for (let i = 0; i < SW * sh; i++) dark[i] = (d[i * 4] + d[i * 4 + 1] + d[i * 4 + 2]) / 3 < 215 ? 1 : 0;
      const R = 6, cell = new Map(), key = (a, b) => a + "," + b;
      const near = (px, py, r) => {
        const cx = Math.floor(px / 12), cy = Math.floor(py / 12);
        for (let a = cx - 1; a <= cx + 1; a++) for (let b = cy - 1; b <= cy + 1; b++)
          for (const s of cell.get(key(a, b)) || []) if (Math.hypot(s.x - px, s.y - py) < r) return true;
        return false;
      };
      const centroid = (s) => {
        let sx = 0, sy = 0, n = 0;
        for (let yy = Math.max(0, Math.round(s.y) - R); yy <= Math.min(sh - 1, Math.round(s.y) + R); yy++)
          for (let xx = Math.max(0, Math.round(s.x) - R); xx <= Math.min(SW - 1, Math.round(s.x) + R); xx++)
            if (dark[yy * SW + xx]) { sx += xx; sy += yy; n++; }
        if (n) { s.x = sx / n; s.y = sy / n; }
        return n;
      };
      for (let y = 0; y < sh; y++) for (let x2 = 0; x2 < SW; x2++) {
        if (!dark[y * SW + x2] || near(x2, y, 9)) continue;
        const s = { x: x2, y: y + 3 };
        centroid(s); centroid(s);
        if (near(s.x, s.y, 7)) continue;
        const k = key(Math.floor(s.x / 12), Math.floor(s.y / 12));
        (cell.get(k) || cell.set(k, []).get(k)).push(s);
        seeds.push(s);
      }
      seeds = seeds.filter((s) => centroid(s) >= 5);
      seeds.sh = sh;
      return seeds.length > 40;
    };

    const layout = () => {
      const ar = art.getBoundingClientRect(), ir = img.getBoundingClientRect();
      if (!ar.width || !ir.width) return;
      // object-fit: contain rect of the lace inside its box
      const ratio = SW / seeds.sh, bw = ir.width, bh = ir.height;
      const cw = Math.min(bw, bh * ratio), ch = cw / ratio;
      const lx = ir.left - ar.left + (bw - cw) / 2, ly = ir.top - ar.top + (bh - ch) / 2;
      let x0, y0, w, h;
      if (wide) { x0 = 0; y0 = 0; w = ar.width; h = ar.height; }
      else {
        x0 = Math.max(0, lx - cw * .3); y0 = Math.max(0, ly - ch * .3);
        w = Math.min(ar.width, lx + cw * 1.3) - x0; h = Math.min(ar.height, ly + ch * 1.3) - y0;
      }
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      Object.assign(cv.style, { left: x0 + "px", top: y0 + "px", width: w + "px", height: h + "px" });
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
      const sc = cw / SW;
      lw = sc;
      const first = !box;
      box = { w, h };
      seeds.forEach((s, i) => {
        const tx = lx - x0 + s.x * sc, ty = ly - y0 + s.y * sc;
        if (first) {
          // loose pixels: hero ones spill over the empty space below the copy, board ones scatter around the rose
          const sx = wide ? Math.random() * Math.min(w, lx + cw * 1.05) : Math.random() * w;
          const sy = wide ? h * (.35 + Math.random() * .65) : Math.random() * h;
          P.push({ tx, ty, x: sx, y: sy, vx: 0, vy: 0, at: 150 + Math.random() * 900 + (s.x / SW) * 900 });
        } else { const p = P[i]; const dx = tx - p.tx, dy = ty - p.ty; p.tx = tx; p.ty = ty; p.x += dx; p.y += dy; }
      });
      draw();
    };

    const draw = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, box.w, box.h);
      const r = Math.max(1.3, 3.7 * lw), sq = Math.max(2.4, 6 * lw);
      ctx.beginPath();
      ctx.lineWidth = Math.max(.8, 1.1 * lw);
      ctx.strokeStyle = "rgb(110 110 110 / .9)";
      ctx.fillStyle = "rgb(20 20 20 / .85)";
      for (const p of P) {
        const d = Math.abs(p.x - p.tx) + Math.abs(p.y - p.ty);
        if (d > 26) ctx.fillRect(p.x - sq / 2, p.y - sq / 2, sq, sq);
        else { ctx.moveTo(p.x + r, p.y); ctx.arc(p.x, p.y, r, 0, 6.2832); }
      }
      ctx.stroke();
    };

    const tick = (now) => {
      raf = 0;
      if (!on) return;
      const t = now - t0, R = Math.max(55, box.w * (wide ? .07 : .12));
      let moving = false;
      for (const p of P) {
        const k = t > p.at ? .045 : 0;
        p.vx += (p.tx - p.x) * k; p.vy += (p.ty - p.y) * k;
        if (ptr) {
          const dx = p.x - ptr.x, dy = p.y - ptr.y, d = Math.hypot(dx, dy) || 1, rr = ptr.boom ? R * 2.6 : R;
          if (d < rr) { const f = (1 - d / rr) ** 2 * (ptr.boom ? 26 : 5); p.vx += dx / d * f; p.vy += dy / d * f; }
        }
        p.vx *= .84; p.vy *= .84;
        p.x += p.vx; p.y += p.vy;
        if (t <= p.at || Math.abs(p.vx) + Math.abs(p.vy) > .05 || Math.abs(p.x - p.tx) + Math.abs(p.y - p.ty) > .4) moving = true;
      }
      if (ptr && ptr.boom) ptr.boom = false;
      draw();
      if (moving || (ptr && now - ptr.t < 600)) raf = requestAnimationFrame(tick);
    };
    const go = () => { if (on && !raf && box) raf = requestAnimationFrame(tick); };

    const at = (x, y, boom) => {
      const r = cv.getBoundingClientRect();
      ptr = { x: x - r.left, y: y - r.top, t: performance.now(), boom };
      go();
    };
    stage.addEventListener("pointermove", (e) => at(e.clientX, e.clientY, false), { passive: true });
    stage.addEventListener("pointerdown", (e) => at(e.clientX, e.clientY, true), { passive: true });
    stage.addEventListener("touchmove", (e) => { const t = e.touches[0]; if (t) at(t.clientX, t.clientY, false); }, { passive: true });
    stage.addEventListener("pointerleave", () => { ptr = null; });
    stage.addEventListener("touchend", () => setTimeout(() => { ptr = null; go(); }, 250), { passive: true });

    const init = () => {
      if (!img.naturalWidth || !read()) return;
      img.after(cv);
      layout();
      img.classList.add("st-gone");
      addEventListener("resize", () => { layout(); go(); }, { passive: true });
      watch(stage, (v) => {
        on = v;
        if (v && !started) { started = true; t0 = performance.now(); }
        go();
      });
    };
    if (img.complete && img.naturalWidth) init(); else img.addEventListener("load", init, { once: true });
  };
  const laces = document.querySelectorAll("img.st-lace");
  if (laces[0]) rose(laces[0], true);
  if (laces[1]) {
    // the board copy loads lazily; start reading it a screen before it arrives
    watch(laces[1], (v) => { if (v && laces[1].loading === "lazy") laces[1].loading = "eager"; }, "800px");
    rose(laces[1], false);
  }

  /* 3. marquee band: runs only while visible; scrolling speeds it up, scrolling back runs it backwards, with a lean */
  const band = document.querySelector(".st-band");
  let bandOn = false, rate = 1, goal = 1, bandRaf = 0, lastY = scrollY;
  const anims = band ? [...band.querySelectorAll(".st-track")].flatMap((t) => (t.getAnimations ? t.getAnimations() : [])) : [];
  const bandTick = () => {
    bandRaf = 0;
    goal = 1 + (goal - 1) * .93;
    rate += (goal - rate) * .12;
    anims.forEach((a) => (a.playbackRate = rate));
    band.style.setProperty("--sk", Math.max(-14, Math.min(14, (rate - 1) * -2.2)).toFixed(2) + "deg");
    if (bandOn && Math.abs(rate - 1) > .01) bandRaf = requestAnimationFrame(bandTick);
  };
  if (band) watch(band, (v) => { bandOn = v; band.classList.toggle("st-on", v); });

  /* 4. legs: cut into strips that step out of line as you scroll past, snapping together mid-screen; tap for a strut */
  const legs = document.querySelector(".st-legs-photo");
  let strips = null, legsOn = false;
  const P = [1, -.7, .45, -1, .8, -.5];
  if (legs) {
    const N = 6;
    strips = document.createElement("div");
    strips.className = "abs st-strips";
    strips.setAttribute("style", legs.getAttribute("style"));
    strips.style.setProperty("--n", N);
    strips.setAttribute("aria-hidden", "true");
    for (let i = 0; i < N; i++) {
      const s = document.createElement("span"), b = document.createElement("b");
      s.style.setProperty("--i", i);
      b.style.backgroundSize = N * 100 + "% 100%";
      b.style.backgroundPosition = (i / (N - 1)) * 100 + "% 0";
      s.append(b); strips.append(s);
    }
    let loaded = false;
    watch(legs, (v) => {
      if (v && !loaded) {
        loaded = true;
        const src = legs.currentSrc || legs.src;
        const pre = new Image();
        pre.onload = () => {
          strips.querySelectorAll("b").forEach((b) => (b.style.backgroundImage = `url("${src}")`));
          legs.after(strips); legs.classList.add("st-gone"); legsStep();
        };
        pre.src = src;
      }
    }, "600px");
    watch(legs, (v) => { legsOn = v; if (v) legsStep(); });
    strips.addEventListener("click", () => {
      strips.classList.remove("st-strut"); void strips.offsetWidth; strips.classList.add("st-strut");
      setTimeout(() => strips.classList.remove("st-strut"), 1100);
    });
  }
  let lastQ = null;
  function legsStep() {
    if (!strips || !strips.isConnected) return;
    const r = strips.getBoundingClientRect();
    const p = Math.max(-1.2, Math.min(1.2, (r.top + r.height / 2 - vh() / 2) / vh()));
    const q = Math.round(p * 6) / 6;
    if (q === lastQ) return;
    lastQ = q;
    [...strips.children].forEach((s, i) => (s.style.transform = `translateY(${(q * 19 * P[i % P.length]).toFixed(2)}%)`));
  }

  let ticking = false;
  addEventListener("scroll", () => {
    const dy = scrollY - lastY; lastY = scrollY;
    if (bandOn) {
      goal = Math.max(-5, Math.min(7, goal + dy * .06));
      if (!bandRaf) bandRaf = requestAnimationFrame(bandTick);
    }
    if (legsOn && !ticking) { ticking = true; requestAnimationFrame(() => { ticking = false; legsStep(); }); }
  }, { passive: true });
})();
