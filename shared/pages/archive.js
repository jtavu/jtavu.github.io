/* Archive overview signature: sideways pan. Desktop (fine pointer, wide): the hero pins and scroll progress --p moves
   the strip and the giant words. Touch / narrow / reduced motion: native swipe strip with arrow buttons. */
(() => {
  const pan = document.querySelector(".ar-pan");
  if (!pan) return;
  const track = pan.querySelector(".ar-pan-track"), slides = [...pan.querySelectorAll(".ar-sl")];
  const n = slides.length, count = pan.querySelector(".ar-pan-count b");
  pan.style.setProperty("--n", n);
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const swipeMode = () => still || matchMedia("(hover: none), (max-width: 800px)").matches;
  let swipe = swipeMode(), cur = 0;
  const setCount = (k) => { if (k !== cur) { cur = k; if (count) count.textContent = String(k + 1).padStart(2, "0"); } };

  const apply = () => {
    swipe = swipeMode();
    pan.classList.toggle("ar-swipe", swipe);
    if (swipe) { pan.style.setProperty("--p", 0); syncSwipe(); } else frame();
  };
  const frame = () => {
    if (swipe) return;
    const r = pan.getBoundingClientRect(), span = r.height - innerHeight;
    const p = Math.min(1, Math.max(0, -r.top / span));
    pan.style.setProperty("--p", p.toFixed(4));
    setCount(Math.round(p * (n - 1)));
  };
  const syncSwipe = () => {
    if (!swipe) return;
    const k = Math.round(track.scrollLeft / track.clientWidth);
    setCount(Math.max(0, Math.min(n - 1, k)));
    // in swipe mode the giant word still drifts a little with the swipe
    slides.forEach((s, i) => s.querySelector(".ar-sl-word").style.transform =
      still ? "" : `translate(${(track.scrollLeft / track.clientWidth - i) * -30}%, -50%)`);
  };
  const go = (d) => {
    const k = Math.max(0, Math.min(n - 1, cur + d));
    if (swipe) { track.scrollTo({ left: k * track.clientWidth, behavior: still ? "auto" : "smooth" }); return; }
    const top = pan.getBoundingClientRect().top + scrollY, span = pan.offsetHeight - innerHeight;
    scrollTo({ top: top + span * (k / (n - 1)), behavior: "smooth" });
  };
  pan.querySelectorAll(".ar-pan-btn").forEach((b) => b.addEventListener("click", () => go(+b.dataset.d)));
  pan.addEventListener("keydown", (e) => { if (e.key === "ArrowRight") go(1); if (e.key === "ArrowLeft") go(-1); });
  let q = false;
  addEventListener("scroll", () => { if (!q) { q = true; requestAnimationFrame(() => { q = false; frame(); }); } }, { passive: true });
  track.addEventListener("scroll", () => requestAnimationFrame(syncSwipe), { passive: true });
  addEventListener("resize", apply);
  apply();
})();
/* Film reel between the sections: duplicated so it loops seamlessly; runs only while on screen. */
(() => {
  const reel = document.querySelector(".ar-reel");
  if (!reel || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const track = reel.querySelector(".ar-reel-track");
  track.innerHTML += track.innerHTML;
  reel.classList.add("is-run", "is-paused");
  new IntersectionObserver(([e]) => reel.classList.toggle("is-paused", !e.isIntersecting)).observe(reel);
})();
