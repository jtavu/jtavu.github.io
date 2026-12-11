/* Shared FAST chrome: header state on subpages, animated menu, footer newsletter (posts to the Sheet). */
// Google Apps Script web app that appends rows to "FAST Website Submissions". See HANDOFF.md.
const FAST_FORMS_ENDPOINT = "https://script.google.com/macros/s/AKfycbzukTkpvziV2o8oisu2h0eRAsEzUfavN7jlxgPeLttCMaOCJEZmzUInyXzKm8ydQ7Hg7A/exec";
(() => {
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
