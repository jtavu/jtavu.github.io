/* Photography signature: camera iris over the cover + darkroom developing (prints surface out of blank paper) for the Past Works,
   plus an exposure bracket (-2..+2 stops) that steps through as you scroll.
   Plain JS. Nothing runs under reduced motion. The iris only draws inside requestAnimationFrame, so if frames never run
   the cover is simply visible; the prints develop from scroll position, so fast jumps never leave a negative behind. */
(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const root = document.documentElement;

  // ---- iris ----
  const hero = document.querySelector(".ph-hero");
  const cv = hero && hero.querySelector(".ph-iris");
  if (cv && cv.getContext) {
    const ctx = cv.getContext("2d");
    const N = 7;
    let anim = null;
    const fit = () => {
      const d = Math.min(2, devicePixelRatio || 1);
      cv.width = Math.round(cv.clientWidth * d); cv.height = Math.round(cv.clientHeight * d);
    };
    // r = aperture as a share of the frame diagonal (0 closed, 1 fully open)
    const draw = (open) => {
      const w = cv.width, h = cv.height;
      ctx.clearRect(0, 0, w, h);
      if (open >= 1) return;
      const cx = w * 0.48, cy = h * 0.56;
      const R = Math.hypot(Math.max(cx, w - cx), Math.max(cy, h - cy));
      const r = open * R * 1.05, L = R * 2.2, twist = (1 - open) * 1.1;
      const edge = r * Math.tan(Math.PI / N);
      for (let i = 0; i < N; i++) {
        const a = (i / N) * Math.PI * 2 + twist, nx = Math.cos(a), ny = Math.sin(a), tx = -ny, ty = nx;
        const bx = cx + nx * r, by = cy + ny * r;
        ctx.beginPath();
        ctx.moveTo(bx - tx * edge, by - ty * edge);
        ctx.lineTo(bx + tx * L, by + ty * L);
        ctx.lineTo(bx + tx * L + nx * L, by + ty * L + ny * L);
        ctx.lineTo(bx - tx * edge + nx * L, by - ty * edge + ny * L);
        ctx.closePath();
        const g = ctx.createLinearGradient(bx, by, bx + nx * R * .6, by + ny * R * .6);
        g.addColorStop(0, "#26231f"); g.addColorStop(.25, "#0d0c0b"); g.addColorStop(1, "#050505");
        ctx.fillStyle = g; ctx.fill();
        ctx.beginPath();
        ctx.moveTo(bx - tx * edge, by - ty * edge); ctx.lineTo(bx + tx * L, by + ty * L);
        ctx.strokeStyle = "rgba(255,255,255,.22)"; ctx.lineWidth = Math.max(1, w / 900); ctx.stroke();
      }
      // lens glint in the opening
      if (r > 2) {
        const gl = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
        gl.addColorStop(0, "rgba(255,255,255,0)"); gl.addColorStop(.85, "rgba(255,255,255,0)"); gl.addColorStop(1, "rgba(255,255,255,.12)");
        ctx.globalCompositeOperation = "destination-over"; ctx.fillStyle = gl; ctx.fillRect(0, 0, w, h); ctx.globalCompositeOperation = "source-over";
      }
    };
    const ease = (t) => 1 - Math.pow(1 - t, 3);
    // keys: [time ms, open]
    const run = (keys) => {
      if (anim) cancelAnimationFrame(anim);
      let t0 = null;
      const total = keys[keys.length - 1][0];
      const frame = (now) => {
        if (t0 == null) { t0 = now; fit(); }
        const t = now - t0;
        let k = 1; while (k < keys.length - 1 && t > keys[k][0]) k++;
        const [ta, a] = keys[k - 1], [tb, b] = keys[k];
        const p = Math.min(1, Math.max(0, (t - ta) / Math.max(1, tb - ta)));
        draw(a + (b - a) * (b > a ? ease(p) : p * p));
        anim = t < total ? requestAnimationFrame(frame) : (draw(1), null);
      };
      anim = requestAnimationFrame(frame);
    };
    const wait = document.querySelector(".fx-curtain.is-arriving") || root.classList.contains("fast-arrive") ? 650 : 0;
    // opening: closed, a beat, then the blades swing open onto the mirror
    setTimeout(() => { if (hero.getBoundingClientRect().bottom > 0) run([[0, 0], [260, 0], [1500, 1]]); }, wait);
    // tap the cover to fire the shutter again (only while the cover is on screen)
    hero.addEventListener("click", (e) => {
      if (e.target.closest("a, button")) return;
      const r = hero.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      run([[0, 1], [170, 0], [260, 0], [900, 1]]);
    });
    hero.style.cursor = "pointer";
    addEventListener("resize", () => { if (anim) fit(); });
  }

  // Opposing film strips follow vertical scroll, stopping when the sheet leaves view.
  const sheet = document.querySelector(".ph-sheet");
  if (sheet && "IntersectionObserver" in window) {
    const tracks = [...sheet.querySelectorAll(".ph-track")];
    const selects = [...sheet.querySelectorAll(".ph-fr:has(.ph-grease)")];
    sheet.classList.add("ph-sheet-live");

    const drawSheet = () => {
      raf = 0;
      const rect = sheet.getBoundingClientRect();
      const height = innerHeight;
      const width = sheet.clientWidth;
      const p = Math.min(1, Math.max(0, (height - rect.top) / (height + rect.height)));
      const travel = tracks.map((track) => Math.max(0, track.scrollWidth - width));
      const keepers = selects.map((frame) => {
        const r = frame.getBoundingClientRect();
        return r.top < height * .8 && r.bottom > 0 && r.left > 12 && r.right < width - 12;
      });
      tracks.forEach((track, index) => {
        const progress = index % 2 ? 1 - p : p;
        track.style.translate = `${(-travel[index] * progress).toFixed(1)}px 0`;
      });
      selects.forEach((frame, index) => {
        if (keepers[index]) frame.classList.add("is-sel");
      });
    };
    let raf = 0;
    const scheduleSheet = () => { if (!raf) raf = requestAnimationFrame(drawSheet); };
    new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        addEventListener("scroll", scheduleSheet, { passive: true });
        addEventListener("resize", scheduleSheet);
        scheduleSheet();
      } else {
        removeEventListener("scroll", scheduleSheet);
        removeEventListener("resize", scheduleSheet);
      }
    }).observe(sheet);
    scheduleSheet();
  }

  // ---- exposure bracket ----
  // As the section scrolls through the screen the frame steps -2, -1, 0, +1, +2 stops (one shutter blink per stop, the meter
  // needle follows), then settles back on 0 and the keeper thumbnail gets a grease-pencil circle. Scroll work only while in view.
  const brk = document.querySelector(".ph-brk");
  if (brk && "IntersectionObserver" in window) {
    const main = brk.querySelector(".ph-brk-main"), img = main.querySelector("img"), tag = brk.querySelector(".ph-brk-ev");
    const meter = brk.querySelector(".ph-meter"), thumbs = [...brk.querySelectorAll(".ph-bt")], keep = brk.querySelector(".ph-bt.is-keep");
    const look = { "-2": [.36, 1.15], "-1": [.62, 1.08], "0": [1, 1], "1": [1.4, .86], "2": [1.9, .72] };
    brk.classList.add("ph-brk-live");
    let cur = null, kept = false, raf = 0;
    const set = (ev) => {
      if (ev === cur) return;
      const first = cur === null;
      cur = ev;
      const [b, c] = look[ev];
      img.style.setProperty("--b", b); img.style.setProperty("--c", c);
      meter.style.setProperty("--ev", ev / 2);
      tag.textContent = ev > 0 ? "+" + ev : String(ev);
      thumbs.forEach((t) => t.classList.toggle("is-on", +t.dataset.ev === ev));
      if (!first) { main.classList.remove("is-snap"); void main.offsetWidth; main.classList.add("is-snap"); }
    };
    const update = () => {
      raf = 0;
      const r = brk.getBoundingClientRect(), vh = innerHeight;
      // 0 when the section top meets the bottom of the screen, 1 when its bottom leaves the top
      const p = Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height)));
      let ev;
      if (p < 0.22) ev = -2;
      else if (p < 0.62) ev = Math.round(-2 + ((p - 0.22) / 0.4) * 4);
      else ev = 0;
      if (p >= 0.62) { if (!kept) { kept = true; keep.classList.add("is-kept"); } }
      else if (p < 0.15 && kept) { kept = false; keep.classList.remove("is-kept"); }
      set(Math.max(-2, Math.min(2, ev)));
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    new IntersectionObserver((es) => {
      es.forEach((e) => {
        if (e.isIntersecting) { addEventListener("scroll", onScroll, { passive: true }); update(); }
        else removeEventListener("scroll", onScroll);
      });
    }).observe(brk);
  }

  // ---- focus pull ----
  // Each close-up starts soft; when it scrolls into view the lens racks to sharp and the AF brackets lock (CSS animation).
  // It resets once the photo has fully left the screen, so it plays again on the next pass. Two rect reads per scroll, nothing per frame.
  const focus = document.querySelector(".ph-focus");
  if (focus) {
    focus.classList.add("ph-focus-live");
    const shots = [...focus.querySelectorAll(".ph-fc")];
    const aim = () => {
      const vh = innerHeight;
      const fr = focus.getBoundingClientRect();
      if (fr.bottom < -vh || fr.top > vh * 2) { shots.forEach((el) => el.classList.remove("is-lock")); return; }
      shots.forEach((el) => {
        const r = el.getBoundingClientRect();
        const seen = Math.min(r.bottom, vh) - Math.max(r.top, 0);
        if (seen >= Math.min(r.height, vh) * 0.3) el.classList.add("is-lock");
        else if (seen <= 0) el.classList.remove("is-lock");
      });
    };
    addEventListener("scroll", aim, { passive: true });
    addEventListener("resize", aim);
    addEventListener("load", aim);
    aim();
  }

  // ---- darkroom ----
  const works = document.querySelector(".ph-works");
  const prints = works ? [...works.querySelectorAll(".ph-dev")] : [];
  if (!prints.length) return;
  root.classList.add("ph-dark");
  const smooth = (t) => t * t * (3 - 2 * t);
  const check = () => {
    const vh = innerHeight;
    let glow = 0, gy = 50;
    const wr = works.getBoundingClientRect();
    prints.forEach((el) => {
      const r = el.getBoundingClientRect();
      // fully negative while its top sits at the bottom edge, fully developed once it has climbed 55% of the screen
      const p = Math.min(1, Math.max(0, (vh - r.top) / (vh * 0.55)));
      const neg = 1 - smooth(p);
      el.style.setProperty("--neg", neg.toFixed(3));
      const live = neg > 0.02 && neg < 0.98 ? Math.sin(neg * Math.PI) : 0;
      if (live > glow) { glow = live; gy = ((r.top + r.height / 2 - wr.top) / wr.height) * 100; }
    });
    works.style.setProperty("--glow", glow.toFixed(3));
    works.style.setProperty("--glow-y", gy.toFixed(1) + "%");
  };
  addEventListener("scroll", check, { passive: true });
  addEventListener("resize", check);
  addEventListener("load", check);
  check();
})();
