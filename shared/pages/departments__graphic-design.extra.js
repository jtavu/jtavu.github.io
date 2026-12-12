/* Graphic Design signature: the three FAST lettering pieces print themselves as you reach them.
   Each one gets a red plate (a recoloured copy of the photo) that lands a little off register,
   then the black key plate is pulled across, then the red snaps into place and disappears under it.
   Plays once per piece. Reduced motion or no JS: the photos are shown as they are. */
(function () {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var pieces = document.querySelectorAll(".gd-pull");
  if (!pieces.length || !("IntersectionObserver" in window)) return;

  // Ink filter: paper stays white, the darks print in FAST red (#a60000).
  var ns = "http://www.w3.org/2000/svg";
  var svg = document.createElementNS(ns, "svg");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("width", "0"); svg.setAttribute("height", "0");
  svg.style.position = "absolute";
  svg.innerHTML = '<filter id="gd-red-ink" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="' +
    ".0744 .2503 .0252 0 .651 " + ".2126 .7152 .0722 0 0 " + ".2126 .7152 .0722 0 0 " + '0 0 0 1 0"/></filter>';
  document.body.appendChild(svg);

  // A different misregistration for each pull, like hand-pulled prints.
  var offs = [[7, -5, -0.6], [-6, 4, 0.5], [5, 6, -0.4]];
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      var f = e.target;
      f.style.setProperty("--fw", (f.offsetWidth + 30) + "px");
      // Let the lazy photo finish loading so the pull never wipes in an empty frame.
      var img = f.querySelector("img");
      var go = function () { f.classList.add("gd-pulled"); };
      if (img.complete) requestAnimationFrame(go); else img.addEventListener("load", go, { once: true });
    });
  }, { threshold: 0.55 });

  Array.prototype.forEach.call(pieces, function (f, i) {
    var img = f.querySelector("img");
    if (!img) return;
    img.loading = "eager";
    var plate = img.cloneNode(false);
    plate.className = "gd-plate"; plate.alt = ""; plate.setAttribute("aria-hidden", "true");
    var blade = document.createElement("span");
    blade.className = "gd-squeegee"; blade.setAttribute("aria-hidden", "true");
    var o = offs[i % offs.length];
    f.style.setProperty("--mx", o[0] + "px"); f.style.setProperty("--my", o[1] + "px"); f.style.setProperty("--mr", o[2] + "deg");
    f.append(plate, blade);
    f.style.setProperty("--d", i * 220 + "ms");
    f.classList.add("gd-armed");
    io.observe(f);
  });
})();
