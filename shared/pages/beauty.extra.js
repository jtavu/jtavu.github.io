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
