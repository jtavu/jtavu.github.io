/* Beauty: add the blush stroke layer to each lookbook photo (CSS runs it when the page marks the photo .is-in). */
(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  document.querySelectorAll(".lb-item").forEach((fig) => {
    const host = fig.querySelector(".lb-photo") || fig;
    const s = document.createElement("span");
    s.className = "fx-blush"; s.setAttribute("aria-hidden", "true");
    host.append(s);
  });
})();

/* a11y: the scroll-read paragraphs split into hidden word spans and put the text in aria-label on a <p>, which
   screen readers may ignore. Keep the real words readable instead. */
document.querySelectorAll("[data-read]").forEach((p) => {
  p.removeAttribute("aria-label");
  p.querySelectorAll('.w[aria-hidden="true"]').forEach((w) => w.removeAttribute("aria-hidden"));
});

/* Readability: the scroll-read paragraphs used to stop half-lit (last words stuck grey) because the section ends
   before the reveal finishes. Once a paragraph is fully on screen, finish lighting every word. */
(() => {
  const ps = [...document.querySelectorAll("[data-read]")];
  if (!ps.length) return;
  ps.forEach((p) => p.querySelectorAll(".w").forEach((w, i) => w.style.setProperty("--wi", i)));
  const check = () => ps.forEach((p) => {
    if (p.classList.contains("rd-done")) return;
    const r = p.getBoundingClientRect();
    if (r.bottom < innerHeight * 0.92 && r.top < innerHeight * 0.6) p.classList.add("rd-done");
  });
  addEventListener("scroll", check, { passive: true }); addEventListener("resize", check); check();
})();

/* Signature: a swatch card in the empty top right of the intro. Four brush strokes of the FAST palette paint
   across as the section scrolls in, each labelled like a beauty swatch. */
(() => {
  const host = document.querySelector(".intro .intro-right");
  if (!host) return;
  const shades = [["Runway Red", "#A60000", "#a60000"], ["Blush", "#FFB6B6", "#ffb6b6"], ["Silver", "#D9D9D9", "#d9d9d9"], ["Highlight", "#FFFFFF", "#ffffff"]];
  const card = document.createElement("figure");
  card.className = "bt-swatch";
  card.innerHTML = '<figcaption>The FAST palette</figcaption><ol>'
    + shades.map(([n, hex, c], i) => `<li style="--d:${i};--c:${c}"><i class="bt-smear" aria-hidden="true"></i><span class="bt-sw-name">${n}</span><span class="bt-sw-hex">${hex}</span></li>`).join("")
    + "</ol>";
  host.prepend(card);
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (still || !("IntersectionObserver" in window)) { card.classList.add("is-on"); return; }
  new IntersectionObserver((es, o) => es.forEach((e) => { if (e.isIntersecting) { card.classList.add("is-on"); o.disconnect(); } }), { threshold: 0.45 }).observe(card);
})();

/* Beauty opening signature (Dec 11, v2): a vanity mirror. The hero photo sits in a mirror frame ringed with bulbs that
   switch on one by one; scrolling sweeps the color in over a bare black-and-white copy, like makeup going on. */
(() => {
  const hero = document.querySelector(".hero"), photo = hero && hero.querySelector(".hero-photo");
  if (!photo) return;
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  hero.classList.add("bt-vanity");
  const img = photo.querySelector("img");
  const bare = img.cloneNode(); bare.alt = ""; bare.removeAttribute("fetchpriority"); bare.className = "bt-bare"; bare.setAttribute("aria-hidden", "true");
  photo.prepend(bare); img.classList.add("bt-done");
  const bulbs = document.createElement("div"); bulbs.className = "bt-bulbs"; bulbs.setAttribute("aria-hidden", "true");
  const pts = [], top = 9, side = 6;
  for (let i = 0; i < top; i++) pts.push([i / (top - 1) * 100, 0]);
  for (let i = 1; i < side; i++) pts.push([100, i / side * 100]);
  for (let i = top - 1; i >= 0; i--) pts.push([i / (top - 1) * 100, 100]);
  for (let i = side - 1; i >= 1; i--) pts.push([0, i / side * 100]);
  bulbs.innerHTML = pts.map(([x, y], i) => `<i style="left:${x}%;top:${y}%;--b:${i}"></i>`).join("");
  photo.after(bulbs);
  const cap = document.createElement("p"); cap.className = "bt-mirror-cap"; cap.setAttribute("aria-hidden", "true");
  cap.innerHTML = "<span>Bare</span><span>Done</span>";
  bulbs.after(cap);
  if (still) { hero.style.setProperty("--pp", 1); return; }
  let q = false;
  const frame = () => { q = false; const r = hero.getBoundingClientRect(); const span = Math.max(1, hero.offsetHeight - innerHeight);
    const p = Math.min(1, Math.max(0, -r.top / span)); hero.style.setProperty("--pp", (0.12 + p * 0.95).toFixed(4)); };
  addEventListener("scroll", () => { if (!q) { q = true; requestAnimationFrame(frame); } }, { passive: true });
  frame();
})();

/* Under the left intro paragraph: where the Beauty team's work shows up (from the department's own description). */
(() => {
  const left = document.querySelector(".intro .intro-inner > div:first-child");
  if (!left || left.querySelector(".bt-where")) return;
  const items = ["Runway", "Photoshoots", "Sponsorships", "Tutorials", "Short films"];
  const ol = document.createElement("ol"); ol.className = "bt-where"; ol.setAttribute("aria-label", "Where Beauty works");
  ol.innerHTML = items.map((t, i) => `<li style="--d:${i}"><span>${String(i + 1).padStart(2, "0")}</span>${t}</li>`).join("");
  left.append(ol);
  if (!("IntersectionObserver" in window)) { ol.classList.add("is-on"); return; }
  new IntersectionObserver((es, o) => es.forEach((e) => { if (e.isIntersecting) { ol.classList.add("is-on"); o.disconnect(); } }), { threshold: 0.3 }).observe(ol);
})();

/* Beauty palette v2: each swatch is a real-looking brush stroke. SVG with bristle streaks (stretched noise),
   ragged edges (displacement), a creamy sheen (specular light) and a dry, broken tail. */
(() => {
  const NS = "http://www.w3.org/2000/svg";
  const shapes = [
    "M12,31 C8,15 42,8 96,9 C186,11 284,14 352,20 C380,23 396,28 393,34 C389,41 360,44 330,45 C250,48 150,51 82,51 C38,51 16,45 12,31 Z",
    "M10,28 C12,13 50,11 110,12 C200,13 290,10 356,16 C384,19 397,25 394,32 C390,40 352,45 318,46 C238,48 146,49 78,48 C34,47 9,42 10,28 Z",
    "M14,33 C9,18 36,10 92,11 C190,12 276,17 348,22 C378,24 395,30 391,36 C386,43 355,45 322,45 C244,46 152,50 84,50 C40,50 18,46 14,33 Z",
    "M11,29 C10,14 46,9 104,10 C196,11 286,12 354,18 C382,21 396,27 393,33 C389,40 356,44 324,45 C246,47 150,49 80,49 C36,49 12,43 11,29 Z",
  ];
  document.querySelectorAll(".bt-swatch .bt-smear").forEach((el, i) => {
    if (el.querySelector("svg")) return;
    const c = getComputedStyle(el.closest("li")).getPropertyValue("--c").trim() || "#a60000";
    const s = 3 + i * 11;
    el.classList.add("is-svg");
    el.innerHTML = `<svg xmlns="${NS}" viewBox="0 0 400 60" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="btg${i}" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stop-color="${c}" stop-opacity=".9"/><stop offset=".08" stop-color="${c}"/>
          <stop offset=".62" stop-color="${c}"/><stop offset=".86" stop-color="${c}" stop-opacity=".7"/><stop offset="1" stop-color="${c}" stop-opacity=".08"/>
        </linearGradient>
        <filter id="btf${i}" x="-3%" y="-25%" width="106%" height="150%" color-interpolation-filters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.012 0.42" numOctaves="3" seed="${s}" result="bristle"/>
          <feTurbulence type="fractalNoise" baseFrequency="0.035 0.09" numOctaves="2" seed="${s + 5}" result="edge"/>
          <feDisplacementMap in="SourceGraphic" in2="edge" scale="4.5" xChannelSelector="R" yChannelSelector="G" result="shape"/>
          <feColorMatrix in="bristle" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  2.6 0 0 0 -0.62" result="streak"/>
          <feComposite in="shape" in2="streak" operator="arithmetic" k1="0.38" k2="0.62" result="paint"/>
          <feSpecularLighting in="bristle" surfaceScale="2.6" specularConstant=".6" specularExponent="20" lighting-color="#fff" result="spec">
            <feDistantLight azimuth="250" elevation="50"/>
          </feSpecularLighting>
          <feComposite in="spec" in2="paint" operator="in" result="sheen"/>
          <feComposite in="sheen" in2="paint" operator="arithmetic" k2="0.28" k3="1"/>
        </filter>
      </defs>
      <path d="${shapes[i % shapes.length]}" fill="url(#btg${i})" filter="url(#btf${i})"/>
    </svg>`;
  });
})();
