/* Archive overview signature: slide projector. The two hero photos sit in a projector tray; while the hero is on
   screen the lamp flickers and every few seconds the next slide drops in with a carousel "clack".
   Tap the photo (or use the button) to advance / pause. Nothing runs under reduced motion; without JS the Figma photo shows. */
(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const art = document.querySelector(".ar-projector");
  if (!art) return;
  const slides = [...art.querySelectorAll(".ar-slide")].reverse(); // top (Figma) photo first
  if (slides.length < 2) return;
  const hero = art.closest(".stage");
  let cur = 0, timer = 0, paused = false, inView = false;

  art.classList.add("ar-proj");
  slides.forEach((s, i) => s.classList.toggle("is-on", i === 0));

  const dots = document.createElement("div");
  dots.className = "ar-dots"; dots.setAttribute("aria-hidden", "true");
  dots.innerHTML = slides.map((_, i) => `<i class="${i ? "" : "on"}"></i>`).join("");
  const btn = document.createElement("button");
  btn.type = "button"; btn.className = "ar-pp";
  const icon = () => {
    btn.setAttribute("aria-label", paused ? "Play slideshow" : "Pause slideshow");
    btn.innerHTML = paused ? '<svg viewBox="0 0 14 14"><path d="M3 1.5v11l9-5.5z"/></svg>'
                           : '<svg viewBox="0 0 14 14"><path d="M3 1.5h3v11H3zM8 1.5h3v11H8z"/></svg>';
  };
  icon();
  hero.append(dots, btn);

  const show = (n) => {
    const prev = slides[cur];
    cur = (n + slides.length) % slides.length;
    prev.classList.remove("is-on"); prev.classList.add("is-out");
    setTimeout(() => prev.classList.remove("is-out"), 600);
    slides[cur].classList.add("is-on");
    [...dots.children].forEach((d, i) => d.classList.toggle("on", i === cur));
    art.classList.remove("ar-clack"); void art.offsetWidth; art.classList.add("ar-clack");
  };
  const stop = () => { clearInterval(timer); timer = 0; };
  const run = () => {
    stop();
    art.classList.toggle("ar-live", inView);
    if (inView && !paused && !document.hidden) timer = setInterval(() => show(cur + 1), 5200);
  };

  btn.addEventListener("click", () => { paused = !paused; icon(); run(); });
  art.addEventListener("click", () => { show(cur + 1); run(); });
  document.addEventListener("visibilitychange", run);
  const check = () => {
    const r = hero.getBoundingClientRect();
    const v = r.bottom > 80 && r.top < innerHeight - 80;
    if (v !== inView) { inView = v; run(); }
  };
  addEventListener("scroll", check, { passive: true });
  addEventListener("resize", check);
  check();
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
