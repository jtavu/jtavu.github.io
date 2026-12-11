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
