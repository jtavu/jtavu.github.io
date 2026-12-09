/* Departments dropdown: hover or tap the + on desktop, tap the + inside the phone menu. Esc and outside clicks close it. */
(() => {
  const box = document.querySelector(".nav-dept");
  if (!box) return;
  const btn = box.querySelector(".nav-dept-toggle");
  const menu = box.querySelector(".nav-dept-menu");
  box.querySelectorAll(".nav-dept-menu li").forEach((li, k) => li.style.setProperty("--k", k));
  const phone = matchMedia("(max-width: 700px)");
  const set = (open) => {
    box.classList.toggle("is-open", open);
    btn.setAttribute("aria-expanded", String(open));
    btn.setAttribute("aria-label", open ? "Hide departments" : "Show departments");
  };
  let t;
  box.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse" && !phone.matches) { clearTimeout(t); set(true); } });
  box.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse" && !phone.matches) t = setTimeout(() => set(false), 160); });
  btn.addEventListener("click", (e) => { e.stopPropagation(); set(!box.classList.contains("is-open")); });
  box.addEventListener("focusout", (e) => { if (!phone.matches && !box.contains(e.relatedTarget)) set(false); });
  document.addEventListener("click", (e) => { if (!box.contains(e.target)) set(false); });
  addEventListener("keydown", (e) => { if (e.key === "Escape" && box.classList.contains("is-open")) { set(false); btn.focus(); } });
  menu.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => set(false)));
})();
