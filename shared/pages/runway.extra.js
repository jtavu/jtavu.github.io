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

/* Runway lineup: split-flap numbers, floor-up photo reveal, glint (CSS), and a calm enlarge on click or tap. */
(() => {
  const lineup = document.querySelector(".rw-lineup");
  if (!lineup) return;
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Enlarge (works with or without motion; without JS the link opens the photo itself).
  if (typeof HTMLDialogElement === "function") {
    const box = document.createElement("dialog");
    box.className = "rw-lb";
    box.innerHTML = '<button class="rw-lb-x" type="button" aria-label="Close">&times;</button><figure tabindex="-1" autofocus><img alt="" /><figcaption></figcaption></figure>';
    document.body.append(box);
    const img = box.querySelector("img"), cap = box.querySelector("figcaption");
    box.addEventListener("click", (e) => { if (e.target === box || e.target.closest(".rw-lb-x")) box.close(); });
    lineup.addEventListener("click", (e) => {
      const link = e.target.closest(".rw-look-pic");
      if (!link || e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      const card = link.closest(".rw-look"), pic = link.querySelector("img");
      img.src = pic.currentSrc || pic.src; img.alt = pic.alt;
      cap.textContent = ["Look" + card.querySelector(".rw-look-no .rw-vh").textContent,
        card.querySelector(".rw-look-show").textContent].join("  /  ");
      box.showModal();
    });
  }

  if (still) return;
  lineup.classList.add("rw-lu-js");
  const glyphs = "0123456789";
  const letters = "FASTRUNWAYLOOK";

  // Flip one tile through a few characters and land on its own.
  const flip = (tile, steps, delay) => {
    const b = tile.querySelector("b"), end = b.textContent, pool = /\d/.test(end) ? glyphs : letters;
    let n = 0;
    const tick = () => {
      n += 1;
      b.textContent = n > steps ? end : pool[(pool.indexOf(end) + n * 3 + 1) % pool.length];
      if (b.animate) b.animate([{ transform: "rotateX(80deg)", opacity: .35 }, { transform: "none", opacity: 1 }],
        { duration: 150, easing: "cubic-bezier(.3,.7,.4,1)" });
      if (n <= steps) setTimeout(tick, 95);
    };
    setTimeout(tick, delay);
  };
  const flipAll = (root, base) => root.querySelectorAll(".rw-flap").forEach((t, k) => flip(t, 4 + k * 2, base + k * 70));

  // Reveal on scroll position (no IntersectionObserver timing quirks): read all rects, then write.
  let todo = [lineup.querySelector(".rw-lu-board"), ...lineup.querySelectorAll(".rw-look")];
  let queued = false;
  const check = () => {
    queued = false;
    const line = innerHeight * 0.88;
    const hits = todo.filter((el) => { const r = el.getBoundingClientRect(); return r.top < line && r.bottom > 0; });
    if (!hits.length) return;
    todo = todo.filter((el) => !hits.includes(el));
    hits.forEach((el, k) => {
      const wait = k * 150;
      if (el.classList.contains("rw-lu-board")) { flipAll(el, 0); return; }
      setTimeout(() => el.classList.add("is-in"), wait);
      flipAll(el.querySelector(".rw-look-no"), wait);
    });
    if (!todo.length) { removeEventListener("scroll", onScroll); removeEventListener("resize", onScroll); }
  };
  const onScroll = () => { if (!queued) { queued = true; setTimeout(check, 60); } };
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", onScroll);
  check();
})();

/* Runway opening: play the walk only in view (minimal pause icon), chase the bulbs, and pop a few small camera flashes
   around the screen like the photographers' pit. Flashes are small and brief; none under reduced motion. */
(() => {
  const stage = document.querySelector(".rw-stage");
  if (!stage) return;
  const video = stage.querySelector(".rw-walk"), btn = stage.querySelector(".rw-pp"), fl = stage.querySelector(".rw-flashes");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let userPaused = reduce, inView = false, timer = 0;
  const label = () => { btn.classList.toggle("is-paused", userPaused); btn.setAttribute("aria-label", userPaused ? "Play video" : "Pause video"); };
  const pop = () => {
    if (!inView || document.hidden) return;
    const r = stage.getBoundingClientRect(), s = stage.querySelector(".rw-screen").getBoundingClientRect();
    // pick a spot in the dark area beside the screen, low in the frame (the photographers' pit)
    const left = Math.random() < .5;
    const x = left ? (s.left - r.left) * (.15 + Math.random() * .7) : (s.right - r.left) + (r.right - s.right) * (.15 + Math.random() * .7);
    const y = r.height * (.55 + Math.random() * .38);
    const f = document.createElement("span"); f.className = "rw-flash"; f.style.left = x + "px"; f.style.top = y + "px";
    fl.append(f); setTimeout(() => f.remove(), 500);
    if (Math.random() < .35) setTimeout(pop, 140);
  };
  const loop = () => { clearTimeout(timer); if (!inView || reduce) return; pop(); timer = setTimeout(loop, 900 + Math.random() * 1600); };
  const sync = () => {
    if (inView && !userPaused) { const p = video.play(); if (p && p.catch) p.catch(() => {}); } else video.pause();
    stage.classList.toggle("is-live", inView); label();
  };
  btn.addEventListener("click", () => { userPaused = !userPaused; sync(); });
  if ("IntersectionObserver" in window) {
    new IntersectionObserver((es) => es.forEach((e) => { inView = e.isIntersecting; sync(); loop(); }), { threshold: .2 }).observe(stage);
  } else { inView = true; sync(); }
})();
