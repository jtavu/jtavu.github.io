/* Runway add-ons: the title letters spin in, a ring of "FAST RUNWAY · 2026 F/W ·" turns around a small FAST logo in the
   empty corner of the hero, and the same line runs across the second photo. All text is read from the page itself. */
(() => {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const root = document.documentElement;
  const hero = document.querySelector(".rw-hero");
  const art = hero && hero.querySelector(".art");
  const title = hero && hero.querySelector(".rw-title");
  const reel = document.querySelector(".rw-reel");
  if (!hero || !art || !title) return;
  const wait = root.classList.contains("fast-arrive") || document.querySelector(".fx-curtain.is-arriving") ? 650 : 0;
  const clean = (el) => (el ? el.textContent.replace(/\s+/g, " ").trim() : "");
  const esc = (t) => t.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]);
  const show = clean(document.querySelector(".rw-kicker")) || "FAST RUNWAY";
  const season = clean(title.lastElementChild) || "2026 F/W";

  // ---- title: rebuilt letter by letter so each one can spin in ----
  const lines = [...title.children].map((s) => [s.getAttribute("style") || "", clean(s)]);
  title.setAttribute("aria-label", lines.map((l) => l[1]).join(" "));
  let i = 0;
  title.innerHTML = lines.map(([st, t]) => `<span style="${st}" aria-hidden="true">${[...t].map((ch) =>
    ch === " " ? " " : `<span class="rw-l" style="--i:${i++}">${esc(ch)}</span>`).join("")}</span>`).join("");
  delete title.dataset.moWords;
  if (!still) { title.style.setProperty("--wait", wait + 500 + "ms"); title.classList.add("rw-spin"); }

  // ---- badge: ring of text turning around the FAST logo ----
  const ring = document.createElement("div");
  ring.className = "abs rw-ring"; ring.setAttribute("aria-hidden", "true");
  ring.style.cssText = "--x:1150;--y:120;--w:236";
  const unit = esc(`${show} · ${season} · `);
  ring.innerHTML = `<svg viewBox="0 0 200 200"><defs><path id="rwRingPath" d="M100,100 m-80,0 a80,80 0 1,1 160,0 a80,80 0 1,1 -160,0" /></defs>
    <circle cx="100" cy="100" r="96" class="rw-ring-disc" /><circle cx="100" cy="100" r="96" class="rw-ring-line" /><circle cx="100" cy="100" r="64" class="rw-ring-line" />
    <text><textPath href="#rwRingPath" textLength="500" lengthAdjust="spacing">${unit + unit}</textPath></text></svg>
    <img src="/img/rw-logo.svg" alt="" />`;
  art.append(ring);

  // ---- the show name runs across the second photo ----
  let band = null;
  if (reel) {
    band = document.createElement("div");
    band.className = "rw-band"; band.setAttribute("aria-hidden", "true");
    const u = `<span>${esc(show)}</span><i>·</i><span>${esc(season)}</span><i>·</i>`;
    band.innerHTML = `<div class="rw-band-track">${u.repeat(8)}</div>`;
    reel.append(band);
  }

  // only spin / scroll while on screen
  if (!still && "IntersectionObserver" in window) {
    const io = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle("is-run", e.isIntersecting)));
    io.observe(ring); if (band) io.observe(band);
  }
  if (!still) setTimeout(() => ring.classList.add("is-in"), wait + 900);
  else ring.classList.add("is-in");
})();
