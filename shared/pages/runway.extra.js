/* Runway signature (Dec 11):
   1. Opening: the Sonder walk plays inside the letters of RUNWAY; scrolling opens the letters into the film (--p 0..1).
   2. The Walk: each look walks toward you as you scroll, over a soft, grainy black and white photo of the real show floor, with a big look counter.
   Reduced motion or no JS: the opening shows its final state and the looks stay a plain grid. Click any look to enlarge. */
(() => {
  const sig = document.querySelector(".rw-sig");
  const lineup = document.querySelector(".rw-lineup");
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Enlarge a look.
  if (lineup && typeof HTMLDialogElement === "function") {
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
      const pic = link.querySelector("img");
      img.src = pic.currentSrc || pic.src; img.alt = pic.alt;
      cap.textContent = link.closest(".rw-look").querySelector(".rw-look-no span").textContent + "  /  @fastcal";
      box.showModal();
    });
  }

  // Video plays only while the opening is on screen; minimal pause icon.
  const video = sig && sig.querySelector(".rw-walk"), btn = sig && sig.querySelector(".rw-pp");
  let userPaused = still, filmOn = null;
  const syncVideo = (on) => {
    if (!video || on === filmOn) return;
    filmOn = on;
    if (on && !userPaused) { const pr = video.play(); if (pr && pr.catch) pr.catch(() => {}); } else video.pause();
  };
  if (btn) btn.addEventListener("click", () => {
    userPaused = !userPaused; filmOn = null; syncVideo(true);
    btn.classList.toggle("is-paused", userPaused); btn.setAttribute("aria-label", userPaused ? "Play video" : "Pause video");
  });
  if (btn && still) { btn.classList.add("is-paused"); btn.setAttribute("aria-label", "Play video"); }

  const looks = lineup ? [...lineup.querySelectorAll(".rw-look")] : [];
  let list = null, count = null, num = null;
  if (!still && lineup && looks.length) {
    lineup.classList.add("rw-cw");
    list = lineup.querySelector(".rw-lu-list");
    count = document.createElement("p");
    count.className = "rw-cw-count"; count.setAttribute("aria-hidden", "true");
    count.innerHTML = '<span>Look <i>of ' + String(looks.length).padStart(2, "0") + '</i></span><b>01</b>';
    list.append(count); num = count.querySelector("b");
    looks.forEach((l) => l.classList.add("is-in"));
  }
  const STEP = () => innerHeight * 0.75;           // scroll distance per look
  // sticky only travels inside its parent's content box, so a spacer after the stage gives it room to stay pinned
  const spacer = list ? document.createElement("div") : null;
  const size = () => { if (spacer) spacer.style.height = (looks.length - 1) * STEP() + "px"; };
  if (spacer) { spacer.setAttribute("aria-hidden", "true"); list.after(spacer); size(); }

  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const ease = (u) => 1 - Math.pow(1 - u, 3);
  let queued = false, lastNum = "";
  const frame = () => {
    queued = false;
    const vh = innerHeight;
    if (sig) {
      const r = sig.getBoundingClientRect();
      const p = still ? 1 : clamp(-r.top / (r.height - vh), 0, 1);
      sig.style.setProperty("--p", p.toFixed(4));
      syncVideo(r.bottom > vh * .15 && r.top < vh * .85);
    }
    if (list) {
      const p = (vh - spacer.getBoundingClientRect().top) / STEP();   // 0 when the stage pins; +1 per look
      list.style.setProperty("--cw", clamp(p / Math.max(1, looks.length - 1), 0, 1).toFixed(4));   // slow push-in on the stage photo
      looks.forEach((el, i) => {
        const t = p - i;                             // -1.4..0 approaching, 0..0.25 front, 0.25..1 passing by
        let s, y, o, b;
        if (t < -1.4) { s = .16; y = -26; o = 0; b = .3; }
        else if (t < 0) { const u = ease((t + 1.4) / 1.4); s = .16 + .84 * u; y = -26 * (1 - u); o = clamp(u * 3, 0, 1); b = .3 + .7 * u; }
        else if (t < .35) { s = 1; y = 0; o = 1; b = 1; }
        else { const v = clamp((t - .35) / .65, 0, 1); s = 1 + .9 * v * v; y = 80 * v * v; o = clamp(1 - v * 2.4, 0, 1); b = 1; }
        if (i === 0 && t < 0) { s = 1; y = 0; o = 1; b = 1; }   // the first look is already at the front when the stage pins
        if (i === looks.length - 1 && t >= .35) { s = 1; y = 0; o = 1; b = 1; }  // the last look stays
        el.style.setProperty("--b", b.toFixed(3));
        el.style.setProperty("--s", s.toFixed(4));
        el.style.setProperty("--y", (y * vh / 100).toFixed(1) + "px");
        el.style.setProperty("--o", o.toFixed(3));
        el.style.zIndex = String(Math.round(s * 100));
        el.style.visibility = o < .01 ? "hidden" : "visible";
      });
      const cur = String(clamp(Math.floor(p + .6) + 1, 1, looks.length)).padStart(2, "0");
      if (cur !== lastNum) { num.textContent = cur; lastNum = cur; }
    }
  };
  const onScroll = () => { if (!queued) { queued = true; requestAnimationFrame(frame); } };
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", () => { size(); onScroll(); });
  frame();
})();
