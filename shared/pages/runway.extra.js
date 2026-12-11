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
        card.querySelector(".rw-look-show").textContent, card.querySelector(".rw-look-by").textContent].join("  /  ");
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
