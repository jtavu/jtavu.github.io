/* Scroll and entrance motion for the Hi Fi pages (Graphic Design, Marketing, Professional Development, Sustainability, Runway).
   Targets existing markup by selector, so the page HTML stays as built from Figma. */
(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const root = document.documentElement;
  root.classList.add("mo");
  const $ = (s, el = document) => [...el.querySelectorAll(s)];
  const tag = (sel, type, opts = {}) => $(sel).forEach((el, i) => {
    el.dataset.mo = type;
    if (opts.stagger) el.style.setProperty("--d", (opts.base || 0) + i * opts.stagger + "ms");
    else if (opts.d != null) el.style.setProperty("--d", opts.d + "ms");
    if (opts.rot) el.style.setProperty("--rot", opts.rot(i) + "deg");
    if (opts.now) el.dataset.moNow = "";
  });
  // split text into words that rise one after another
  const words = (sel, d = 0, now = false) => $(sel).forEach((el) => {
    let k = 0;
    const walk = (node) => [...node.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach((w) => {
          if (!w) return;
          if (/^\s+$/.test(w)) { frag.append(w); return; }
          const o = document.createElement("span"), i = document.createElement("span");
          o.className = "mo-w"; i.textContent = w; o.style.setProperty("--k", k++); o.append(i); frag.append(o);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1 && n.tagName !== "BR") walk(n);
    });
    walk(el);
    el.dataset.moWords = "";
    el.style.setProperty("--d", d + "ms");
    if (now) el.dataset.moNow = "";
  });

  const page = location.pathname.replace(/\.html$/, "").replace(/\/$/, "");
  const parallax = []; // [el, speed]
  const par = (sel, speed) => $(sel).forEach((el) => parallax.push([el, speed]));

  if (page.endsWith("/graphic-design")) {
    // hero spotlights and the title flicker live in signature.js
    words(".gd-lede", 900, true);
    tag(".gd-hero .credit", "rise", { now: true, d: 1400 });
    tag('img[src*="gd-collage"]', "pop", { rot: () => -3 });
    par('img[src*="gd-collage"]', -0.06);
    // sweater photo and the staircase text are driven by signature.js (slit-scan)
    $(".gd-grid img.abs").forEach((el, i) => el.style.setProperty("--hrot", (i % 2 ? -1.5 : 1.5) + "deg"));
    tag(".gd-grid img.abs", "pop", { stagger: 70, rot: (i) => [-6, 4, -3, 5, -4, 3, -5, 6][i % 8] });
  }

  if (page.endsWith("/marketing")) {
    tag('img[src*="mk-hello2"]', "slap", { now: true, d: 200, rot: () => -14 });
    tag('img[src*="mk-hello1"]', "slap", { now: true, d: 360, rot: () => 10 });
    tag('img[src*="mk-lying"]', "from-right", { now: true, d: 650 });
    words(".mk-copy h1", 250, true);
    tag(".mk-copy > p", "rise", { now: true, stagger: 120, base: 700 });
    $(".mk-words .word").forEach((w) => w.classList.add("mo-scrub"));
    tag(".mk-tag", "slap", { rot: () => -30 });
    if (document.querySelector(".mk-pin") && matchMedia("(min-width: 701px)").matches) $(".mk-tag").forEach((t) => t.dataset.moPinned = "");
    par('img[src*="mk-big"]', -0.08);
    par('img[src*="mk-small2"]', 0.06);
    par('img[src*="mk-small1"]', -0.12);
  }

  if (page.endsWith("/professional-development")) {
    tag('img[src*="pd-a"]', "zoom", { now: true });
    tag('img[src*="pd-b"]', "clip-down", { now: true, d: 300 });
    tag('img[src*="pd-stencil2"]', "rise", { now: true, d: 900 });
    words(".pd-title", 500, true);
    tag(".pd-hero .credit", "rise", { now: true, d: 1300 });
    words(".pd-body h2", 0);
    tag(".pd-body > p", "rise", { d: 200 });
    tag(".pd-grid li", "rise", { stagger: 90 });
    // cards tilt toward the cursor
    $(".pd-grid li").forEach((li) => {
      li.addEventListener("pointermove", (e) => {
        const r = li.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        li.style.transform = `perspective(800px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg) translateY(-4px)`;
      });
      li.addEventListener("pointerleave", () => { li.style.transform = ""; });
    });
  }

  if (page.endsWith("/sustainability")) {
    ["su-f", "su-amp", "su-s", "su-t"].forEach((n, i) =>
      tag(`img[src*="${n}"]`, "drop", { now: true, d: 150 + i * 160, rot: () => [-9, 7, -6, 10][i] }));
    par('img[src*="su-f"]', -0.05); par('img[src*="su-amp"]', 0.04); par('img[src*="su-s"]', -0.08); par('img[src*="su-t"]', 0.06);
    words(".su-title", 900, true);
    tag(".su-stack", "pop", { rot: () => 6 });
    words(".su-copy", 200);
  }

  if (page.endsWith("/runway")) {
    tag('.rw-hero img[src*="rw-hero"]', "zoom", { now: true });
    tag(".rw-logo", "wipe", { now: true, d: 400 });
    words(".rw-title", 800, true);
    tag(".rw-split:not(.rw-night) .rw-photo", "clip");
    tag(".rw-kicker, .rw-season, .rw-actions, .rw-go", "rise", { stagger: 120 });
    tag(".rw-sheet img", "pop", { stagger: 110, base: 300, rot: (i) => [-3, 2, -2][i % 3] });
    tag(".rw-reel .rw-photo", "zoom");
    words(".rw-date", 100);
    tag(".rw-night:not(.rw-reel) .rw-photo", "clip-down");
    tag(".rw-night .rw-small, .rw-night .rw-h2", "rise", { stagger: 100 });
    tag(".rw-table tr", "rise", { stagger: 70, base: 200 });
    tag(".rw-btn-black", "rise", { d: 500 });
    par(".rw-night:not(.rw-reel) .rw-photo", -0.05);
    // ticket buttons lean toward the cursor
    $(".rw-btn").forEach((b) => {
      b.addEventListener("pointermove", (e) => { const r = b.getBoundingClientRect(); b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .12}px, ${(e.clientY - r.top - r.height / 2) * .2}px)`; });
      b.addEventListener("pointerleave", () => { b.style.transform = ""; });
    });
  }

  // reveal on scroll (or right away for above-the-fold items). One cheap check runs on every scroll.
  const targets = $("[data-mo], [data-mo-words]");
  const show = (el) => el.classList.add("is-in");
  const scrub = $(".mo-scrub");
  const wait = document.querySelector(".fx-curtain.is-arriving") || root.classList.contains("fast-arrive") ? 650 : 0;
  let pending = targets.filter((el) => !el.hasAttribute("data-mo-now") && !el.hasAttribute("data-mo-pinned"));
  targets.filter((el) => el.hasAttribute("data-mo-now")).forEach((el) => setTimeout(() => show(el), wait));
  const check = () => {
    const vh = innerHeight;
    pending = pending.filter((el) => {
      const r = el.getBoundingClientRect();
      if (r.top < vh * 0.88) { show(el); return false; }  // includes anything already scrolled past
      return true;
    });
    if (innerWidth > 700) parallax.forEach(([el, s]) => {
      const r = el.parentElement.getBoundingClientRect();
      el.style.translate = `0 ${((r.top + r.height / 2 - vh / 2) * s).toFixed(1)}px`;
    });
    scrub.forEach((w) => w.classList.toggle("is-on", w.getBoundingClientRect().top < vh * 0.78));
  };
  // Marketing pin: the words light up in order as the pinned section is scrolled through
  const mkPin = document.querySelector(".mk-pin");
  const mkWords = mkPin ? $(".mk-words .word", mkPin) : [];
  const mkTag = mkPin && mkPin.querySelector(".mk-tag");
  // Professional Development pin: horizontal travel of the flyer strip
  const pdPin = document.querySelector(".pd-pin");
  const pdTrack = pdPin && pdPin.querySelector(".pd-track");
  const wide = matchMedia("(min-width: 701px)");
  const sizePd = () => {
    if (!pdPin) return;
    if (!wide.matches) { pdPin.style.height = ""; pdTrack.style.transform = ""; return; }
    const travel = Math.max(0, pdTrack.scrollWidth - pdPin.querySelector(".pd-sticky").clientWidth + 98);
    pdPin.style.height = innerHeight + travel + "px";
    pdPin.dataset.travel = travel;
  };
  const pins = () => {
    const vh = innerHeight;
    if (mkPin && wide.matches) {
      const r = mkPin.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - vh)));
      mkPin.style.setProperty("--mkp", p.toFixed(3));
      mkWords.forEach((w, i) => w.classList.toggle("is-on", p > (i + 0.4) / (mkWords.length + 1)));
      if (mkTag && p > 0.88) mkTag.classList.add("is-in");
    }
    if (pdPin && wide.matches) {
      const r = pdPin.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - vh)));
      pdTrack.style.transform = `translateX(${(-p * (+pdPin.dataset.travel || 0)).toFixed(1)}px)`;
    }
  };
  if (mkPin) { scrub.length = 0; mkWords.forEach((w) => w.classList.add("mo-scrub")); }
  sizePd();
  addEventListener("resize", () => { sizePd(); pins(); });
  addEventListener("load", () => { sizePd(); pins(); });
  addEventListener("scroll", pins, { passive: true });
  if (mkPin && !wide.matches) mkWords.forEach((w) => scrub.push(w));
  window.__moCheck = () => { check(); pins(); };
  addEventListener("scroll", check, { passive: true });
  addEventListener("resize", check);
  setTimeout(check, 30);
})();
