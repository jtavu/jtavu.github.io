/* Marketing @fastcal story: progress bars advance slowly through the posts while the phone is in view.
   Tap left/right or use arrow keys to step. Without JS the first photo and bar show as a still. */
(function () {
  var feed = document.querySelector(".mk-feed");
  if (!feed) return;
  var screen = feed.querySelector(".mk-phone-screen");
  var slides = feed.querySelectorAll(".mk-story li");
  var bars = feed.querySelectorAll(".mk-story-bars span");
  var tiles = feed.querySelectorAll(".mk-feed-grid a");
  var toggle = feed.querySelector(".mk-story-toggle");
  var prevBtn = feed.querySelector(".mk-story-prev");
  var nextBtn = feed.querySelector(".mk-story-next");
  var n = slides.length;
  if (!n || !screen) return;

  var reduce = matchMedia("(prefers-reduced-motion: reduce)");
  var DURATION = 6500;
  var cur = 0, progress = 0, last = 0, raf = 0;
  var inView = false, paused = false;

  function setBars() {
    for (var i = 0; i < n; i++) {
      bars[i].classList.toggle("is-done", i < cur || (reduce.matches && i === cur));
      bars[i].classList.toggle("is-cur", i === cur);
    }
    bars[cur].style.setProperty("--p", reduce.matches ? 1 : progress.toFixed(4));
  }

  function show(i) {
    cur = (i + n) % n;
    progress = 0;
    for (var k = 0; k < n; k++) {
      slides[k].classList.toggle("is-on", k === cur);
      if (tiles[k]) tiles[k].classList.toggle("is-on", k === cur);
    }
    for (var b = 0; b < n; b++) bars[b].style.removeProperty("--p");
    setBars();
    // Warm the next photo so the swap never shows an empty frame.
    var nextImg = slides[(cur + 1) % n].querySelector("img");
    if (nextImg && nextImg.loading === "lazy") nextImg.loading = "eager";
  }

  function playing() { return inView && !paused && !reduce.matches && !document.hidden; }

  function tick(t) {
    raf = 0;
    if (!playing()) return;
    if (last) progress += (t - last) / DURATION;
    last = t;
    if (progress >= 1) show(cur + 1);
    else bars[cur].style.setProperty("--p", progress.toFixed(4));
    raf = requestAnimationFrame(tick);
  }

  function sync() {
    last = 0;
    if (playing()) { if (!raf) raf = requestAnimationFrame(tick); }
    else if (raf) { cancelAnimationFrame(raf); raf = 0; }
    toggle.hidden = reduce.matches;
    toggle.setAttribute("aria-label", paused ? "Play" : "Pause");
  }

  feed.classList.add("is-live");
  prevBtn.hidden = false;
  nextBtn.hidden = false;
  screen.tabIndex = 0;
  show(0);

  prevBtn.addEventListener("click", function () { show(cur - 1); sync(); });
  nextBtn.addEventListener("click", function () { show(cur + 1); sync(); });
  toggle.addEventListener("click", function () { paused = !paused; sync(); });
  screen.addEventListener("keydown", function (e) {
    if (e.key === "ArrowLeft") { show(cur - 1); sync(); e.preventDefault(); }
    else if (e.key === "ArrowRight") { show(cur + 1); sync(); e.preventDefault(); }
  });

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      inView = entries[entries.length - 1].isIntersecting;
      sync();
    }, { threshold: 0.35 }).observe(screen);
  } else {
    inView = true;
  }
  document.addEventListener("visibilitychange", sync);
  if (reduce.addEventListener) reduce.addEventListener("change", function () { show(cur); sync(); });
  sync();
})();
