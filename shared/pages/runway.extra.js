/* Bring up the aisle lights once, when enough of the runway is in view. */
(() => {
  const reel = document.querySelector(".rw-reel");
  if (!reel || !("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const cue = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    reel.classList.add("rw-lights-on");
    cue.disconnect();
  }, { threshold: 0.3 });
  cue.observe(reel);
})();
