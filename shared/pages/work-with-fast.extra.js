/* Work with FAST (Dec 11, demo): a quiet fade-up on scroll, and "Start here" links pick the matching Type on the form. */
(() => {
  const root = document.querySelector(".wwf");
  if (!root) return;

  // fade-up: only runs when html.motion is set (prefers-reduced-motion off)
  const items = [...root.querySelectorAll(".wwf-rise")];
  if (document.documentElement.classList.contains("motion") && "IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add("wwf-in");
        io.unobserve(e.target);
      });
    }, { rootMargin: "0px 0px -8% 0px" });
    items.forEach((el) => io.observe(el));
    setTimeout(() => items.forEach((el) => el.classList.add("wwf-in")), 4000); // never leave content hidden
  } else {
    items.forEach((el) => el.classList.add("wwf-in"));
  }

  // "Start here" picks the partnership type on the form and focuses the first field
  root.addEventListener("click", (event) => {
    const link = event.target.closest("[data-wwf-type]");
    if (!link) return;
    const select = root.querySelector('.wwf-form select[name="type"]');
    if (!select) return;
    select.value = link.dataset.wwfType;
    select.closest(".fast-field")?.classList.add("wwf-picked");
    const name = root.querySelector('.wwf-form input[name="name"]');
    if (name) setTimeout(() => name.focus({ preventScroll: true }), 500);
  });
})();
