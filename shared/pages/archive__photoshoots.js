/* Past Photoshoots signature: instant film developing. Prints start pale and milky and develop when at least
   a fifth of them is on screen. Tap/click a print and it goes pale and develops again (the photo itself never moves).
   Uses a scroll check (no IntersectionObserver) so fast jumps never leave a print undeveloped. Off under reduced motion. */
(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const prints = [...document.querySelectorAll(".ar-ps .ar-ph")];
  if (!prints.length) return;
  document.documentElement.classList.add("ar-dev");
  let pending = prints.slice();

  const check = () => {
    if (!pending.length) return;
    const vh = innerHeight;
    let k = 0;
    pending = pending.filter((p) => {
      const r = p.getBoundingClientRect();
      const seen = Math.min(r.bottom, vh) - Math.max(r.top, 0);
      if (r.height && seen > Math.min(r.height, vh) / 5) {
        p.style.setProperty("--dd", (k++ * 180) + "ms");
        p.classList.add("is-dev");
        return false;
      }
      return true;
    });
  };

  prints.forEach((p) => {
    p.addEventListener("click", () => {
      if (!p.classList.contains("is-dev")) return;
      p.style.setProperty("--dd", "250ms");
      p.classList.add("is-redo");
      void p.offsetWidth;
      p.classList.remove("is-redo");
    });
  });

  addEventListener("scroll", check, { passive: true });
  addEventListener("resize", check);
  addEventListener("load", check);
  // after the page transition curtain lifts
  setTimeout(check, 120); setTimeout(check, 700);
  check();
})();
