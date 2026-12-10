/* Sustainability add-ons: scraps, buttons and safety pins fall into the empty hero and scatter when you touch them,
   a hem gets stitched along the bottom, and a thrift rack of garments cut from the letter fabrics hangs in the black band.
   Uses only the club's own images (the letter textures). Does nothing under prefers-reduced-motion except place the pieces. */
(() => {
  const hero = document.querySelector(".su-hero"), band = document.querySelector(".su-band");
  if (!hero || !band) return;
  const art = hero.querySelector(".art");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const H = 852;
  // image sizes and safe (fully opaque) windows inside each letter texture, in image px: [x, y, w, h]
  const SRC = { f: ["/img/su-f.png", 476], amp: ["/img/su-amp.png", 636], s: ["/img/su-s.png", 532], t: ["/img/su-t.png", 520] };
  const pos = (el, x, y, w, h) => el.setAttribute("style", `--x:${x};--y:${y};--w:${w};--h:${h.toFixed(1)}`);
  // crop a window of a texture into a box whose aspect matches the window
  const crop = (box, key, [wx, wy, ww, wh]) => {
    const [src, iw] = SRC[key], im = document.createElement("img");
    im.src = src; im.alt = ""; im.decoding = "async";
    im.style.width = (iw / ww * 100) + "%"; im.style.left = (-wx / ww * 100) + "%"; im.style.top = (-wy / wh * 100) + "%";
    box.append(im);
  };
  // pinking-shear edge: zigzag polygon around the box
  const pinked = (n = 9, d = 4) => {
    const pts = [], s = 100 / n;
    for (let i = 0; i <= n; i++) pts.push(`${i * s}% ${i % 2 ? d : 0}%`);
    for (let i = 0; i <= n; i++) pts.push(`${100 - (i % 2 ? d : 0)}% ${i * s}%`);
    for (let i = n; i >= 0; i--) pts.push(`${i * s}% ${100 - (i % 2 ? d : 0)}%`);
    for (let i = n; i >= 0; i--) pts.push(`${i % 2 ? d : 0}% ${i * s}%`);
    return `polygon(${pts.join(",")})`;
  };

  // ---------- hero notions ----------
  const bits = [];
  const add = (cls, x, y, w, h, r, inner) => {
    const el = document.createElement("div");
    el.className = "abs su-bit " + cls + (x + w > 1150 ? " su-off" : ""); // su-off: past the phone crop of the hero el.setAttribute("aria-hidden", "true");
    pos(el, x, y, w, h);
    el.style.setProperty("--r", r + "deg"); el.style.setProperty("--r0", (r + (Math.random() * 120 - 60)).toFixed(0) + "deg");
    el.style.setProperty("--dl", (1500 + bits.length * 110 + Math.random() * 120).toFixed(0) + "ms");
    const i = document.createElement("i"); el.append(i);
    if (typeof inner === "string") i.innerHTML = inner; else inner(i);
    art.append(el);
    bits.push({ el, i, x: 0, y: 0, a: 0, vx: 0, vy: 0, va: 0 });
  };
  const scrap = (key, win, x, y, w, r) => add("su-scrap", x, y, w, w * win[3] / win[2], r, (i) => { i.style.clipPath = pinked(Math.max(5, Math.round(w / 14)), 6); crop(i, key, win); });
  const button = (x, y, d, c) => add("su-btn", x, y, d, d, Math.round(Math.random() * 90),
    `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="48" fill="${c}"/><circle cx="50" cy="50" r="48" fill="none" stroke="rgba(0,0,0,.25)" stroke-width="3"/>` +
    `<circle cx="50" cy="50" r="36" fill="none" stroke="rgba(0,0,0,.18)" stroke-width="3"/><g fill="rgba(0,0,0,.5)"><circle cx="41" cy="41" r="6"/><circle cx="59" cy="41" r="6"/><circle cx="41" cy="59" r="6"/><circle cx="59" cy="59" r="6"/></g>` +
    `<ellipse cx="34" cy="26" rx="16" ry="8" fill="rgba(255,255,255,.35)" transform="rotate(-30 34 26)"/></svg>`);
  const pin = (x, y, w, r) => add("su-pin", x, y, w, w * 32 / 120, r,
    `<svg viewBox="0 0 120 32"><g fill="none" stroke="#9a9a9a" stroke-width="3" stroke-linecap="round"><path d="M14 22 H96"/><path d="M14 10 H100"/><circle cx="11" cy="16" r="7"/></g>` +
    `<path d="M92 4 H110 a12 12 0 0 1 0 24 H92 Z" fill="#b9b9b9" stroke="#7d7d7d" stroke-width="1.5"/><path d="M14 10 H100" stroke="#e6e6e6" stroke-width="1" stroke-linecap="round"/></svg>`);

  scrap("f", [190, 10, 270, 115], 700, 140, 190, -7);
  scrap("t", [20, 10, 460, 130], 1150, 150, 220, 5);
  scrap("s", [120, 40, 280, 110], 980, 285, 150, 11);
  scrap("amp", [5, 170, 100, 180], 1290, 420, 90, -6);
  scrap("f", [5, 240, 300, 75], 370, 170, 170, -10);
  scrap("t", [130, 200, 160, 330], 1200, 600, 80, 8);
  scrap("s", [60, 470, 300, 100], 690, 760, 150, -4);
  scrap("amp", [80, 45, 320, 90], 90, 520, 150, 6);
  const C = ["#efe6d6", "#6aa6a8", "#e07b6a", "#dfe3ea", "#8a5a3c", "#33475b", "#c8102e", "#d9b26f"];
  [[900, 110, 58], [1085, 100, 40], [1360, 320, 50], [1170, 520, 40], [600, 120, 46], [585, 790, 38], [240, 600, 44]].forEach(([x, y, d], n) => button(x, y, d, C[n % C.length]));
  pin(760, 290, 130, 22); pin(1250, 270, 120, -32); pin(1320, 660, 110, 80);

  // stitched hem
  const hem = document.createElement("div");
  hem.className = "abs su-hem" + (reduce ? "" : " wait"); hem.setAttribute("aria-hidden", "true");
  pos(hem, 0, 816, 1440, 36);
  hem.innerHTML = `<svg viewBox="0 0 1440 36" preserveAspectRatio="none"><path class="fold" d="M0 8 H1440"/><path class="sew" d="M24 22 H1416"/></svg>`;
  art.append(hem);

  // ---------- thrift rack (garments cut from the letter fabrics) ----------
  const rack = document.createElement("div");
  rack.className = "abs copy su-rack";
  rack.setAttribute("style", "--x:623;--y:585;--w:760");
  rack.setAttribute("role", "img"); rack.setAttribute("aria-label", "A clothing rack of garments cut from the same fabrics, buttons and safety pins as the letters");
  const inn = document.createElement("div"); inn.className = "su-rack-in"; rack.append(inn);
  inn.innerHTML = '<span class="su-rail"></span>';
  const SHAPE = {
    tee: "polygon(30% 0,40% 5%,60% 5%,70% 0,100% 16%,90% 34%,79% 29%,79% 100%,21% 100%,21% 29%,10% 34%,0 16%)",
    dress: "polygon(34% 0,42% 5%,58% 5%,66% 0,70% 32%,96% 100%,4% 100%,30% 32%)",
    tank: "polygon(22% 0,32% 0,40% 9%,60% 9%,68% 0,78% 0,80% 26%,86% 100%,14% 100%,20% 26%)",
  };
  const garments = [["f", [5, 150, 160, 210], "tee"], ["t", [130, 170, 160, 300], "dress"], ["s", [5, 115, 130, 220], "tank"],
                    ["amp", [5, 170, 100, 190], "dress"], ["t", [250, 10, 200, 140], "tee"]];
  const hangs = garments.map(([key, win, shape], n) => {
    const h = document.createElement("button");
    h.type = "button"; h.className = "su-hang" + (reduce ? "" : " wait"); h.tabIndex = -1; h.setAttribute("aria-hidden", "true");
    h.style.setProperty("--gx", (2 + n * 19.5) + "%"); h.style.setProperty("--gw", "15%");
    h.style.setProperty("--dl", (n * 140) + "ms"); h.style.setProperty("--from", (160 + (4 - n) * 110) + "%");
    h.style.setProperty("--sd", (3.2 + n * .45).toFixed(2) + "s"); h.style.setProperty("--sw", (1.2 + (n % 3) * .6) + "deg");
    h.innerHTML = '<span class="sway"><svg class="hanger" viewBox="0 0 100 40"><path d="M50 17 V12 a6 6 0 1 0 -6 -6"/><path d="M50 17 L5 36 Q2 38 6 38 H94 Q98 38 95 36 Z"/></svg><span class="g"></span></span>';
    const g = h.querySelector(".g");
    g.style.aspectRatio = `${win[2]} / ${win[3]}`; g.style.clipPath = SHAPE[shape];
    crop(g, key, win);
    inn.append(h);
    return h;
  });
  band.append(rack);

  if (reduce) return;

  // ---------- motion ----------
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.target === hero) { heroOn = e.isIntersecting; if (heroOn) setTimeout(() => hem.classList.remove("wait"), 1800); }
    if (e.target === rack) {
      rack.classList.toggle("live", e.isIntersecting);
      if (e.isIntersecting) hangs.forEach((h) => h.classList.remove("wait"));
    }
  }), { threshold: .15 });
  let heroOn = false;
  io.observe(hero); io.observe(rack);
  // scroll fallback so a fast jump never leaves the rack empty
  const seen = () => { const r = rack.getBoundingClientRect(); if (r.top < innerHeight * .92 && r.bottom > 0) { hangs.forEach((h) => h.classList.remove("wait")); removeEventListener("scroll", seen); } };
  addEventListener("scroll", seen, { passive: true }); seen();

  // tap a garment (or hover with a mouse) to give it a swing
  const swing = (h) => { h.classList.remove("swing"); void h.offsetWidth; h.classList.add("swing"); };
  hangs.forEach((h) => {
    h.addEventListener("click", () => swing(h));
    h.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") swing(h); });
    h.addEventListener("animationend", (e) => { if (e.animationName === "su-swing") h.classList.remove("swing"); });
  });

  // notions scatter away from a touch or the mouse, then spring back and settle
  let running = false;
  const tick = () => {
    let moving = false;
    for (const b of bits) {
      b.vx += -b.x * .06; b.vy += -b.y * .06; b.va += -b.a * .05;
      b.vx *= .84; b.vy *= .84; b.va *= .86;
      b.x += b.vx; b.y += b.vy; b.a += b.va;
      if (Math.abs(b.x) + Math.abs(b.y) + Math.abs(b.vx) + Math.abs(b.vy) + Math.abs(b.a) * .2 > .08) moving = true;
      else { b.x = b.y = b.a = b.vx = b.vy = b.va = 0; }
      b.i.style.transform = moving || b.x ? `translate(${b.x.toFixed(2)}px,${b.y.toFixed(2)}px) rotate(${b.a.toFixed(2)}deg)` : "";
    }
    if (moving && heroOn && !document.hidden) requestAnimationFrame(tick); else running = false;
  };
  const kick = () => { if (!running) { running = true; requestAnimationFrame(tick); } };
  const push = (px, py, power) => {
    const R = Math.max(70, art.clientWidth * .11);
    for (const b of bits) {
      const r = b.el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      const dx = cx - px, dy = cy - py, d = Math.hypot(dx, dy) || 1;
      if (d > R) continue;
      const f = (1 - d / R) * power;
      b.vx += dx / d * f; b.vy += dy / d * f; b.va += (Math.random() - .5) * f * 3;
    }
    kick();
  };
  hero.addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") push(e.clientX, e.clientY, 5); }, { passive: true });
  hero.addEventListener("pointerdown", (e) => push(e.clientX, e.clientY, e.pointerType === "mouse" ? 14 : 18), { passive: true });

  // now and then a button pops loose and drops back into place
  const btns = bits.filter((b) => b.el.classList.contains("su-btn"));
  setInterval(() => {
    if (!heroOn || document.hidden) return;
    const b = btns[Math.floor(Math.random() * btns.length)];
    b.vy -= 7; b.vx += (Math.random() - .5) * 4; b.va += (Math.random() - .5) * 40; kick();
  }, 2600);
})();
