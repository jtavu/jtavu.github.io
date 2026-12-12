/* Past Runways signature: contact sheet + light table.
   - Every frame on a photographer's film strip lifts on hover; click or tap it and it flies off the sheet into a lightbox
     (arrows / swipe / keyboard to move through that photographer's frames, Esc or tap outside to close).
   - The show index under the header highlights the show you are looking at.
   - Mouse users can drag a strip sideways; arrow buttons scroll it.
   Without JS frames link to the full photo. Under reduced motion the lightbox still works but nothing animates. */
(() => {
  const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const shows = [...document.querySelectorAll(".ar-show")];
  const strips = [...document.querySelectorAll(".ar-strip")];

  strips.forEach((strip) => {
    const by = strip.previousElementSibling;
    if (!by || !by.classList.contains("ar-by")) return;
    // arrow buttons
    const nav = document.createElement("span");
    nav.className = "ar-arrows";
    nav.innerHTML = '<button type="button" aria-label="Scroll photos left"><svg class="fa-arrow" viewBox="0 0 16 16" aria-hidden="true" focusable="false" style="width:.9em;height:.9em;vertical-align:-.08em;overflow:visible;transform:rotate(180deg)"><path d="M2 8h11.5M8.8 3.3 13.5 8l-4.7 4.7" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg></button><button type="button" aria-label="Scroll photos right"><svg class="fa-arrow" viewBox="0 0 16 16" aria-hidden="true" focusable="false" style="width:.9em;height:.9em;vertical-align:-.08em;overflow:visible"><path d="M2 8h11.5M8.8 3.3 13.5 8l-4.7 4.7" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg></button>';
    by.append(nav);
    const [l, r] = nav.querySelectorAll("button");
    const step = (d) => strip.scrollBy({ left: d * strip.clientWidth * 0.8, behavior: RM ? "auto" : "smooth" });
    l.onclick = () => step(-1); r.onclick = () => step(1);
    const upd = () => { l.disabled = strip.scrollLeft < 4; r.disabled = strip.scrollLeft + strip.clientWidth > strip.scrollWidth - 4; };
    strip.addEventListener("scroll", upd, { passive: true }); addEventListener("resize", upd); upd();

    // mouse drag to scroll the sheet
    let drag = null;
    strip.addEventListener("pointerdown", (e) => {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      drag = { x: e.clientX, left: strip.scrollLeft, moved: false };
    });
    strip.addEventListener("pointermove", (e) => {
      if (!drag) return;
      const dx = e.clientX - drag.x;
      if (!drag.moved && Math.abs(dx) > 5) { drag.moved = true; strip.classList.add("is-drag"); }
      if (drag.moved) strip.scrollLeft = drag.left - dx;
    });
    addEventListener("pointerup", () => {
      if (!drag) return;
      const moved = drag.moved; drag = null;
      if (moved) { strip.dataset.justDragged = "1"; setTimeout(() => { delete strip.dataset.justDragged; strip.classList.remove("is-drag"); }, 0); }
    });
    strip.addEventListener("dragstart", (e) => e.preventDefault());
  });

  // index highlight
  const links = [...document.querySelectorAll(".ar-idx a.ar-idx-show")];
  if (links.length) {
    let ticking = false;
    const mark = () => {
      ticking = false;
      const y = innerHeight * 0.35;
      let cur = null;
      shows.forEach((s) => { const r = s.getBoundingClientRect(); if (r.top < y && r.bottom > y) cur = s.id; });
      links.forEach((a) => a.classList.toggle("on", a.getAttribute("href") === "#" + cur));
      const on = links.find((a) => a.classList.contains("on"));
      if (on && on.parentElement.scrollWidth > on.parentElement.clientWidth) {
        const p = on.parentElement; const to = on.offsetLeft - (p.clientWidth - on.offsetWidth) / 2; if (Math.abs(p.scrollLeft - to) > 2) p.scrollLeft = to;
      }
    };
    addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(mark); } }, { passive: true });
    mark();
  }

  // lightbox
  if (typeof HTMLDialogElement !== "function") return;
  const lb = document.createElement("dialog");
  lb.className = "ar-lb"; lb.setAttribute("aria-label", "Photo viewer");
  lb.innerHTML = '<div class="ar-lb-stage"><img class="ar-lb-img" alt="" /></div>' +
    '<button type="button" class="ar-lb-x" aria-label="Close">&times;</button>' +
    '<button type="button" class="ar-lb-prev" aria-label="Previous photo"><svg class="fa-arrow" viewBox="0 0 16 16" aria-hidden="true" focusable="false" style="width:.9em;height:.9em;vertical-align:-.08em;overflow:visible;transform:rotate(180deg)"><path d="M2 8h11.5M8.8 3.3 13.5 8l-4.7 4.7" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg></button>' +
    '<button type="button" class="ar-lb-next" aria-label="Next photo"><svg class="fa-arrow" viewBox="0 0 16 16" aria-hidden="true" focusable="false" style="width:.9em;height:.9em;vertical-align:-.08em;overflow:visible"><path d="M2 8h11.5M8.8 3.3 13.5 8l-4.7 4.7" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg></button>' +
    '<p class="ar-lb-bar" aria-live="polite"></p>';
  document.body.append(lb);
  const big = lb.querySelector(".ar-lb-img"), bar = lb.querySelector(".ar-lb-bar");
  let set = [], i = 0, from = null;

  const fly = (thumb, reverse) => {
    if (RM || !thumb || !big.animate) return Promise.resolve();
    const a = thumb.getBoundingClientRect(), b = big.getBoundingClientRect();
    if (!a.width || !b.width) return Promise.resolve();
    const t = `translate(${a.left - b.left}px, ${a.top - b.top}px) scale(${a.width / b.width}, ${a.height / b.height})`;
    const k = reverse ? [{ transform: "none" }, { transform: t }] : [{ transform: t }, { transform: "none" }];
    return big.animate(k, { duration: reverse ? 320 : 480, easing: "cubic-bezier(.16,1,.3,1)" }).finished.catch(() => {});
  };
  const label = () => {
    const fr = set[i], strip = fr.closest(".ar-strip, .ar-bts-grid");
    const by = strip.previousElementSibling && strip.previousElementSibling.classList.contains("ar-by")
      ? strip.previousElementSibling.firstChild.textContent.trim() : "";
    bar.textContent = [by, `${String(i + 1).padStart(2, "0")} of ${String(set.length).padStart(2, "0")}`].filter(Boolean).join(" · ");
  };
  const load = (n, anim) => {
    i = (n + set.length) % set.length;
    const im = set[i].querySelector("img");
    big.src = set[i].getAttribute("href"); big.alt = im.alt;
    label();
    if (anim && !RM && big.animate) big.animate([{ opacity: 0, transform: `translateX(${anim * 40}px)` }, { opacity: 1, transform: "none" }], { duration: 320, easing: "ease-out" });
  };
  const open = (fr) => {
    set = [...fr.closest(".ar-strip, .ar-bts-grid").querySelectorAll(".ar-fr")];
    from = fr;
    load(set.indexOf(fr));
    lb.showModal();
    fr.classList.add("is-lifted");
    const go = () => fly(fr.querySelector("img")).then(() => fr.classList.remove("is-lifted"));
    big.complete && big.naturalWidth ? go() : (big.onload = () => { big.onload = null; go(); });
  };
  const close = () => {
    const fr = set[i];
    fr.scrollIntoView({ block: "nearest", inline: "nearest" });
    fly(fr.querySelector("img"), true).then(() => lb.close());
  };
  document.addEventListener("click", (e) => {
    const fr = e.target.closest(".ar-fr");
    if (!fr || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    const strip = fr.closest(".ar-strip");
    if (strip && strip.dataset.justDragged) return;
    open(fr);
  });
  lb.querySelector(".ar-lb-x").onclick = close;
  lb.querySelector(".ar-lb-prev").onclick = () => load(i - 1, -1);
  lb.querySelector(".ar-lb-next").onclick = () => load(i + 1, 1);
  lb.addEventListener("click", (e) => { if (e.target === lb || e.target.classList.contains("ar-lb-stage")) close(); });
  lb.addEventListener("cancel", (e) => { e.preventDefault(); close(); });
  lb.addEventListener("close", () => { if (from) set[i].focus({ preventScroll: true }); });
  lb.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") load(i + 1, 1);
    if (e.key === "ArrowLeft") load(i - 1, -1);
  });
  let sx = null;
  lb.addEventListener("touchstart", (e) => { sx = e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true });
  lb.addEventListener("touchend", (e) => {
    if (sx == null) return;
    const dx = e.changedTouches[0].clientX - sx; sx = null;
    if (Math.abs(dx) > 50) dx < 0 ? load(i + 1, 1) : load(i - 1, -1);
  });
})();

/* John (Dec 11): on phones each film strip gets dots and a Swipe cue under it, so people know to go through the photos.
   The dots follow the swipe; the cue fades after the first swipe. */
(function () {
  if (!matchMedia("(max-width: 700px)").matches) return;
  var ns = "http://www.w3.org/2000/svg";
  document.querySelectorAll(".ar-strip").forEach(function (strip) {
    var frames = strip.querySelectorAll(".ar-fr");
    if (frames.length < 2) return;
    var bar = document.createElement("div");
    bar.className = "ar-dots"; bar.setAttribute("aria-hidden", "true");
    var dots = document.createElement("span"); dots.className = "ar-dots-row";
    for (var i = 0; i < frames.length; i++) { var b = document.createElement("i"); if (!i) b.className = "on"; dots.appendChild(b); }
    var cue = document.createElement("span"); cue.className = "ar-swipe";
    cue.innerHTML = 'Swipe<svg viewBox="0 0 16 16" focusable="false"><path d="M2 8h11.5M8.8 3.3 13.5 8l-4.7 4.7" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    bar.appendChild(dots); bar.appendChild(cue);
    strip.parentNode.insertBefore(bar, strip.nextSibling);
    var cur = 0, raf = 0;
    var paint = function () {
      raf = 0;
      var max = strip.scrollWidth - strip.clientWidth;
      var n = max > 0 ? Math.round(strip.scrollLeft / max * (frames.length - 1)) : 0;
      if (n !== cur) { dots.children[cur].className = ""; dots.children[n].className = "on"; cur = n; }
      if (strip.scrollLeft > 30) bar.classList.add("is-swiped");
    };
    strip.addEventListener("scroll", function () { if (!raf) raf = requestAnimationFrame(paint); }, { passive: true });
  });
})();
