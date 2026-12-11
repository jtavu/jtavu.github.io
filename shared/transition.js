/* FAST page transition (Dec 11 v3): a quick pixel dissolve, built from the site's pixel-flower motif.
   Leaving: the screen fills with pixels in a scattered order (a few flash red and blush), the page name appears.
   Arriving: the pixels drop out again in a new scattered order. About 0.4s each way. */
(() => {
  const KEY = "fast-transition";
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clean = (p) => (p.replace(/\.html$/, "").replace(/\/index$/, "/") || "/");
  const isDept = (path) => /^\/(departments\/[\w-]+|sustainability)$/.test(path);
  const NAMES = { "/": "FAST", "/runway": "Runway", "/archive": "Archive", "/join": "Join FAST", "/contact": "Contact",
    "/work-with-fast": "Work with FAST", "/archive/runways": "Past Runways", "/archive/photoshoots": "Photoshoots" };
  const LEAVE = 380, ARRIVE = 460;

  const overlay = (name) => {
    const wrap = document.createElement("div");
    wrap.className = "fx-px"; wrap.setAttribute("aria-hidden", "true");
    wrap.innerHTML = '<canvas></canvas><p class="fx-px-name"></p>';
    wrap.querySelector(".fx-px-name").textContent = name || "";
    document.body.append(wrap);
    const cv = wrap.querySelector("canvas"), dpr = Math.min(2, devicePixelRatio || 1);
    const W = innerWidth, H = innerHeight, size = Math.max(22, Math.round(Math.min(W, H) / 22));
    cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + "px"; cv.style.height = H + "px";
    const g = cv.getContext("2d"); g.scale(dpr, dpr);
    const cols = Math.ceil(W / size), rows = Math.ceil(H / size), cells = [];
    // order: a soft diagonal drift plus noise, so it reads as a dissolve, not a wipe
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) cells.push({ x, y, t: Math.random() * .78 + ((x / cols) * .14 + (y / rows) * .08) });
    cells.sort((a, b) => a.t - b.t);
    return { wrap, g, size, cells, W, H };
  };
  const ACC = ["#a60000", "#ffb6b6", "#d9d9d9"];
  const run = (o, dur, filling, done) => {
    const { g, size, cells, W, H } = o;
    const start = performance.now();
    if (!filling) { g.fillStyle = "#0b0b0b"; g.fillRect(0, 0, W, H); }
    let i = 0;
    const step = (now) => {
      const k = Math.min(1, (now - start) / dur), upto = Math.floor(k * cells.length);
      for (; i < upto; i++) {
        const c = cells[i], px = c.x * size, py = c.y * size;
        if (filling) {
          g.fillStyle = Math.random() < .07 ? ACC[(Math.random() * 3) | 0] : "#0b0b0b";
          g.fillRect(px, py, size, size);
          if (i > 40) { const p = cells[i - 40]; g.fillStyle = "#0b0b0b"; g.fillRect(p.x * size, p.y * size, size, size); }
        } else {
          g.clearRect(px, py, size, size);
          if (Math.random() < .05) { g.fillStyle = ACC[(Math.random() * 2) | 0]; g.fillRect(px + size * .25, py + size * .25, size * .5, size * .5); }
        }
      }
      if (k < 1) requestAnimationFrame(step);
      else { if (filling) { g.fillStyle = "#0b0b0b"; g.fillRect(0, 0, W, H); } else g.clearRect(0, 0, W, H); done && done(); }
    };
    requestAnimationFrame(step);
  };

  let busy = false;
  window.fastGo = (href, from) => {
    const url = new URL(href, location.href), path = clean(url.pathname);
    if (reduce || busy) { location.href = href; return; }
    busy = true;
    let name = NAMES[path] || "";
    if (isDept(path) || !name) name = ((from && (from.querySelector(".dept-name") || from).textContent) || name || "").trim().replace(/\s+/g, " ").replace(/^\d+\s*/, "").replace(/[↘→↗]/g, "").trim();
    try { sessionStorage.setItem(KEY, JSON.stringify({ path, name, at: Date.now() })); } catch {}
    const o = overlay(name);
    o.wrap.classList.add("is-leaving");
    run(o, LEAVE, true, () => { o.wrap.classList.add("named"); setTimeout(() => { location.href = url.href; }, 110); });
  };

  addEventListener("click", (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest && e.target.closest("a[href]");
    if (!a || (a.target && a.target !== "_self") || a.hasAttribute("download")) return;
    const raw = a.getAttribute("href") || "";
    if (raw.startsWith("#") || raw.startsWith("mailto:") || raw.startsWith("tel:")) return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin) return;
    if (clean(url.pathname) === clean(location.pathname)) return;
    if (/\.(jpe?g|png|webp|gif|mp4|mov|pdf|zip)$/i.test(url.pathname)) return;
    e.preventDefault(); e.stopPropagation();
    window.fastGo(url.href, a);
  }, true);

  addEventListener("pageshow", (e) => { if (e.persisted) { busy = false; document.querySelectorAll(".fx-px").forEach((n) => n.remove()); } });

  const root = document.documentElement;
  if (!root.classList.contains("fast-arrive")) return;
  let data = null;
  try { data = JSON.parse(sessionStorage.getItem(KEY) || "null"); sessionStorage.removeItem(KEY); } catch {}
  const show = () => {
    const o = overlay(data && data.name);
    o.wrap.classList.add("named", "is-arriving");
    o.g.fillStyle = "#0b0b0b"; o.g.fillRect(0, 0, o.W, o.H);
    root.classList.remove("fast-arrive");
    document.body.classList.add("fx-settle");
    setTimeout(() => { o.wrap.classList.remove("named"); run(o, ARRIVE, false, () => o.wrap.remove()); }, 90);
  };
  if (document.body) show(); else document.addEventListener("DOMContentLoaded", show);
})();
