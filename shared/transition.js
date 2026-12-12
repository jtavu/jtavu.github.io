/* FAST page transition v5: the browser runs it from transition.css. This only keeps older page-specific
   exit effects (like the Beauty page's) from blocking internal links, and clears an old arrival flag. */
(() => {
  try { sessionStorage.removeItem("fast-transition"); } catch {}
  document.documentElement.classList.remove("fast-arrive");
  const clean = (p) => (p.replace(/\.html$/, "").replace(/\/index$/, "/") || "/");
  addEventListener("click", (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest && e.target.closest("a[href]");
    if (!a || (a.target && a.target !== "_self") || a.hasAttribute("download")) return;
    const raw = a.getAttribute("href") || "";
    if (raw.startsWith("#") || raw.startsWith("mailto:") || raw.startsWith("tel:")) return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin || clean(url.pathname) === clean(location.pathname)) return;
    if (/\.(jpe?g|png|webp|gif|mp4|mov|pdf|zip)$/i.test(url.pathname)) return;
    e.stopPropagation();
  }, true);
})();
