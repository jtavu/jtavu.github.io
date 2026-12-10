/* One signature effect per Hi Fi page (Graphic Design, Marketing, Professional Development, Sustainability, Runway).
   Builds its extra layers from the existing markup, so the page HTML stays as built from Figma. */
(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const root = document.documentElement;
  const page = location.pathname.replace(/\.html$/, "").replace(/\/$/, "");
  const $ = (s, el = document) => [...el.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const wait = root.classList.contains("fast-arrive") ? 650 : 0;
  const inView = (el, pad = 0) => { const r = el.getBoundingClientRect(); return r.bottom > -pad && r.top < innerHeight + pad; };
  const rand = (a, b) => a + Math.random() * (b - a);

  // ---------- Graphic Design: spotlights you steer over the merch table ----------
  if (page.endsWith("/graphic-design")) {
    const hero = document.querySelector(".gd-hero");
    const photo = hero && hero.querySelector('img[src*="gd-hero"]');
    const title = hero && hero.querySelector(".gd-title");
    if (photo && title) {
      // title letters flicker on one by one like stage lights
      title.setAttribute("aria-label", title.textContent.replace(/\s+/g, " ").trim());
      const walk = (node) => [...node.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          [...n.textContent].forEach((ch) => {
            if (/\s/.test(ch)) { frag.append(ch); return; }
            const s = document.createElement("span");
            s.className = "sig-l"; s.textContent = ch; s.setAttribute("aria-hidden", "true");
            s.style.setProperty("--fd", Math.round(rand(0, 650)) + "ms");
            frag.append(s);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && n.tagName !== "BR") walk(n);
      });
      walk(title);

      const phone = () => innerWidth <= 700;
      // rest positions as fractions of the photo box: left spot on the zines, right spot on the t-shirt
      const rest = () => phone()
        ? [{ x: .22, y: .36, rx: .34, ry: .27 }, { x: .84, y: .64, rx: .32, ry: .27 }]
        : [{ x: .17, y: .33, rx: .17, ry: .37 }, { x: .86, y: .42, rx: .15, ry: .41 }];
      const from = [{ x: -.35, y: 1.15 }, { x: 1.35, y: -.25 }];
      const cur = { x: .5, y: .45, r: 0, tx: .5, ty: .45, tr: 0 };
      const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
      let t0 = performance.now() + wait, lit = false, inside = false;
      const ease = (t) => 1 - Math.pow(1 - t, 3);

      hero.addEventListener("pointermove", (e) => {
        const r = photo.getBoundingClientRect();
        cur.tx = (e.clientX - r.left) / r.width; cur.ty = (e.clientY - r.top) / r.height; inside = true;
      });
      hero.addEventListener("pointerleave", () => { inside = false; });

      const layer = (x, y, rx, ry) =>
        `radial-gradient(${rx.toFixed(1)}px ${ry.toFixed(1)}px at ${x.toFixed(1)}px ${y.toFixed(1)}px, #000 0%, #000 42%, rgba(0,0,0,.55) 70%, transparent 100%)`;
      const frame = (now) => {
        requestAnimationFrame(frame);
        if (!inView(hero)) return;
        const box = photo.getBoundingClientRect(), W = box.width, H = box.height;
        const t = clamp((now - t0) / 2400), e = ease(t), R = rest();
        const spots = R.map((s, i) => {
          const wob = Math.sin(t * Math.PI * 2.2 + i * 2) * (1 - e) * .18;
          return { x: from[i].x + (s.x - from[i].x) * e + wob, y: from[i].y + (s.y - from[i].y) * e - wob * .6,
                   rx: s.rx * (.55 + .45 * e), ry: s.ry * (.55 + .45 * e) };
        });
        // third light: follows the cursor on desktop, drifts on its own on phones
        if (fine) { cur.tr = inside && t > .6 ? (phone() ? .3 : .13) : 0; }
        else { const k = now / 1000; cur.tx = .5 + Math.sin(k * .45) * .32; cur.ty = .5 + Math.sin(k * .73) * .28; cur.tr = t > .9 ? .26 : 0; }
        cur.x += (cur.tx - cur.x) * .16; cur.y += (cur.ty - cur.y) * .16; cur.r += (cur.tr - cur.r) * .12;
        const layers = spots.map((s) => layer(s.x * W, s.y * H, s.rx * W, s.ry * H));
        if (cur.r > .005) layers.push(layer(cur.x * W, cur.y * H, cur.r * W, cur.r * W * 1.15));
        layers.push("linear-gradient(rgba(0,0,0,.07), rgba(0,0,0,.07))");
        photo.style.setProperty("--spots", layers.join(", "));
        if (!lit && t > .45) { lit = true; title.classList.add("is-lit"); }
        // the title glows when a light passes over it
        const tr = title.getBoundingClientRect();
        const cx = (tr.left + tr.width / 2 - box.left) / W, cy = (tr.top + tr.height / 2 - box.top) / H;
        const near = Math.max(...[...spots, { x: cur.x, y: cur.y, rx: cur.r }].map((s) =>
          s.rx > .01 ? clamp(1 - Math.hypot((s.x - cx) / (s.rx * 2.2), (s.y - cy) / (s.rx * 2.2 * W / H))) : 0));
        title.style.setProperty("--glow", near.toFixed(2));
      };
      photo.style.setProperty("--spots", "linear-gradient(transparent, transparent)");
      root.classList.add("sig");
      requestAnimationFrame(frame);
    }
  }

  // ---------- Graphic Design: the echo sweater fans out strip by strip as you scroll, the copy prints line by line ----------
  if (page.endsWith("/graphic-design")) {
    const sec = document.querySelector(".gd-sweater");
    const img = sec && sec.querySelector('img[src*="gd-sweater"]');
    const stair = sec && sec.querySelector(".gd-stair");
    if (img) {
      const N = innerWidth <= 700 ? 18 : 30;
      const wrap = document.createElement("div");
      wrap.className = "abs gd-strips"; wrap.setAttribute("aria-hidden", "true");
      wrap.setAttribute("style", img.getAttribute("style"));
      const strips = Array.from({ length: N }, (_, i) => {
        const s = document.createElement("span");
        s.style.left = (i * 100 / N) + "%"; s.style.width = (100 / N) + "%";
        s.style.backgroundImage = `url("${img.getAttribute("src")}")`;
        s.style.backgroundSize = `${N * 100}% 100%`;
        s.style.backgroundPosition = `${N > 1 ? (i / (N - 1)) * 100 : 0}% 0`;
        wrap.append(s); return s;
      });
      img.after(wrap);
      img.classList.add("gd-strips-src");
      let lines = [];
      if (stair) {
        stair.innerHTML = stair.textContent.split("\n").map((l) => {
          const m = l.match(/^(\s*)(.*)$/);
          return `${m[1]}<span class="sig-line"><span>${m[2]}</span></span>`;
        }).join("\n");
        lines = [...stair.querySelectorAll(".sig-line")];
      }
      const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
      let mx = -1, hover = 0, hoverT = 0;
      if (fine) {
        wrap.style.pointerEvents = "auto";
        wrap.addEventListener("pointermove", (e) => { const r = wrap.getBoundingClientRect(); mx = (e.clientX - r.left) / r.width; hoverT = 1; });
        wrap.addEventListener("pointerleave", () => { hoverT = 0; });
      }
      const frame = (now) => {
        requestAnimationFrame(frame);
        if (!inView(sec, 200)) return;
        const r = wrap.getBoundingClientRect(), vh = innerHeight;
        const p = clamp((vh * .95 - r.top) / (vh * .75));
        const e = 1 - Math.pow(1 - p, 3), c = 1 - e;
        hover += (hoverT - hover) * .1;
        const W = r.width;
        // once it has settled, show the real photo (no seams); strips come back for hover or scrolling up
        const settled = e > .995 && hover < .01;
        sec.classList.toggle("gd-settled", settled);
        lines.forEach((l, k) => l.classList.toggle("is-in", e > .12 + k * (.8 / Math.max(1, lines.length))));
        if (settled) return;
        strips.forEach((s, i) => {
          const f = i / (N - 1);
          // collapsed onto the first copy, then fanned out; a wave rolls through while it settles
          const tx = -c * f * W * .82;
          let ty = c * Math.sin(i * .55 + now / 500) * 46 + c * 30;
          if (hover > .01 && mx >= 0) { const dx = f - mx; ty += -hover * 26 * Math.exp(-(dx * dx) / .004) + hover * Math.sin(i * .9 + now / 180) * 3; }
          s.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0)`;
          s.style.opacity = (0.35 + .65 * clamp(e * 1.4 - f * .4)).toFixed(2);
        });
      };
      requestAnimationFrame(frame);
      root.classList.add("sig");
    }
  }

  // ---------- Marketing: camera viewfinder over the shoot, @fastcal tag bursts hearts ----------
  if (page.endsWith("/marketing")) {
    const art = document.querySelector(".mk-words .art");
    const tag = document.querySelector(".mk-tag");
    if (art) {
      const vf = document.createElement("div");
      vf.className = "mk-vf"; vf.setAttribute("aria-hidden", "true");
      vf.innerHTML = '<i></i><i></i><i></i><i></i><span class="rec">REC</span><span class="mode">4K · 24FPS</span><span class="cross"></span><span class="tc">00:00:00:00</span>';
      const focus = document.createElement("div");
      focus.className = "mk-focus"; focus.setAttribute("aria-hidden", "true");
      focus.innerHTML = "<i></i><i></i><i></i><i></i>";
      art.append(vf, focus);
      const tc = vf.querySelector(".tc");
      let start = 0;
      const pad = (n) => String(n).padStart(2, "0");
      const tick = (now) => {
        requestAnimationFrame(tick);
        const r = art.getBoundingClientRect();
        const on = r.top < innerHeight * .55 && r.bottom > innerHeight * .45;
        vf.classList.toggle("is-on", on);
        if (!on) { start = 0; return; }
        if (!start) start = now;
        const f = Math.floor((now - start) / (1000 / 24));
        tc.textContent = `00:${pad(Math.floor(f / 1440) % 60)}:${pad(Math.floor(f / 24) % 60)}:${pad(f % 24)}`;
      };
      requestAnimationFrame(tick);
      // as each word lands: the viewfinder corners ease in a few px and a thin focus frame fades onto the word (no flash, no shutter)
      const lockOn = (w) => {
        const rg = document.createRange(); rg.selectNodeContents(w);
        const t = rg.getBoundingClientRect(), a = art.getBoundingClientRect();
        if (!t.width) return;
        const pad = t.height * .12;
        Object.assign(focus.style, { left: t.left - a.left - pad + "px", top: t.top - a.top - pad * .4 + "px", width: t.width + pad * 2 + "px", height: t.height + pad * .8 + "px" });
        [vf, focus].forEach((el) => { el.classList.remove("snap"); void el.offsetWidth; el.classList.add("snap"); });
      };
      $(".mk-words .word").forEach((w) => new MutationObserver(() => {
        if (w.classList.contains("is-on") && !w.dataset.flashed) { w.dataset.flashed = "1"; lockOn(w); }
        if (!w.classList.contains("is-on")) delete w.dataset.flashed;
      }).observe(w, { attributes: true, attributeFilter: ["class"] }));
    }
    if (tag && art) {
      const heart = '<svg viewBox="0 0 24 22" width="100%" height="100%"><path fill="currentColor" d="M12 21.4 10.6 20C5.4 15.4 2 12.3 2 8.5 2 5.4 4.4 3 7.5 3c1.7 0 3.4.8 4.5 2.1C13.1 3.8 14.8 3 16.5 3 19.6 3 22 5.4 22 8.5c0 3.8-3.4 6.9-8.6 11.5L12 21.4Z"/></svg>';
      const burst = (n) => {
        const x = tag.offsetLeft + tag.offsetWidth * .5, y = tag.offsetTop + tag.offsetHeight * .3;
        for (let i = 0; i < n; i++) {
          const h = document.createElement("span");
          h.className = "sig-heart"; h.innerHTML = heart; h.setAttribute("aria-hidden", "true");
          h.style.left = x + rand(-30, 30) + "px"; h.style.top = y + "px";
          h.style.setProperty("--hx", rand(-90, 90).toFixed(0) + "px");
          h.style.setProperty("--hy", rand(-230, -110).toFixed(0) + "px");
          h.style.setProperty("--hs", rand(.8, 1.7).toFixed(2));
          h.style.setProperty("--hr", rand(-35, 35).toFixed(0) + "deg");
          h.style.animationDelay = Math.round(i * 60) + "ms";
          art.append(h);
          setTimeout(() => h.remove(), 1600 + i * 60);
        }
      };
      let burstDone = false;
      new MutationObserver(() => { if (tag.classList.contains("is-in") && !burstDone) { burstDone = true; setTimeout(() => burst(12), 450); } })
        .observe(tag, { attributes: true, attributeFilter: ["class"] });
      tag.addEventListener("pointerenter", () => burst(7));
      setInterval(() => { if (burstDone && inView(tag) && !document.hidden) burst(2); }, 6500);
    }
  }

  // ---------- Professional Development: the flyers are dealt out from a stacked deck ----------
  if (page.endsWith("/professional-development")) {
    const pin = document.querySelector(".pd-pin");
    const track = pin && pin.querySelector(".pd-track");
    if (track) {
      const cards = $("li", track);
      cards.forEach((li, i) => li.style.setProperty("--i", i));
      const wide = matchMedia("(min-width: 701px)");
      const deal = () => {
        if (!wide.matches) {
          cards.forEach((li) => { li.style.translate = ""; li.style.rotate = ""; li.style.boxShadow = ""; });
          if (track.getBoundingClientRect().top < innerHeight * .85) track.classList.add("is-dealt");
          return;
        }
        const r = pin.getBoundingClientRect();
        const p = clamp(-r.top / Math.max(1, r.height - innerHeight));
        const s = clamp(r.top > 0 ? 0 : p / .3), e = 1 - Math.pow(1 - s, 3);
        const step = cards[1] ? cards[1].offsetLeft - cards[0].offsetLeft : 0;
        // individual translate/rotate so the cursor tilt (transform) still composes on top
        cards.forEach((li, i) => {
          const rot = (i % 2 ? 1 : -1) * (2 + i * 1.6) * (1 - e);
          li.style.translate = `${(-i * step * (1 - e)).toFixed(1)}px ${(i * -6 * (1 - e)).toFixed(1)}px`;
          li.style.rotate = rot.toFixed(2) + "deg";
          li.style.boxShadow = e < 1 ? `0 ${(14 * (1 - e)).toFixed(1)}px ${(30 * (1 - e)).toFixed(1)}px rgba(0,0,0,${(.22 * (1 - e)).toFixed(2)})` : "";
        });
      };
      addEventListener("scroll", deal, { passive: true });
      addEventListener("resize", deal);
      addEventListener("load", deal);
      deal();
      root.classList.add("sig");
    }
  }

  // ---------- Sustainability: a red thread stitches through the fabric letters ----------
  if (page.endsWith("/sustainability")) {
    const art = document.querySelector(".su-hero .art");
    if (art) {
      const ns = "http://www.w3.org/2000/svg";
      const d = "M -60 200 C 40 190, 110 380, 174 314 S 320 480, 452 423 S 630 610, 744 555 S 910 712, 1007 640 S 1260 770, 1500 690";
      // two copies of the thread: one behind the letters, one in front over the left half of each letter,
      // so it reads as going in and out of the fabric
      const over = [[40, 175], [330, 470], [640, 760], [880, 1010]];
      const make = (id, front) => {
        const svg = document.createElementNS(ns, "svg");
        svg.setAttribute("class", "su-thread" + (front ? " is-front" : "")); svg.setAttribute("viewBox", "0 0 1440 852");
        svg.setAttribute("preserveAspectRatio", "none"); svg.setAttribute("aria-hidden", "true");
        const clip = front ? `<clipPath id="${id}-c">${over.map(([a, b]) => `<rect x="${a}" y="0" width="${b - a}" height="852"/>`).join("")}</clipPath>` : "";
        svg.innerHTML = `<defs>${clip}<mask id="${id}" maskUnits="userSpaceOnUse" x="-100" y="0" width="1700" height="852"><path class="draw" d="${d}" fill="none" stroke="#fff" stroke-width="14" stroke-linecap="round"/></mask></defs>
          <g ${front ? `clip-path="url(#${id}-c)"` : ""}><path class="stitch" d="${d}" mask="url(#${id})"/></g>` +
          (front ? `<g class="needle"><path d="M -44 -2.5 L 18 -1 L 26 0 L 18 1 L -44 2.5 Z"/><ellipse cx="-36" cy="0" rx="5" ry="1.4" fill="#fff" stroke="none"/></g>` : "");
        return svg;
      };
      const back = make("su-sew-b", false), front = make("su-sew-f", true);
      art.prepend(back); art.append(front);
      const draws = [back, front].map((sv) => sv.querySelector(".draw")), draw = draws[0], needle = front.querySelector(".needle");
      const L = draw.getTotalLength();
      draws.forEach((p) => { p.style.strokeDasharray = `${L} ${L}`; p.style.strokeDashoffset = L; });
      const t0 = performance.now() + wait + 750, dur = 2600;
      const step = (now) => {
        const t = clamp((now - t0) / dur), e = t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
        const len = L * e;
        draws.forEach((p) => { p.style.strokeDashoffset = (L - len).toFixed(1); });
        const a = draw.getPointAtLength(Math.max(0, len)), b = draw.getPointAtLength(Math.min(L, len + 2));
        needle.setAttribute("transform", `translate(${a.x.toFixed(1)} ${a.y.toFixed(1)}) rotate(${(Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI).toFixed(1)})`);
        needle.style.opacity = t <= 0 ? 0 : t >= 1 ? 0 : 1;
        if (t < 1) requestAnimationFrame(step);
      };
      needle.style.opacity = 0;
      requestAnimationFrame(step);
    }
  }

  // ---------- Sustainability: the thread keeps stitching down the page as you scroll ----------
  if (page.endsWith("/sustainability")) {
    const band = document.querySelector(".su-band");
    if (band) {
      const ns = "http://www.w3.org/2000/svg";
      const svg = document.createElementNS(ns, "svg");
      svg.setAttribute("class", "su-seam"); svg.setAttribute("aria-hidden", "true");
      svg.innerHTML = '<path class="stitch"/><g class="needle"><path d="M -44 -2.5 L 18 -1 L 26 0 L 18 1 L -44 2.5 Z"/><ellipse cx="-36" cy="0" rx="5" ry="1.4" fill="#000" stroke="none"/></g>';
      band.append(svg);
      const draw = svg.querySelector(".stitch"), needle = svg.querySelector(".needle");
      let L = 1, W = 0, H = 0;
      // points as fractions of the band: in at the top left, along the top edge, then down the empty right margin
      const ptsWide = [[-.02, .03], [.2, .055], [.42, .025], [.64, .06], [.86, .03], [.93, .1], [.965, .25], [.915, .4], [.965, .55], [.915, .7], [.965, .85], [.94, 1.02]];
      const ptsPhone = [[-.02, .012], [.5, .022], [.955, .01], [.975, .2], [.94, .4], [.975, .6], [.94, .8], [.965, 1.02]];
      const build = () => {
        W = band.clientWidth; H = band.clientHeight;
        if (!W || !H) return;
        svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
        const P = (innerWidth <= 700 ? ptsPhone : ptsWide).map(([x, y]) => [x * W, y * H]);
        // smooth curve through the points (Catmull-Rom to Bezier)
        let d = `M ${P[0][0].toFixed(1)} ${P[0][1].toFixed(1)}`;
        for (let i = 0; i < P.length - 1; i++) {
          const a = P[i - 1] || P[i], b = P[i], c = P[i + 1], e = P[i + 2] || c;
          d += ` C ${(b[0] + (c[0] - a[0]) / 6).toFixed(1)} ${(b[1] + (c[1] - a[1]) / 6).toFixed(1)}, ${(c[0] - (e[0] - b[0]) / 6).toFixed(1)} ${(c[1] - (e[1] - b[1]) / 6).toFixed(1)}, ${c[0].toFixed(1)} ${c[1].toFixed(1)}`;
        }
        draw.setAttribute("d", d);
        L = draw.getTotalLength();
        paint();
      };
      // the stitch follows the scroll (slowly, a little behind), only while the band is on screen
      let shown = 0, target = 0, raf = 0;
      const paint = () => {
        const len = L * shown;
        // dashed stitches up to the needle, nothing after it
        const n = Math.floor(len / 24), rest = len - n * 24;
        draw.style.strokeDasharray = "14 10 ".repeat(n) + `${Math.min(14, rest).toFixed(1)} ${(L + 30).toFixed(0)}`;
        const a = draw.getPointAtLength(Math.max(0, len)), b = draw.getPointAtLength(Math.min(L, len + 2));
        needle.setAttribute("transform", `translate(${a.x.toFixed(1)} ${a.y.toFixed(1)}) rotate(${(Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI).toFixed(1)})`);
        needle.style.opacity = shown > .002 && shown < .995 ? 1 : 0;
      };
      const step = () => {
        raf = 0;
        shown += (target - shown) * .06;
        if (Math.abs(target - shown) < .0008) shown = target; else raf = requestAnimationFrame(step);
        paint();
      };
      const onScroll = () => {
        if (!inView(band, 100)) return;
        const r = band.getBoundingClientRect();
        target = Math.max(target, clamp((innerHeight * .92 - r.top) / (r.height + innerHeight * .35)));
        if (!raf && target !== shown) raf = requestAnimationFrame(step);
      };
      build();
      addEventListener("resize", build);
      addEventListener("load", build);
      addEventListener("scroll", onScroll, { passive: true });
      setTimeout(onScroll, wait + 400);
      window.__suSeam = () => { onScroll(); shown = target; paint(); };
    }
  }

  // ---------- Runway: paparazzi camera flashes ----------
  if (page.endsWith("/runway")) {
    const heroArt = document.querySelector(".rw-hero .art");
    const pop = (box, n, size = 1, spread = 1) => {
      for (let i = 0; i < n; i++) setTimeout(() => {
        const f = document.createElement("span");
        f.className = "rw-flash";
        f.style.left = rand(8, 92) + "%"; f.style.top = rand(10, 85) * spread + "%";
        f.style.width = rand(9, 17) * size + "%";
        box.append(f); setTimeout(() => f.remove(), 800);
      }, i * rand(160, 320));
    };
    if (heroArt) {
      const box = document.createElement("div"); box.className = "rw-flashes"; box.setAttribute("aria-hidden", "true");
      heroArt.append(box);
      setTimeout(() => pop(box, 3), wait + 400);
      const loop = () => { if (inView(heroArt) && !document.hidden) pop(box, Math.ceil(rand(0, 2))); setTimeout(loop, rand(2600, 5000)); };
      setTimeout(loop, wait + 2600);
    }
    // the contact sheet next to the tickets: a camera goes off over one frame at a time while it is on screen
    const sheet = document.querySelector(".rw-sheet");
    if (sheet) {
      const box = document.createElement("div"); box.className = "rw-flashes"; box.setAttribute("aria-hidden", "true");
      sheet.append(box);
      const shoot = () => { if (inView(sheet) && !document.hidden) pop(box, 1, 1.6); setTimeout(shoot, rand(2400, 4400)); };
      setTimeout(shoot, wait + 1200);
    }
    // a burst over each photo as it opens
    $(".rw-photo").forEach((ph) => {
      const host = ph.parentElement; host.style.position = host.style.position || "relative";
      const box = document.createElement("div"); box.className = "rw-flashes"; box.setAttribute("aria-hidden", "true");
      host.append(box);
      const place = () => Object.assign(box.style, { inset: "auto", left: ph.offsetLeft + "px", top: ph.offsetTop + "px", width: ph.offsetWidth + "px", height: ph.offsetHeight + "px" });
      let done = false;
      new MutationObserver(() => { if (ph.classList.contains("is-in") && !done) { done = true; place(); setTimeout(() => pop(box, 2, 1.3), 500); } })
        .observe(ph, { attributes: true, attributeFilter: ["class"] });
    });
  }
})();
