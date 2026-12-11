/* Design department motion.
   Hero: the portrait unfolds like pleated fabric, a soft sheen passes over it, the title rises letter by letter
   and a red running stitch is sewn under it.
   Signature (Look 01, "From sketch to silhouette."): the look is made in front of you, slowly. A chalk sketch of
   the photo appears on a tailor's board, the toile falls in, fitting marks are chalked on, then it dissolves into
   the finished photo, while Sketch / Drape / Fit / Finish light up in turn.
   Without JS, or with reduced motion, everything simply shows. */
(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (!("IntersectionObserver" in window)) return;
  const root = document.documentElement;
  root.classList.add("ds-js");
  const el = (tag, cls, parent) => { const n = document.createElement(tag); if (cls) n.className = cls; n.setAttribute("aria-hidden", "true"); if (parent) parent.append(n); return n; };
  const clamp = (v) => Math.min(1, Math.max(0, v));
  const ss = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
  const loaded = (img) => (img.complete && img.naturalWidth ? Promise.resolve() : new Promise((res, rej) => {
    img.addEventListener("load", res, { once: true }); img.addEventListener("error", rej, { once: true });
  }));
  const live = (node, target = node) => new IntersectionObserver((es) => es.forEach((e) => target.classList.toggle("is-live", e.isIntersecting))).observe(node);

  /* ---------- hero ---------- */
  const hero = document.querySelector(".ds-hero");
  if (hero) {
    const wait = document.querySelector(".fx-curtain.is-arriving") || root.classList.contains("fast-arrive") ? 650 : 0;
    const face = hero.querySelector(".ds-face"), title = hero.querySelector(".ds-title");
    live(hero);

    if (title && !title.querySelector(".ds-l")) {
      const text = title.textContent.trim();
      title.setAttribute("aria-label", text);
      title.textContent = "";
      [...text].forEach((ch, k) => { const s = el("span", "ds-l", title); s.textContent = ch; s.style.setProperty("--k", k); });
      title.style.setProperty("--ld", wait + 350 + "ms");
      el("span", "ds-stitch", title).style.setProperty("--sd", wait + 1000 + "ms");
    }

    if (face) {
      hero.classList.add("is-pleating"); // hide the portrait until its pleats are ready
      let done = false;
      const finish = () => { if (done) return; done = true; hero.classList.remove("is-pleating"); hero.querySelectorAll(".ds-pleats").forEach((n) => n.remove()); };
      const giveUp = setTimeout(finish, 3000); // slow or failed image: just show it
      loaded(face).then(() => {
        if (done) return;
        clearTimeout(giveUp);
        const N = innerWidth > 700 ? 9 : 6, src = face.currentSrc || face.src;
        const pleats = el("div", "abs ds-pleats"); pleats.style.cssText = face.style.cssText;
        for (let i = 0; i < N; i++) {
          const s = el("span", "ds-pleat", pleats);
          s.style.cssText = `left:${(i * 100 / N).toFixed(3)}%;width:calc(${(100 / N).toFixed(3)}% + 1px);background-image:url("${src}");background-size:${N * 100}% 100%;background-position:${(i * 100 / (N - 1)).toFixed(3)}% 0;--pd:${wait + 100 + i * 80}ms`;
        }
        face.after(pleats);
        const total = wait + 100 + (N - 1) * 80 + 1500;
        setTimeout(finish, total + 80);
        const sheen = el("div", "abs ds-sheen"); sheen.style.cssText = face.style.cssText;
        sheen.style.setProperty("--sd", total - 500 + "ms");
        pleats.after(sheen);
        setTimeout(() => sheen.remove(), total + 1700);
      }, finish);
    }
  }

  const band = document.querySelector(".ds-band");
  if (band) live(band);

  /* ---------- Look 01: sketch -> drape -> fit -> finish ---------- */
  const look = document.querySelector(".ds-look");
  const box = look && look.querySelector(".ds-sketch");
  const photo = box && box.querySelector(".ds-photo");
  if (!photo) return;

  // seconds on the look's own clock (it only runs while the look is on screen)
  const T = { sketch: [.05, 1.6], drape: [1.8, 1.5], fit: [3.4, 1.1], finish: [4.6, 1.4], end: 6.2 };
  const stageAt = (t) => (t < 3.8 ? 0 : t < 6.5 ? 1 : t < 8.9 ? 2 : 3);
  const tiles = [...look.querySelectorAll(".ds-tiles li")];
  let make, tl, mark, words = [], built = false, covered = false, started = false, finished = false;
  let near = false, inView = false, running = false, clock = 0, last = 0, stage = -1;

  const build = () => {
    const src = photo.currentSrc || photo.src;
    const pic = (parent) => { const i = el("img", "", parent); i.alt = ""; i.decoding = "async"; i.src = src; return i; };
    make = el("div", "ds-make");
    el("div", "ds-layer ds-board", make);
    const chalk = el("div", "ds-layer ds-chalk", make); pic(chalk); pic(chalk);
    pic(el("div", "ds-layer ds-toile", make));
    const fit = el("div", "ds-layer ds-fit", make);
    fit.innerHTML = `<svg viewBox="0 0 749 1123" preserveAspectRatio="none" width="100%" height="100%">
      <path class="ds-grain" d="M452 452V1082"/>
      <path class="ds-ln" pathLength="1" d="M352 432H522"/><path class="ds-tick" d="M352 420v24M522 420v24"/>
      <path class="ds-ln" pathLength="1" d="M700 436V1098"/><path class="ds-tick" d="M688 436h24M688 1098h24"/>
      <path class="ds-ln" pathLength="1" d="M318 1104H668"/><path class="ds-tick" d="M318 1092v24M668 1092v24"/>
      <g class="ds-pin"><line x1="336" y1="436" x2="372" y2="424"/><circle cx="334" cy="437" r="6"/></g>
      <g class="ds-pin"><line x1="596" y1="552" x2="566" y2="532"/><circle cx="598" cy="553" r="6"/></g>
      <g class="ds-pin"><line x1="388" y1="300" x2="420" y2="316"/><circle cx="386" cy="299" r="6"/></g>
    </svg>`;
    photo.after(make);
    tl = el("div", "ds-tl", box);
    mark = el("span", "ds-tl-mark", el("div", "ds-tl-tape", tl));
    const row = el("div", "ds-tl-words", tl);
    words = ["Sketch", "Drape", "Fit", "Finish"].map((w) => { const s = el("span", "", row); s.textContent = w; return s; });
    built = true;
  };

  const setStage = (n) => {
    if (n === stage) return; stage = n;
    [tiles, words].forEach((list) => list.forEach((node, i) => { node.classList.toggle("is-on", i === n); node.classList.toggle("is-done", i < n); }));
  };

  const render = (t) => {
    const s = make.style, fv = ss((t - T.fit[0]) / T.fit[1]);
    s.setProperty("--rv", ss((t - T.sketch[0]) / T.sketch[1]).toFixed(4));
    s.setProperty("--dv", ss((t - T.drape[0]) / T.drape[1]).toFixed(4));
    s.setProperty("--fv", fv.toFixed(4));
    s.setProperty("--pv", ss((fv - .55) / .45).toFixed(3));
    s.setProperty("--nv", ss((t - T.finish[0]) / T.finish[1]).toFixed(4));
    mark.style.left = (clamp(t / (T.finish[0] + T.finish[1])) * 100).toFixed(2) + "%";
    setStage(stageAt(t));
  };

  // keep the progress strip inside the part of the photo that is on screen
  const place = () => {
    const r = box.getBoundingClientRect(), h = tl.offsetHeight;
    const y = Math.max(0, Math.min(Math.min(innerHeight, r.bottom) - r.top - h - 22, r.height - h - 44));
    tl.style.transform = `translateY(${y.toFixed(1)}px)`;
  };

  const frame = (now) => {
    running = false;
    if (finished || !built) return;
    if (!covered) { covered = true; make.classList.add("is-on"); look.classList.add("is-making"); render(0); }
    if (started && inView) {
      clock += Math.min(50, now - (last || now)) / 1000; last = now;
      render(clock); place();
      if (clock >= T.end) {
        finished = true; make.remove(); tl.classList.remove("is-on"); look.classList.remove("is-making");
        setTimeout(() => tl.remove(), 1100);
        return;
      }
      running = true; requestAnimationFrame(frame);
    } else last = 0;
  };
  const kick = () => { if (!running && built && !finished) { running = true; requestAnimationFrame(frame); } };

  const fixed = (location.hash.match(/^#ds-at=([\d.]+)$/) || [])[1]; // preview one moment of the sequence, e.g. #ds-at=5
  if (fixed) {
    loaded(photo).then(() => { build(); make.classList.add("is-on"); look.classList.add("is-making"); tl.classList.add("is-on"); render(+fixed); place(); addEventListener("scroll", place, { passive: true }); }, () => {});
    return;
  }

  // build the layers shortly before the look arrives
  new IntersectionObserver((es, io) => {
    if (!es.some((e) => e.isIntersecting)) return;
    io.disconnect(); photo.loading = "eager";
    loaded(photo).then(() => {
      build(); near = true;
      // the photo may finish loading after the look is already on screen: start now instead of waiting for the next scroll threshold
      const r = box.getBoundingClientRect(), vis = Math.max(0, Math.min(innerHeight, r.bottom) - Math.max(0, r.top)) / Math.max(1, r.height);
      if (!started && vis >= .3) { started = true; tl.classList.add("is-on"); }
      kick();
    }, () => { finished = true; make && make.remove && make.remove(); look.classList.remove("is-making"); });
  }, { rootMargin: "700px 0px" }).observe(look);
  // safety: if the look is on screen and nothing has started after a few seconds, start (or reveal the photo if it never built)
  setInterval(() => {
    if (finished || started) return;
    const r = box.getBoundingClientRect();
    if (r.top < innerHeight * .7 && r.bottom > innerHeight * .3) { if (built) { started = true; tl.classList.add("is-on"); kick(); } }
  }, 1500);
  // start once a good part of the photo is on screen
  new IntersectionObserver((es) => es.forEach((e) => {
    if (built && !started && e.isIntersecting && e.intersectionRatio >= .3) { started = true; tl.classList.add("is-on"); kick(); }
  }), { threshold: [0, .3, .5] }).observe(box);
  // keep going only while some of the section is on screen
  new IntersectionObserver((es) => es.forEach((e) => { inView = e.isIntersecting; if (inView) kick(); })).observe(look);
})();
