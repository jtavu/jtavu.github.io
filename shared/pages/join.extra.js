/* Join Us motion: entrance reveals, department tile wipe, and a smooth glide from a department tile to the form
   (no page reload) that ticks that department. Without JS the tiles still link to ?department=…#application. */
(() => {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const root = document.documentElement;
  if (!still) root.classList.add("jn-js");
  const dir = document.querySelector(".fast-directory");
  if (dir) dir.querySelectorAll(":scope > div > a").forEach((a, k) => a.style.setProperty("--k", k));

  // reveal on scroll position (works with fast jumps)
  let todo = [];
  const collect = () => {
    const form = document.querySelector("#application form");
    const fields = form ? [...form.children] : [];
    fields.forEach((f) => f.classList.add("jn-f"));
    todo = [document.querySelector(".editorial-intro"), dir, dir && dir.querySelector("h2"),
            ...document.querySelectorAll(".editorial-rule h2"), ...fields].filter(Boolean).filter((el) => !el.classList.contains("is-in"));
  };
  const check = () => {
    const line = innerHeight * .92;
    todo = todo.filter((el) => { if (el.getBoundingClientRect().top < line) { el.classList.add("is-in"); return false; } return true; });
  };
  let q = false;
  addEventListener("scroll", () => { if (!q) { q = true; requestAnimationFrame(() => { q = false; check(); }); } }, { passive: true });
  addEventListener("resize", check);
  const start = () => { collect(); requestAnimationFrame(() => requestAnimationFrame(check)); };
  if (document.readyState === "complete") start(); else addEventListener("load", start);
  setTimeout(() => { collect(); check(); }, 300); // the form is injected by site.js

  // department tile -> glide to the form and tick it
  const pick = (name) => {
    const box = [...document.querySelectorAll('#application input[name="departments"]')].find((b) => b.value === name);
    const app = document.getElementById("application");
    if (!app) return false;
    app.scrollIntoView({ behavior: still ? "auto" : "smooth", block: "start" });
    if (box) {
      box.checked = true;
      const row = box.closest("label") || box.parentElement;
      setTimeout(() => { row.classList.remove("jn-pick"); void row.offsetWidth; row.classList.add("jn-pick"); }, still ? 0 : 650);
    }
    const first = [...app.querySelectorAll("input:not([type=checkbox]):not([type=hidden]), select, textarea")]
      .find((f) => f.offsetParent && !f.closest("[aria-hidden='true']") && f.tabIndex !== -1);
    if (first) setTimeout(() => first.focus({ preventScroll: true }), still ? 0 : 900);
    history.replaceState(null, "", "?department=" + encodeURIComponent(name) + "#application");
    return true;
  };
  if (dir) dir.addEventListener("click", (e) => {
    const a = e.target.closest("a[href*='department=']");
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const name = new URL(a.href, location.href).searchParams.get("department");
    if (name && pick(name)) e.preventDefault();
  });
})();

/* Join v2.1: pointer light, an occasional tube flicker, and a quiet sign-off under the form. */
(() => {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const amb = document.createElement("div"); amb.className = "jn-amb"; amb.setAttribute("aria-hidden", "true");
  document.body.prepend(amb);
  if (!still) {
    let q = false, x = 0, y = 0;
    addEventListener("pointermove", (e) => { x = e.clientX; y = e.clientY; if (!q) { q = true; requestAnimationFrame(() => { q = false;
      amb.style.setProperty("--mx", x + "px"); amb.style.setProperty("--my", y + "px"); }); } }, { passive: true });
    const tube = document.querySelector(".jn-tube");
    if (tube) { const hum = () => { tube.classList.remove("is-hum"); void tube.offsetWidth; tube.classList.add("is-hum"); setTimeout(hum, 7000 + Math.random() * 6000); };
      setTimeout(hum, 6000); }
  }
  const form = document.querySelector(".editorial-rule form");
  if (form && !document.querySelector(".jn-sign")) {
    const s = document.createElement("p"); s.className = "jn-sign"; s.innerHTML = '<i aria-hidden="true"></i>See you at the next show';
    form.closest(".editorial-rule").append(s);
  }
})();

/* Join v2.2: JOIN FAST lights up letter by letter like neon, flickering on with the tube instead of sliding up. */
(() => {
  const h = document.querySelector(".editorial-intro h1");
  if (!h || h.dataset.neon) return;
  h.dataset.neon = "1";
  const text = h.textContent;
  h.setAttribute("aria-label", text.trim());
  let k = 0;
  h.innerHTML = [...text].map((c) => c === " " ? " " :
    `<span class="jn-l" aria-hidden="true" style="--fd:${(0.35 + ((k++ * 7) % 11) * 0.09).toFixed(2)}s;--fv:${k % 3}">${c}</span>`).join("");
  // one stubborn letter catches late, like a real tube
  const ls = h.querySelectorAll(".jn-l");
  if (ls.length > 3) ls[ls.length - 3].classList.add("jn-late");
})();

/* Join v3: the chosen department stays lit. */
(() => {
  const dir = document.querySelector(".fast-directory");
  if (!dir) return;
  const mark = (name) => dir.querySelectorAll("a[href*='department=']").forEach((a) =>
    a.classList.toggle("is-picked", new URL(a.href, location.href).searchParams.get("department") === name));
  dir.addEventListener("click", (e) => { const a = e.target.closest("a[href*='department=']"); if (a) mark(new URL(a.href, location.href).searchParams.get("department")); });
  const q = new URLSearchParams(location.search).get("department"); if (q) mark(q);
})();

/* Join v4: FAST glows red. */
(() => {
  const ls = [...document.querySelectorAll(".editorial-intro h1 .jn-l")];
  const h = document.querySelector(".editorial-intro h1");
  if (!h || !ls.length) return;
  const words = (h.getAttribute("aria-label") || "").split(/\s+/);
  const first = words[0] ? words[0].length : 0;
  ls.forEach((l, i) => { if (i >= first) l.classList.add("jn-red"); });
})();

/* Join v4.1: build the hanging tube light hardware. */
(() => {
  const t = document.querySelector(".jn-tube");
  if (!t || t.childElementCount) return;
  t.innerHTML = '<i class="jt-wire l"></i><i class="jt-wire r"></i><i class="jt-housing"></i><i class="jt-glass"></i><i class="jt-cap l"></i><i class="jt-cap r"></i>';
})();
