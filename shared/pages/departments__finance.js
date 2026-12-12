/* Receipt: print today's date and time on the till line (static fallback reads "Finance desk / Open"). */
(() => {
  const d = document.querySelector(".fi-r-date"), t = document.querySelector(".fi-r-time");
  if (!d || !t) return;
  const now = new Date(), p = (n) => String(n).padStart(2, "0");
  d.textContent = `${p(now.getMonth() + 1)}/${p(now.getDate())}/${String(now.getFullYear()).slice(2)}`;
  t.textContent = now.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
})();

/* Finance (demo). Signature: the receipt of projects Finance supports prints out of a slot as you scroll.
   Also: the title and the Runway / Editorial words roll up like an odometer, and the photos slide out like a drawer.
   Without JS, or with reduced motion, everything is static and fully visible. */
(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const root = document.documentElement;
  const $ = (s, el = document) => [...el.querySelectorAll(s)];
  root.classList.add("fi-fx");

  // ---- odometer letters ----
  const split = (el) => {
    const text = el.textContent;
    el.setAttribute("aria-label", text.trim());
    let i = 0;
    el.innerHTML = [...text].map((c) => c === " " ? " " : `<span class="fi-ch" aria-hidden="true"><span style="--i:${i++}">${c}</span></span>`).join("");
  };
  $(".fi-title").forEach(split);
  $(".fi-word a").forEach(split);

  // ---- reveal on scroll (plain scroll check, so fast jumps never leave anything hidden) ----
  let pending = $(".fi-title, .fi-word, .fi-drawer");
  const reveal = () => {
    if (!pending.length) return;
    const vh = innerHeight;
    const rects = pending.map((el) => el.getBoundingClientRect());
    pending = pending.filter((el, k) => {
      const r = rects[k];
      if (r.top < vh * 0.88 && r.bottom > 0) { el.classList.add("fi-in"); return false; }
      if (r.bottom <= 0) { el.classList.add("fi-in"); return false; }
      return true;
    });
  };
  void document.body.offsetHeight;
  setTimeout(reveal, 60);

  // ---- receipt ----
  const run = document.querySelector(".fi-run");
  const paper = run && run.querySelector(".fi-paper");
  const heat = run && run.querySelector(".fi-heat");
  const lines = paper ? $(".fi-ln", paper) : [];
  let live = false, paperH = 0, travel = 1, lead = 0, header = 72, tops = [], hs = [];
  let cur = 0, target = 0, raf = 0, ticked = false, fallback = 0;

  const measure = () => {
    if (!run) return;
    header = parseFloat(getComputedStyle(root).getPropertyValue("--header")) || 72;
    paperH = paper.offsetHeight;
    tops = lines.map((l) => l.offsetTop);
    hs = lines.map((l) => l.offsetHeight || 1);
    const printer = run.querySelector(".fi-printer").offsetHeight;
    const room = innerHeight - header;
    live = paperH + printer + 40 <= room;
    if (!live) { run.classList.remove("fi-live"); lines.forEach((l) => l.style.removeProperty("--ink-on")); return; }
    travel = Math.round(paperH * 1.05 + room * 0.1);
    lead = Math.round(room * 0.6); // printing starts while the printer is still rising into place
    run.style.setProperty("--run", room + travel - lead + "px");
    run.classList.add("fi-live");
  };

  const readTarget = () => {
    if (!live) return 0;
    const top = run.getBoundingClientRect().top;
    const p = (header + lead - top) / travel;
    return Math.min(1, Math.max(0, (p - 0.06) / 0.88));
  };

  const ease = (t) => 1 - Math.pow(1 - t, 1.6);
  const apply = (v, speed) => {
    const T = (paperH - 26) * (1 - ease(v)); // a torn stub always shows above the slot
    paper.style.setProperty("--feed", T.toFixed(1) + "px");
    for (let k = 0; k < lines.length; k++) {
      const out = paperH - T - tops[k];
      const ink = Math.min(1, Math.max(0, (out - hs[k] * 0.15) / (hs[k] * 1.4)));
      lines[k].style.setProperty("--ink-on", (0.08 + ink * 0.92).toFixed(3));
    }
    if (heat) heat.style.opacity = Math.min(0.55, speed * 40).toFixed(3);
  };

  const frame = () => {
    raf = 0; ticked = true;
    target = readTarget();
    const d = target - cur;
    cur += d * 0.12;
    if (Math.abs(target - cur) < 0.0005) cur = target;
    apply(cur, Math.abs(d * 0.12));
    if (cur !== target) raf = requestAnimationFrame(frame);
    else if (heat) heat.style.opacity = "0";
  };

  const kick = () => {
    reveal();
    if (!live) return;
    if (!raf) { ticked = false; raf = requestAnimationFrame(frame); }
    // if frames are not running (background tab, capture tools), settle directly
    clearTimeout(fallback);
    fallback = setTimeout(() => { if (!ticked) { cancelAnimationFrame(raf); raf = 0; cur = target = readTarget(); apply(cur, 0); } }, 300);
  };

  const setup = () => {
    measure();
    if (live) { cur = target = readTarget(); apply(cur, 0); }
  };

  if (run) {
    setup();
    let rt = 0;
    addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => { setup(); reveal(); }, 150); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(setup);
    addEventListener("load", setup);
  }
  addEventListener("scroll", kick, { passive: true });
})();

/* Hero tickets: deal in once the hero is ready. Desktop: a small 3D tilt follows the pointer and hover spreads the fan a little.
   Press (click, tap, Enter or Space; it is a button) tears the top ticket's stub off; it rejoins after a few seconds.
   Reduced motion: no tilt, and the tear swaps state without animating. */
(() => {
  const tix = document.querySelector(".fi-tix");
  if (!tix) return;
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const deal = () => tix.classList.add("is-dealt");
  if (still) deal(); else setTimeout(deal, 450);

  let reset = 0;
  const touch = matchMedia("(hover: none), (pointer: coarse)");
  tix.addEventListener("click", () => {
    clearTimeout(reset);
    const on = !tix.classList.contains("is-torn");
    tix.classList.toggle("is-torn", on);
    if (touch.matches) tix.classList.toggle("is-fan", on);
    if (on) reset = setTimeout(() => tix.classList.remove("is-torn", "is-fan"), 3800);
  });

  const stage = tix.querySelector(".fi-tix-stage");
  if (still || !stage || !matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  let raf = 0, tx = 0, ty = 0;
  const paint = () => { raf = 0; stage.style.setProperty("--tx", tx.toFixed(3)); stage.style.setProperty("--ty", ty.toFixed(3)); };
  tix.addEventListener("pointermove", (e) => {
    const r = tix.getBoundingClientRect();
    tx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
    ty = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1));
    if (!raf) raf = requestAnimationFrame(paint);
  });
  tix.addEventListener("pointerleave", () => { tx = ty = 0; if (!raf) raf = requestAnimationFrame(paint); });
})();

/* Cinema tickets: the ticket roll drifts sideways with scroll; the Join ticket's stub tears off once when it is in view.
   Reduced motion: the roll stays put and the stub is shown already torn, with no animation. */
(() => {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const adm = document.querySelector(".fi-adm");
  if (adm) {
    const tear = () => adm.classList.add("is-torn");
    if (still || !("IntersectionObserver" in window)) tear();
    else {
      const io = new IntersectionObserver((es) => {
        es.forEach((e) => {
          if (e.isIntersecting || e.boundingClientRect.bottom < 0) { io.disconnect(); setTimeout(tear, e.isIntersecting ? 250 : 0); }
        });
      }, { threshold: 0.75 });
      io.observe(adm);
    }
  }
  const roll = document.querySelector(".fi-roll");
  const track = roll && roll.querySelector(".fi-roll-track");
  if (!track || still) return;
  let raf = 0;
  const move = () => {
    raf = 0;
    const r = roll.getBoundingClientRect(), vh = innerHeight;
    if (r.bottom < -50 || r.top > vh + 50) return;
    const p = Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height)));
    track.style.setProperty("--roll", (-80 - p * 220).toFixed(1) + "px");
  };
  addEventListener("scroll", () => { if (!raf) raf = requestAnimationFrame(move); }, { passive: true });
  addEventListener("resize", move);
  move();
})();
