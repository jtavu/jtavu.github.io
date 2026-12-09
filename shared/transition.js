/* Department page transition. Used on the homepage department list and on any link to a department page. */
(() => {
  const KEY = "fast-transition";
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isDept = (path) => /^\/(departments\/[\w-]+|sustainability)$/.test(path);
  // Photo per page, taken from the homepage department list so the curtain matches what was hovered.
  const PHOTOS = {
    "/departments/design": "/design-corset.jpg", "/departments/styling": "/styling-patch.jpg",
    "/departments/beauty": "/beauty-gold.jpg", "/departments/modeling": "/modeling-lace.jpg",
    "/departments/photo": "/photo-runway.jpg", "/departments/video": "/video-still.jpg",
    "/departments/graphic-design": "/graphic-pose.jpg", "/departments/show-production": "/showprod-tent.jpg",
    "/departments/marketing": "/marketing-diesel.jpg", "/departments/finance": "/finance-venue.jpg",
    "/departments/professional-development": "/prodev-show.jpg", "/sustainability": "/sustain-cage.jpg",
  };

  const curtain = (name, img) => {
    const el = document.createElement("div");
    el.className = "fx-curtain";
    el.setAttribute("aria-hidden", "true");
    el.innerHTML = (img ? `<img src="${img}" alt="">` : "") +
      `<p class="fx-kicker">FAST Departments</p><p class="fx-name"><span></span></p>`;
    el.querySelector(".fx-name span").textContent = name;
    return el;
  };

  // Leaving: grow the photo from the clicked element to full screen, then go.
  let busy = false;
  window.fastGo = (href, from) => {
    const path = new URL(href, location.href).pathname;
    if (reduce || busy || !isDept(path)) { location.href = href; return; }
    busy = true;
    const name = (from && (from.querySelector(".dept-name") || from).textContent || "").trim().replace(/\s+/g, " ");
    const img = PHOTOS[path] || (from && from.dataset && from.dataset.img) || "";
    const float = document.querySelector(".dept-float.is-on .dept-float-inner");
    const r = (float || from || document.body).getBoundingClientRect();
    const el = curtain(name, img);
    el.classList.add("is-leaving");
    el.style.setProperty("--t", Math.max(0, r.top) + "px");
    el.style.setProperty("--l", Math.max(0, r.left) + "px");
    el.style.setProperty("--r", Math.max(0, innerWidth - r.right) + "px");
    el.style.setProperty("--b", Math.max(0, innerHeight - r.bottom) + "px");
    document.body.append(el);
    try { sessionStorage.setItem(KEY, JSON.stringify({ path, name, img, at: Date.now() })); } catch {}
    requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add("go")));
    setTimeout(() => { location.href = href; }, 760);
  };

  // Any plain click on a link to a department page uses the same transition.
  document.addEventListener("click", (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest && e.target.closest("a[href]");
    if (!a || a.target === "_blank") return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin || !isDept(url.pathname) || url.pathname === location.pathname) return;
    e.preventDefault();
    window.fastGo(url.href, a);
  });

  // Back/forward cache: drop any leftover curtain.
  addEventListener("pageshow", (e) => {
    if (e.persisted) { busy = false; document.querySelectorAll(".fx-curtain.is-leaving").forEach((n) => n.remove()); }
  });

  // Arriving: lift the curtain off the new page.
  const root = document.documentElement;
  if (!root.classList.contains("fast-arrive")) return;
  let data = null;
  try { data = JSON.parse(sessionStorage.getItem(KEY) || "null"); sessionStorage.removeItem(KEY); } catch {}
  const show = () => {
    const el = curtain(data ? data.name : "", data ? data.img : "");
    el.classList.add("is-arriving");
    el.querySelector(".fx-name span").style.transform = "none";
    document.body.append(el);
    document.body.classList.add("fx-settle");
    root.classList.remove("fast-arrive");
    const img = el.querySelector("img");
    const lift = () => requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add("go")));
    if (img && !img.complete) { img.onload = img.onerror = lift; setTimeout(lift, 400); } else lift();
    setTimeout(() => el.remove(), 1200);
  };
  if (document.body) show(); else document.addEventListener("DOMContentLoaded", show);
})();
