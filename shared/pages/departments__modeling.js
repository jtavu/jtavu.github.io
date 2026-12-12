/* Modeling signature: the catwalk.
   A runway centre line draws down Past Works as you scroll. Each photo is flash-cut onto the page from the runway side:
   a clip wipe opens it (the photo itself never moves), it lands as a black silhouette, fades up to full colour and a
   soft light sweeps across it once. Triggered as each photo comes into view, so touch works the same.
   Runs only while the section is on screen; nothing under reduced motion; without JS the photos are simply there. */
(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const sec = document.querySelector(".md-works");
  if (!sec || !("IntersectionObserver" in window)) return;
  const art = sec.querySelector(".art");
  const photos = [...sec.querySelectorAll(".md-walk")];
  if (!photos.length) return;
  const line = document.createElement("span");
  line.className = "md-catwalk"; line.setAttribute("aria-hidden", "true");
  art.prepend(line);
  const sheens = new Map();
  photos.forEach((el) => {
    const x = parseFloat(el.style.getPropertyValue("--x")), w = parseFloat(el.style.getPropertyValue("--w"));
    if (x + w / 2 > 720) el.classList.add("md-r");          // right of the runway: open from its left edge
    const sh = document.createElement("span");
    sh.className = "abs md-sheen"; sh.setAttribute("aria-hidden", "true"); sh.setAttribute("style", el.getAttribute("style"));
    el.after(sh); sheens.set(el, sh);
  });
  // photos already on screen when the script runs are shown straight away (no flash of hidden content)
  const vis = (el) => { const r = el.getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0; };
  photos.forEach((el) => { if (vis(el)) el.classList.add("is-in"); });
  sec.classList.add("md-pw");
  const pending = new Set(photos.filter((el) => !el.classList.contains("is-in")));
  const reveal = (el) => {
    if (!pending.has(el)) return;
    pending.delete(el); pio.unobserve(el);
    el.classList.add("is-in"); sheens.get(el).classList.add("is-in");
    if (!pending.size) removeEventListener("scroll", sweep);
  };
  const pio = new IntersectionObserver((entries) => entries.forEach((en) => en.isIntersecting && reveal(en.target)), { rootMargin: "0px 0px -18% 0px" });
  pending.forEach((el) => pio.observe(el));
  // scroll fallback in case the observer is throttled (cheap: stops once every photo is in)
  const sweep = () => pending.forEach((el) => { const r = el.getBoundingClientRect(); if (r.top < innerHeight * 0.82 && r.bottom > 0) reveal(el); });
  addEventListener("scroll", sweep, { passive: true });

  let active = false, raf = 0;
  const tick = () => {
    raf = 0; if (!active) return;
    const sr = sec.getBoundingClientRect();
    line.style.setProperty("--cw", Math.max(0, Math.min(1, (innerHeight * 0.75 - sr.top) / sr.height)).toFixed(4));
  };
  const ask = () => { if (!raf) raf = requestAnimationFrame(tick); };
  new IntersectionObserver((entries) => {
    active = entries[0].isIntersecting;
    if (active) { addEventListener("scroll", ask, { passive: true }); addEventListener("resize", ask); ask(); }
    else { removeEventListener("scroll", ask); removeEventListener("resize", ask); }
  }, { rootMargin: "10% 0px" }).observe(sec);
})();

/* Modeling, above the fold and pathways.
   Hero: the photo snaps into focus and "Modeling" drops in letter by letter (CSS keyframes); on scroll the photo sinks
   slower than the page while the title lifts away (layered parallax).
   Runway: the letters of the giant word start parted around a small, dark model standing far behind it; as you scroll
   she lights up, the letters close back in and a front copy of the word that covers her
   is wiped away from her feet up, so she steps out through the word (she herself never moves or scales). Once she
   lands, a silhouette flash fires: cut-out silhouettes flash on over and beside her and fade in place (nothing moves),
   repeating every few seconds while the section is on screen.
   Editorial: the section arrives flooded red with a white word; the flood shrinks into the red panel (red to white
   colour flip), the word turns black and its letters flip up one by one, and the model rises into the panel.
   Past Works flowers spin and bloom in as they scroll up, then sway gently while the section is on screen.
   Scroll driven, so touch works the same as a mouse. Each part runs only while its section is on screen. Nothing at all
   under reduced motion. All scroll styles are written inside requestAnimationFrame and cleared once a part has landed,
   so without JS (or without rAF) the page is the finished Figma layout. */
(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
  const $ = (s, r = document) => r.querySelector(s);
  const clamp = (v) => Math.max(0, Math.min(1, v));
  const ease = (t) => 1 - Math.pow(1 - t, 3);
  const split = (el) => {
    const t = el.textContent; el.setAttribute("aria-label", t); if (!/^H[1-6]$/.test(el.tagName)) el.setAttribute("role", "img"); el.textContent = "";
    return [...t].map((ch, i) => { const s = document.createElement("span"); s.className = "md-l"; s.textContent = ch; s.style.setProperty("--i", i); s.setAttribute("aria-hidden", "true"); el.append(s); return s; });
  };
  const parts = [];

  /* Hero */
  const hero = $(".md-hero");
  if (hero) {
    const img = $(".md-hero-img", hero), title = $(".md-title", hero), lede = $(".md-lede", hero);
    if (title) split(title);
    const arriving = document.documentElement.classList.contains("fast-arrive") || $(".fx-curtain.is-arriving");
    if (arriving) hero.style.setProperty("--md-wait", "650ms");
    hero.classList.add("md-fx-hero");
    parts.push({ sec: hero, tick() {
      const y = Math.max(0, -hero.getBoundingClientRect().top), small = innerWidth < 701;
      if (img) img.style.translate = `0 ${(y * 0.32).toFixed(1)}px`;
      if (!small) { title.style.translate = `0 ${(-y * 0.18).toFixed(1)}px`; lede.style.translate = `0 ${(-y * 0.08).toFixed(1)}px`; }
    } });
  }

  /* Silhouette shadows for a cut-out: all of them sit BEHIND her (inserted before the photo), never over her body.
     One is cast a little down and to the side and pulses; two more sit offset left and right and fade one after the
     other, all at half strength. While the section is on screen they drift a touch with scroll (--sx/--sy). */
  const strobe = (cut, flash, ghosts) => {
    const mk = (c, cls) => {
      const e = document.createElement("span");
      e.className = "abs md-echo " + cls; e.setAttribute("aria-hidden", "true");
      e.setAttribute("style", cut.getAttribute("style"));
      e.style.setProperty("--m", `url("${cut.currentSrc || cut.src}")`);
      e.style.setProperty("--c", c);
      return e;
    };
    const top = mk(flash, "md-flash");
    top.style.setProperty("--ex", "2.5%"); top.style.setProperty("--ey", "1.5%");
    const backs = ghosts.map(([c, gx, t]) => {
      const b = mk(c, "md-ghost");
      b.style.setProperty("--ex", gx); b.style.setProperty("--ey", "-1%"); b.style.setProperty("--t", t + "ms");
      return b;
    });
    let added = false, timer = 0;
    const fire = () => {
      if (!added) { backs.forEach((b) => cut.before(b)); cut.before(top); added = true; }
      [top, ...backs].forEach((e) => { e.classList.remove("is-on"); void e.offsetWidth; e.classList.add("is-on"); });
    };
    return {
      // flashes once when she lands, then the shadows stay put (no repeat); scrolling back up resets them
      start() { if (timer) return; fire(); timer = 1; },
      stop() { if (!timer) return; timer = 0; [top, ...backs].forEach((e) => e.classList.remove("is-on")); },
      // scroll drift: s is about -1..1 (section centre above/below the viewport centre)
      drift(sec, s) { sec.style.setProperty("--sx", (s * 1.2).toFixed(2) + "%"); sec.style.setProperty("--sy", (s * -1.5).toFixed(2) + "%"); },
      get on() { return !!timer; },
    };
  };

  /* Runway */
  const run = $(".md-runway");
  if (run) {
    const word = $(".md-word", run), cut = $(".md-cut", run);
    const letters = split(word);
    const front = word.cloneNode(true); front.classList.add("md-word-front"); front.removeAttribute("aria-label"); front.removeAttribute("role"); front.setAttribute("aria-hidden", "true");
    const fl = [...front.children];
    const pose = strobe(cut, "#a60000", [["#a60000", "-4%", 60], ["#d9d9d9", "4%", 200]]); // dark section: red shadow, red + grey behind
    let inserted = false, done = false;
    parts.push({ sec: run, tick() {
      const vh = innerHeight, r = run.getBoundingClientRect(), W = r.width;
      const p = clamp((vh * 0.95 - r.top) / (vh * 0.85)), e = ease(p), k = 1 - e;
      if (p >= 1) {
        if (!done) {
          done = true;
          [...letters, ...fl].forEach((l) => (l.style.transform = ""));
          cut.style.filter = "";
          front.style.clipPath = "inset(0 0 100% 0)";
        }
        if (!pose.on) pose.start();
        pose.drift(run, Math.max(-1, Math.min(1, (r.top + r.height / 2 - vh / 2) / vh)));
        return;
      }
      done = false; pose.stop();
      if (!inserted) { cut.after(front); inserted = true; }
      const mx = cut.offsetLeft + cut.offsetWidth / 2, lh = word.offsetHeight;
      letters.forEach((l, i) => {
        const cx = word.offsetLeft + l.offsetLeft + l.offsetWidth / 2;
        const dx = (cx - mx) * 0.55 * k + Math.sign(cx - mx) * W * 0.06 * k;
        const dy = (i % 2 ? 1 : -1) * (0.12 + (i % 3) * 0.06) * lh * k;
        const t = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) rotate(${((i % 2 ? 1 : -1) * 9 * k).toFixed(2)}deg)`;
        l.style.transform = t; fl[i].style.transform = t;
      });
      cut.style.filter = `brightness(${(0.25 + 0.75 * e).toFixed(3)})`;
      front.style.clipPath = `inset(0 0 ${(clamp(e / 0.75) * 100).toFixed(2)}% 0)`;
    }, out() { pose.stop(); } });
  }

  /* Editorial */
  const ed = $(".md-editorial");
  if (ed) {
    const word = $(".md-word", ed), cut = $(".md-cut", ed), red = $(".md-red", ed);
    const letters = split(word), n = letters.length;
    const flood = document.createElement("span"); flood.className = "md-flood"; flood.setAttribute("aria-hidden", "true");
    const pose = strobe(cut, "#000000", [["#000000", "-5%", 60], ["#a60000", "5%", 200]]); // black shadow, black + red behind
    // the red panel, as insets of the 1440 x 1090 art board
    const R = { t: 147 / 1090 * 100, r: (1440 - 745 - 528) / 1440 * 100, b: (1090 - 147 - 760) / 1090 * 100, l: 745 / 1440 * 100 };
    let inserted = false, done = false;
    parts.push({ sec: ed, tick() {
      const vh = innerHeight, r = ed.getBoundingClientRect();
      const p = clamp((vh * 0.98 - r.top) / (vh * 0.8));
      if (p >= 1) {
        if (!done) {
          done = true;
          letters.forEach((l) => { l.style.transform = l.style.opacity = ""; });
          word.style.color = ""; cut.style.clipPath = "";
          flood.remove(); inserted = false;
        }
        if (!pose.on) pose.start();
        pose.drift(ed, Math.max(-1, Math.min(1, (r.top + r.height / 2 - vh / 2) / vh)));
        return;
      }
      done = false; pose.stop();
      if (!inserted) { red.after(flood); inserted = true; }
      const t = clamp((p - 0.05) / 0.9), f = t * t * (3 - 2 * t); // holds the flood, then shrinks it
      flood.style.clipPath = `inset(${(R.t * f).toFixed(2)}% ${(R.r * f).toFixed(2)}% ${(R.b * f).toFixed(2)}% ${(R.l * f).toFixed(2)}%)`;
      word.style.color = `color-mix(in srgb, #ffffff ${((1 - clamp((f - 0.45) / 0.35)) * 100).toFixed(1)}%, #000000)`;
      letters.forEach((l, i) => {
        const q = ease(clamp((p - 0.08 - i * 0.055) / 0.38)), kq = 1 - q;
        l.style.transform = `perspective(700px) translateY(${(kq * 45).toFixed(1)}%) rotateX(${(kq * -100).toFixed(1)}deg)`;
        l.style.opacity = clamp(q * 2.5).toFixed(3);
      });
      const e = ease(clamp((p - 0.12) / 0.8));
      cut.style.clipPath = `inset(${((1 - e) * 100).toFixed(2)}% 0 0 0)`;
    }, out() { pose.stop(); } });
  }

  /* Flowers */
  const works = $(".md-works");
  if (works) {
    const flowers = [...works.querySelectorAll(".md-flower")].map((el, i) => ({ el, dir: i % 2 ? 1 : -1, done: false }));
    parts.push({ sec: works, in() { works.classList.add("md-live"); }, out() { works.classList.remove("md-live"); }, tick() {
      const vh = innerHeight;
      flowers.forEach((f) => {
        const top = f.el.getBoundingClientRect().top;
        const e = ease(clamp((vh * 1.02 - top) / (vh * 0.6)));
        if (e >= 1) {
          if (!f.done) { f.done = true; f.el.style.rotate = f.el.style.scale = f.el.style.opacity = ""; f.el.classList.add("is-bloomed"); }
          return;
        }
        if (f.done && e > 0.9) return;
        f.done = false; f.el.classList.remove("is-bloomed");
        f.el.style.rotate = `${(f.dir * -200 * (1 - e)).toFixed(1)}deg`;
        f.el.style.scale = (0.15 + 0.85 * e).toFixed(4);
        f.el.style.opacity = clamp(e * 1.6).toFixed(3);
      });
    } });
  }

  /* One scroll loop for every visible part */
  const live = new Set();
  let raf = 0;
  const frame = () => { raf = 0; live.forEach((pt) => pt.tick()); };
  const ask = () => { if (!raf && live.size) raf = requestAnimationFrame(frame); };
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      const pt = parts.find((x) => x.sec === en.target);
      if (en.isIntersecting) { live.add(pt); pt.in && pt.in(); }
      else { live.delete(pt); pt.out && pt.out(); }
    });
    ask();
  }, { rootMargin: "15% 0px" });
  parts.forEach((pt) => io.observe(pt.sec));
  addEventListener("scroll", ask, { passive: true });
  addEventListener("resize", ask);
})();

/* Editorial pathway copy: the big italic lines rise out of a mask one after another, the body lines and red dashes
   follow, then the corner marks around "the frame." are pushed outward and keep breathing gently while on screen.
   The hidden start state is set only here, so without JS the copy is simply there. */
(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
  const box = document.querySelector(".md-ed-path");
  if (!box) return;
  const lines = [...box.querySelectorAll(".md-ln")];
  lines.forEach((l, i) => l.style.setProperty("--li", i));
  const r0 = box.getBoundingClientRect();
  if (r0.top < innerHeight * 0.88 && r0.bottom > 0) { box.classList.add("md-lines", "is-in", "is-done", "is-live"); return; }
  box.classList.add("md-lines");
  let shown = false;
  const show = () => {
    if (shown) return; shown = true; box.classList.add("is-in");
    setTimeout(() => box.classList.add("is-done"), lines.length * 120 + 1300);
  };
  new IntersectionObserver((en) => {
    if (en[0].isIntersecting) { show(); box.classList.add("is-live"); } else box.classList.remove("is-live");
  }, { rootMargin: "0px 0px -14% 0px" }).observe(box);
  const check = () => {
    const r = box.getBoundingClientRect();
    if (r.top < innerHeight * 0.86 && r.bottom > 0) { show(); box.classList.add("is-live"); removeEventListener("scroll", check); }
  };
  addEventListener("scroll", check, { passive: true });
})();
