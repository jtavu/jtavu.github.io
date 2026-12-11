/* Homepage: swap the thin scroll arrows for spinning text badges; the hero one fades once you start scrolling (demo). */
(() => {
  const arrow = '<svg viewBox="0 0 12 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 1v13M1.5 9.5 6 14l4.5-4.5"/></svg>';
  const badge = (el, label) => {
    const id = "fxc" + Math.random().toString(36).slice(2, 7);
    const words = (label + " · ").repeat(3);
    el.classList.add("fx-badge");
    el.innerHTML = `<svg class="fx-ring" viewBox="0 0 100 100" aria-hidden="true"><defs><path id="${id}" d="M50,50 m-40,0 a40,40 0 1,1 80,0 a40,40 0 1,1 -80,0"/></defs><text><textPath href="#${id}" textLength="250">${words}</textPath></text></svg><span class="fx-core">${arrow}</span>`;
  };
  const cue = document.querySelector(".scroll-cue");
  if (cue) {
    badge(cue, "Scroll");
    const onScroll = () => cue.classList.toggle("fx-gone", scrollY > 60);
    addEventListener("scroll", onScroll, { passive: true }); onScroll();
  }
  const story = document.querySelector(".story-arrow");
  if (story) badge(story, "Departments");
})();

/* Homepage departments: each row previews its page's own signature effect (demo).
   Desktop: a sticky preview screen beside the list follows the hovered row, or the row nearest the middle of the screen.
   Phone: every row gets a small preview tile; the row nearest the middle of the screen plays its effect.
   Without JS the list, swipe cards and marquees stay exactly as built. ?fxdemo=<0-11> pins one row for screenshots. */
(() => {
  const sec = document.querySelector("#departments");
  const list = sec && sec.querySelector(".dept-list");
  const inner = sec && sec.querySelector(".section-inner");
  if (!list || !inner) return;
  const rows = [...list.querySelectorAll(".dept-row")];
  if (rows.length !== 12) return;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const phone = matchMedia("(max-width: 700px)");
  const I = (s, a = "") => `<img data-src="/img/${s}" alt="" decoding="async"${a}>`;
  const L = (s, a = "") => `<img data-src="${s}" alt="" decoding="async"${a}>`;
  let uid = 0;
  const words = "<span>Sketch</span><i></i><span>Drape</span><i></i><span>Fit</span><i></i><span>Finish</span><i></i>";
  const film = ["ph-extra-t-1.jpg", "ph-extra-t-9.jpg", "ph-extra-t-5.jpg", "ph-extra-t-3.jpg"];
  const meter = [[46, 70, 1.9], [30, 52, 2.6], [58, 80, 2.2], [40, 62, 3.1], [66, 86, 2.4], [36, 58, 2.8], [52, 74, 2.0], [28, 48, 3.3], [44, 66, 2.5]];
  const receipt = [88, 54, 72, 40, 80, 60, 34];
  const P = {
    "/departments/design": () => `${I("ds-7.jpg")}<div class="hfx-tape"><div class="hfx-track">${words.repeat(4)}</div></div>`,
    "/departments/styling": () => [0, 1, 2, 3, 4, 5].map((k) => `<span class="hfx-strip" style="--i:${k}">${I("st-legs.jpg")}</span>`).join(""),
    "/departments/beauty": () => `${L("/legacy/beauty-hero.webp")}<i class="hfx-blush"></i>`,
    "/departments/modeling": () => `<i class="hfx-walk"></i>${I("md-runway.png", ' class="hfx-cut"')}`,
    "/departments/photo": () => `${I("ph-1.jpg")}<div class="hfx-film"><div class="hfx-reel">${film.concat(film).map((f) => I(f)).join("")}</div></div>`,
    "/departments/video": () => `${I("vd-t2.jpg")}<i class="hfx-bar"></i><i class="hfx-bar hfx-bar-b"></i><span class="hfx-rec"><b></b>REC</span><span class="hfx-tc">00:00:00:00</span>`,
    "/departments/graphic-design": () => `${I("gd-hero.jpg")}<i class="hfx-spot"></i>`,
    "/departments/show-production": () => `${I("sp-4.jpg")}<div class="hfx-meter">${meter.map(([lo, hi, d]) => `<i style="--lo:${100 - lo}%;--hi:${100 - hi}%;--d:${d}s"><b></b></i>`).join("")}</div>`,
    "/departments/marketing": () => `${I("mk-feed-2.jpg")}<i class="hfx-vf"><b></b><b></b><b></b><b></b><u></u></i>`,
    "/departments/finance": () => `${I("fast-production-space.jpg")}<i class="hfx-slot"></i><div class="hfx-roll"><div class="hfx-receipt">${receipt.map((w, k) => `<i style="--w:${w}%"${k === 3 ? ' class="hfx-cut-line"' : ""}></i>`).join("")}</div></div>`,
    "/departments/professional-development": () => `${I("pd-a.jpg")}<i class="hfx-lace"></i>`,
    "/sustainability": () => {
      const id = "hfxm" + uid++, d = "M-4 64 C 12 50, 26 76, 42 62 S 70 48, 84 62 S 98 72, 106 60";
      return `${L("/sustain-cage.jpg")}<svg class="hfx-sew" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice"><defs><mask id="${id}" maskUnits="userSpaceOnUse" x="-10" y="0" width="120" height="100"><path class="hfx-draw" d="${d}" pathLength="100"/></mask></defs><path class="hfx-stitch" d="${d}" mask="url(#${id})"/><g class="hfx-needle" style="offset-path:path('${d}')"><path d="M-9 -.8 L4 -.45 L8 0 L4 .45 L-9 .8 Z"/><ellipse cx="-6.5" cy="0" rx="1.4" ry=".3"/></g></svg>`;
    },
  };
  const keys = rows.map((r) => r.dataset.href);
  if (!keys.every((k) => P[k])) return;
  const cls = (k) => "hfx-p hfx-" + k.split("/").pop();
  const make = (k, i) => `<div class="${cls(k)}" data-i="${i}">${P[k]()}</div>`;

  sec.classList.add("hfx");
  // Desktop: sticky preview screen in a right-hand column
  const col = document.createElement("div");
  col.className = "hfx-col";
  col.setAttribute("aria-hidden", "true");
  col.innerHTML = `<div class="hfx-stage"><div class="hfx-screen">${keys.map(make).join("")}</div><p class="hfx-cap"><span class="hfx-cap-n"></span><span class="hfx-cap-name"></span><span class="hfx-cap-t"></span></p></div>`;
  inner.append(col);
  const screen = col.querySelector(".hfx-screen");
  const big = [...screen.children];
  // Phone: a small tile in every row
  const small = rows.map((r, i) => {
    const t = document.createElement("span");
    t.className = "hfx-thumb";
    t.setAttribute("aria-hidden", "true");
    t.innerHTML = make(keys[i], i).replace(/data-src=/g, 'loading="lazy" src=');
    r.append(t);
    return t.firstElementChild;
  });
  const load = (p) => p && p.querySelectorAll("img[data-src]").forEach((im) => { im.src = im.dataset.src; im.removeAttribute("data-src"); });
  const cap = [".hfx-cap-n", ".hfx-cap-name", ".hfx-cap-t"].map((s) => col.querySelector(s));
  const tcs = [...sec.querySelectorAll(".hfx-tc")];

  // Video timecode: runs only while the video preview is on and the section is on screen
  let tcTimer = 0, tcStart = 0;
  const tc = (on) => {
    clearInterval(tcTimer); tcTimer = 0;
    if (!on || reduce.matches) { tcs.forEach((t) => (t.textContent = "00:00:00:00")); return; }
    tcStart = performance.now();
    tcTimer = setInterval(() => {
      const f = Math.floor((performance.now() - tcStart) / 40), p = (n) => String(n).padStart(2, "0");
      const s = `00:${p(Math.floor(f / 1500) % 60)}:${p(Math.floor(f / 25) % 60)}:${p(f % 25)}`;
      tcs.forEach((t) => (t.textContent = s));
    }, 120);
  };

  let cur = -1, hover = -1, centre = 0, inView = false;
  const forced = (() => { const v = new URLSearchParams(location.search).get("fxdemo"); const n = v === null ? NaN : +v; return n >= 0 && n < 12 ? n : -1; })();
  const show = (i) => {
    if (i === cur) return;
    cur = i;
    rows.forEach((r, k) => r.classList.toggle("hfx-on", k === i));
    big.forEach((p, k) => p.classList.toggle("is-on", k === i));
    small.forEach((p, k) => p.classList.toggle("is-on", k === i));
    if (!phone.matches) { load(big[i]); load(big[(i + 1) % 12]); load(big[(i + 11) % 12]); }
    cap[0].textContent = rows[i].querySelector(".dept-num").textContent;
    cap[1].textContent = rows[i].querySelector(".dept-name").textContent;
    cap[2].textContent = (rows[i].querySelector(".dept-tag") || {}).textContent || "";
    tc(inView && keys[i] === "/departments/video");
  };
  const pick = () => {
    if (forced >= 0) return show(forced);
    if (hover >= 0 && !phone.matches) return show(hover);
    const mid = innerHeight / 2;
    let best = 0, bd = Infinity;
    rows.forEach((r, k) => { const b = r.getBoundingClientRect(), d = Math.abs(b.top + b.height / 2 - mid); if (d < bd) { bd = d; best = k; } });
    centre = best;
    show(best);
  };
  let queued = false;
  const queue = () => { if (!queued && inView) { queued = true; requestAnimationFrame(() => { queued = false; pick(); }); } };
  addEventListener("scroll", queue, { passive: true });
  addEventListener("resize", queue);
  phone.addEventListener("change", () => { const i = cur; cur = -1; show(i < 0 ? 0 : i); queue(); });

  // Phone tiles load their (static) image only when the list comes near
  const loadSmall = () => { if (phone.matches) small.forEach(load); };
  const near = "IntersectionObserver" in window ? new IntersectionObserver((es) => {
    for (const e of es) {
      inView = e.isIntersecting;
      sec.classList.toggle("hfx-run", inView);
      if (inView) { loadSmall(); queue(); if (!phone.matches) setTimeout(() => big.forEach(load), 900); }
      tc(inView && cur >= 0 && keys[cur] === "/departments/video");
    }
  }, { rootMargin: "120px 0px" }) : null;
  if (near) near.observe(sec); else { inView = true; sec.classList.add("hfx-run"); loadSmall(); }
  phone.addEventListener("change", loadSmall);

  rows.forEach((r, k) => {
    r.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse" || e.pointerType === "pen") { hover = k; pick(); } });
    r.addEventListener("focus", () => { hover = k; pick(); });
    r.addEventListener("blur", () => { hover = -1; queue(); });
  });
  list.addEventListener("pointerleave", () => { hover = -1; queue(); });
  show(forced >= 0 ? forced : 0);

  // Clicking the screen opens the department it shows
  screen.addEventListener("click", () => { const r = rows[cur]; if (r) r.click(); });

  // Page transition: grow the curtain from the preview that is showing, not from the (now unused) cursor photo
  const orig = window.fastGo;
  if (typeof orig === "function") {
    window.fastGo = (href, from) => {
      const k = rows.indexOf(from);
      if (k < 0) return orig(href, from);
      show(k);
      const box = phone.matches ? from.querySelector(".hfx-thumb") : screen;
      const rect = box && box.getBoundingClientRect();
      document.querySelectorAll(".dept-float.is-on").forEach((f) => f.classList.remove("is-on"));
      if (!rect || !rect.width) return orig(href, from);
      const name = from.querySelector(".dept-name").textContent;
      return orig(href, { querySelector: () => null, textContent: name, dataset: from.dataset, getBoundingClientRect: () => rect });
    };
  }
})();

/* Loader: the first visit in a session plays as designed. On later visits (coming back from another page) a small
   Skip control appears in the corner; clicking it (or anywhere on the loader, or any key) opens the page right away. */
(() => {
  const loader = document.querySelector(".loader");
  const KEY = "fast-loader-seen";
  let seen = false;
  try { seen = sessionStorage.getItem(KEY) === "1"; sessionStorage.setItem(KEY, "1"); } catch {}
  if (!loader || !seen || !document.documentElement.classList.contains("motion")) return;
  const b = document.createElement("button");
  b.type = "button"; b.className = "loader-skip"; b.textContent = "Skip";
  b.setAttribute("aria-label", "Skip intro");
  b.addEventListener("click", (e) => { e.stopPropagation(); loader.click(); });
  loader.append(b);
  requestAnimationFrame(() => b.classList.add("is-on"));
})();

/* Readability: while the transparent header sits over the scrolling story text, give it a dark veil so the nav
   and the words underneath never collide. */
(() => {
  const header = document.querySelector(".site-header");
  if (!header) return;
  let raf = 0;
  const tick = () => { raf = 0; header.classList.toggle("hfx-veil", scrollY > 60 && !header.classList.contains("is-solid")); };
  addEventListener("scroll", () => { if (!raf) raf = requestAnimationFrame(tick); }, { passive: true });
  tick();
})();
