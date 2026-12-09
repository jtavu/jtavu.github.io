/* Shared FAST chrome: header state on subpages, animated menu, footer newsletter (posts to the Sheet). */
// Google Apps Script web app that appends rows to "FAST Website Submissions". See HANDOFF.md.
const FAST_FORMS_ENDPOINT = "https://script.google.com/macros/s/AKfycbzukTkpvziV2o8oisu2h0eRAsEzUfavN7jlxgPeLttCMaOCJEZmzUInyXzKm8ydQ7Hg7A/exec";
(() => {
  const header = document.querySelector(".site-header");
  const menu = header && header.querySelector(".menu");
  const nav = header && header.querySelector(".site-nav");

  // Subpages: header turns solid once the page scrolls (the homepage drives its own header).
  if (header && document.body.classList.contains("sub")) {
    const dark = () => document.body.classList.contains("page-dark");
    const tick = () => {
      header.classList.toggle("is-solid", scrollY > 40);
      const under = document.elementFromPoint(innerWidth / 2, header.offsetHeight + 4);
      header.classList.toggle("is-dark", scrollY > 40 && !!(under && under.closest(".is-dark-band, footer")));
      header.style.setProperty("--scroll", Math.min(1, scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight)));
    };
    addEventListener("scroll", tick, { passive: true });
    tick();
    void dark;
  }

  // Menu: overlay with staggered links, scroll lock, Esc / link / outside tap to close.
  if (menu && nav) {
    const links = [...nav.querySelectorAll("a")];
    // Stagger the top-level items; the departments dropdown inherits its parent's slot.
    const top = [...nav.children];
    top.forEach((el, i) => el.style.setProperty("--i", i));
    nav.style.setProperty("--n", top.length);
    if (!menu.querySelector(".menu-plus")) menu.innerHTML = 'Menu <span class="menu-plus" aria-hidden="true">+</span>';
    const phone = matchMedia("(max-width: 700px)");
    const setMenu = (open, restoreFocus) => {
      nav.classList.toggle("open", open);
      header.classList.toggle("menu-open", open);
      document.documentElement.classList.toggle("menu-locked", open);
      menu.setAttribute("aria-expanded", String(open));
      menu.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      if (open) setTimeout(() => links[0] && links[0].focus({ preventScroll: true }), 160);
      else if (restoreFocus) menu.focus();
    };
    menu.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
    links.forEach((a) => a.addEventListener("click", () => setMenu(false)));
    // first focusable item for the open menu
    links.sort((a, b) => (a.compareDocumentPosition(b) & 2 ? 1 : -1));
    nav.addEventListener("click", (e) => { if (e.target === nav) setMenu(false); });
    document.addEventListener("click", (e) => { if (nav.classList.contains("open") && !e.target.closest(".site-header")) setMenu(false); });
    addEventListener("keydown", (e) => { if (e.key === "Escape" && nav.classList.contains("open")) setMenu(false, true); });
    phone.addEventListener && phone.addEventListener("change", (e) => { if (!e.matches) setMenu(false); });
    window.fastSetMenu = setMenu;
  }

  // Footer: reveal, Stay Updated field, real submission into the "Newsletter" tab.
  const ft = document.querySelector(".ft");
  if (!ft || ft.dataset.wired) return;
  ft.dataset.wired = "1";
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { ft.classList.add("is-in"); io.disconnect(); } }, { threshold: 0.25 });
    io.observe(ft);
  } else ft.classList.add("is-in");
  const box = ft.querySelector(".ft-news"), open = box.querySelector(".ft-news-open");
  const form = box.querySelector(".ft-news-form"), input = form.querySelector('input[type="email"]'), send = form.querySelector(".ft-news-send");
  const err = box.querySelector(".ft-news-error");
  const setState = (s) => {
    box.dataset.state = s;
    const on = s === "open";
    open.setAttribute("aria-expanded", on);
    input.tabIndex = send.tabIndex = on ? 0 : -1;
    if (on) setTimeout(() => input.focus(), 250);
  };
  open.addEventListener("click", () => setState("open"));
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const v = input.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) || v.length > 200) { err.textContent = "Please enter a valid email address."; input.focus(); return; }
    err.textContent = "";
    const hp = form.querySelector('input[name="website"]');
    if (hp && hp.value) { input.value = ""; setState("sent"); return; }
    const body = new URLSearchParams({ form: "newsletter", email: v, source: location.pathname, website: "" });
    send.disabled = true;
    try {
      const r = await fetch(FAST_FORMS_ENDPOINT, { method: "POST", body });
      const result = await r.json();
      if (!r.ok || !result.ok) throw new Error(result.error || String(r.status));
      input.value = "";
      setState("sent");
    } catch {
      err.textContent = "Something went wrong. Please try again in a minute.";
    } finally { send.disabled = false; }
  });
  input.addEventListener("keydown", (e) => { if (e.key === "Escape" && !input.value) setState("idle"); });
  document.addEventListener("click", (e) => { if (box.dataset.state === "open" && !box.contains(e.target) && !input.value) setState("idle"); });
  ft.querySelectorAll(".ft-icon.is-todo").forEach((a) => a.addEventListener("click", (e) => e.preventDefault()));
})();
