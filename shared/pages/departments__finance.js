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
    travel = Math.round(paperH * 1.5 + room * 0.15);
    lead = Math.round(room * 0.45); // printing starts while the printer is still rising into place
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

/* Tickets: deal in once the hero is ready; tapping them (touch) fans them out and tears the stub; hover does it on desktop. */
(() => {
  const tix = document.querySelector(".fi-tix");
  if (!tix) return;
  const deal = () => tix.classList.add("is-dealt");
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) { deal(); return; }
  setTimeout(deal, 450);
  tix.addEventListener("mouseenter", () => tix.classList.add("is-torn"));
  tix.addEventListener("mouseleave", () => tix.classList.remove("is-torn"));
  tix.addEventListener("click", () => { const on = !tix.classList.contains("is-fan"); tix.classList.toggle("is-fan", on); tix.classList.toggle("is-torn", on); });
})();
