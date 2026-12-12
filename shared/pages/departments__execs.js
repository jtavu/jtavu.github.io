/* Execs (v6). Fits MEET THE / EXECS edge to edge, slides the lines in, drifts them sideways on scroll,
   and fires the shutter on each portrait as it scrolls in. Under reduced motion only the fitting runs. */
(() => {
  const hero = document.querySelector(".ex-hero");
  if (!hero) return;
  const root = document.documentElement;
  const $ = (s, el = document) => [...el.querySelectorAll(s)];

  // ---- fit each word to its line (font size stored as --k in cqw, so it keeps scaling with the page) ----
  const fit = () => {
    const W = hero.clientWidth;
    if (!W) return;
    $(".ex-line", hero).forEach((line) => {
      const word = line.querySelector(".ex-fit");
      const target = line.clientWidth;
      if (!target) return;
      word.style.fontSize = "100px";
      const w = word.scrollWidth;
      word.style.fontSize = "";
      if (w) word.style.setProperty("--k", (100 * target / w / W * 100).toFixed(3));
    });
    // on desktop the whole cover (title, line and the big 32) has to fit in one screen, so shrink the type if it runs over
    if (innerWidth > 700) {
      const over = hero.offsetHeight - innerHeight;
      const t = hero.querySelector(".ex-title");
      if (over > 0 && t) {
        const s = Math.max(0.6, 1 - over / t.offsetHeight);
        $(".ex-fit", hero).forEach((wd) => wd.style.setProperty("--k", (parseFloat(getComputedStyle(wd).getPropertyValue("--k")) * s).toFixed(3)));
      }
    }
  };
  fit();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
  addEventListener("load", fit);
  let rt = 0;
  addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(fit, 120); });

  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  root.classList.add("exfx");
  const title = hero.querySelector(".ex-title");
  void hero.offsetHeight;
  setTimeout(() => title.classList.add("ex-in"), 80);
  setTimeout(() => hero.classList.add("ex-flash"), 1250);
  title.addEventListener("mouseenter", () => {
    hero.classList.remove("ex-flash"); void title.offsetWidth; hero.classList.add("ex-flash");
  });

  // ---- scroll: the title lines drift apart a touch; each team fades up once as it comes in ----
  const sides = $(".ex-group");
  const fill = () => {
    const vh = innerHeight;
    sides.forEach((g) => {
      const r = g.getBoundingClientRect();
      if (r.bottom < -200 || r.top > vh + 200) return;
      const f = Math.min(1, Math.max(0, (vh * 0.75 - r.top) / Math.max(1, r.height * 0.85)));
      g.style.setProperty("--f", f.toFixed(3));
    });
  };
  let groups = $(".ex-group");
  const tick = () => {
    const h = hero.offsetHeight || 1;
    hero.style.setProperty("--p", Math.min(1, Math.max(0, scrollY / h)).toFixed(4));
    fill();
    if (!groups.length) return;
    const vh = innerHeight;
    groups = groups.filter((g) => {
      const r = g.getBoundingClientRect();
      if (r.top < vh * 0.88) { g.classList.add("is-in"); return false; }
      return true;
    });
  };
  let raf = 0;
  addEventListener("scroll", () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; tick(); }); }, { passive: true });
  tick();
  setTimeout(tick, 400);
})();
