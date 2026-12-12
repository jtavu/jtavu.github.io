// Builds the "Website handoff" page in the FAST masterfile from captured JSON (see demo-extra/_figcap.html).
// Run inside the Figma tab: window.__fastBuild(['index','departments__beauty',...])
window.__fastBuild = async function (names, opts = {}) {
  const BASE = "http://127.0.0.1:47961";
  let page = figma.root.children.find((p) => p.name === "Website handoff");
  if (!page) { page = figma.createPage(); page.name = "Website handoff"; }
  await figma.setCurrentPageAsync(page);
  const fonts = {};
  const font = async (fw, mono) => {
    const w = parseInt(fw) || 400;
    const fam = mono ? "Roboto Mono" : "Inter";
    const style = w >= 700 ? "Bold" : w >= 600 ? "Semi Bold" : w >= 500 ? "Medium" : "Regular";
    const k = fam + style;
    if (!fonts[k]) { try { await figma.loadFontAsync({ family: fam, style }); fonts[k] = { family: fam, style }; } catch (e) { await figma.loadFontAsync({ family: "Inter", style: "Regular" }); fonts[k] = { family: "Inter", style: "Regular" }; } }
    return fonts[k];
  };
  const rgb = (s) => {
    const m = s && s.match(/rgba?\(([^)]+)\)/); if (!m) return null;
    const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number);
    return { c: { r: p[0] / 255, g: p[1] / 255, b: p[2] / 255 }, a: p.length > 3 ? p[3] : 1 };
  };
  const solid = (s) => { const v = rgb(s); return v ? [{ type: "SOLID", color: v.c, opacity: v.a }] : []; };
  const imgCache = {}, svgCache = {};
  const imageHash = async (src) => {
    if (src in imgCache) return imgCache[src];
    try {
      const blob = await (await fetch(BASE + src)).blob();
      let bytes;
      if (/\.jpe?g$/i.test(src) && blob.size < 4e6) bytes = new Uint8Array(await blob.arrayBuffer());
      else {
        const bm = await createImageBitmap(blob);
        const k = Math.min(1, 2400 / Math.max(bm.width, bm.height));
        const c = new OffscreenCanvas(Math.round(bm.width * k), Math.round(bm.height * k));
        c.getContext("2d").drawImage(bm, 0, 0, c.width, c.height);
        bytes = new Uint8Array(await (await c.convertToBlob({ type: /\.jpe?g$/i.test(src) ? "image/jpeg" : "image/png", quality: .9 })).arrayBuffer());
      }
      imgCache[src] = figma.createImage(bytes).hash;
    } catch (e) { imgCache[src] = null; }
    return imgCache[src];
  };
  const svgText = async (src) => { if (!(src in svgCache)) { try { svgCache[src] = await (await fetch(BASE + src)).text(); } catch (e) { svgCache[src] = null; } } return svgCache[src]; };
  const clean = (p) => p.replace(/^\//, "");
  const out = [];
  let x0 = opts.x0 != null ? opts.x0 : Math.max(0, ...page.children.map((n) => n.x + n.width + 200));
  for (const nm of names) {
    const d = await (await fetch(BASE + "/tools/figma-handoff/out/pages/" + nm + ".json?" + Date.now())).json();
    const old = page.children.find((n) => n.name === "Page " + d.path);
    let x = x0;
    if (old) { x = old.x; old.remove(); }
    const fr = figma.createFrame();
    fr.name = "Page " + d.path; fr.x = x; fr.y = 0; fr.resize(1440, Math.max(100, d.H));
    fr.fills = solid(d.bodyBg).length ? solid(d.bodyBg) : [{ type: "SOLID", color: { r: 1, g: 1, b: 1 } }];
    fr.clipsContent = true;
    fr.setSharedPluginData("fast", "path", d.path);
    const secs = {};
    for (const s of d.secs) {
      const sf = figma.createFrame();
      sf.name = "Section " + s.k; sf.x = 0; sf.y = Math.round(s.y); sf.resize(1440, Math.max(1, Math.round(s.h)));
      sf.fills = []; sf.clipsContent = false; fr.appendChild(sf); secs[s.k] = { f: sf, y: Math.round(s.y) };
    }
    const fixed = figma.createFrame(); fixed.name = "Header (stays on screen)"; fixed.resize(1440, 1); fixed.fills = []; fixed.clipsContent = false;
    let n = 0, miss = 0;
    for (const it of d.items) {
      const host = it.sec === "fixed" ? { f: fixed, y: 0 } : secs[it.sec] || { f: fr, y: 0 };
      let node = null;
      try {
        if (it.t === "box") {
          node = figma.createRectangle(); node.resize(Math.max(1, it.w), Math.max(1, it.h));
          node.fills = it.bg ? solid(it.bg) : [];
          const rad = parseFloat(it.rad) || 0; if (rad) node.cornerRadius = Math.min(rad, it.w / 2, it.h / 2);
          node.name = it.label || it.n;
          if (!it.bg && !it.bt && !it.bb) { node.remove(); node = null; }
          const lines = [];
          if (it.bt) lines.push([0, it.bt]); if (it.bb) lines.push([it.h - it.bb[0], it.bb]);
          for (const [dy, b] of lines) { const l = figma.createRectangle(); l.resize(Math.max(1, it.w), Math.max(1, b[0])); l.fills = solid(b[1]); l.x = it.x; l.y = it.y - host.y + dy; l.name = "line"; host.f.appendChild(l); }
          if (!node) continue;
        } else if (it.t === "img" || it.t === "video") {
          node = figma.createRectangle(); node.resize(Math.max(1, it.w), Math.max(1, it.h));
          const src = it.t === "video" ? it.poster : it.src;
          const h = src ? await imageHash(src) : null;
          node.fills = h ? [{ type: "IMAGE", imageHash: h, scaleMode: it.fit === "contain" ? "FIT" : "FILL" }] : [{ type: "SOLID", color: { r: .85, g: .85, b: .85 } }];
          if (!h) miss++;
          const rad = parseFloat(it.rad) || 0; if (rad) node.cornerRadius = rad;
          node.name = it.t === "video" ? "video " + clean(it.src) : clean(it.src);
          node.setSharedPluginData("fast", "h", h || "");
        } else if (it.t === "svg" || it.t === "svgimg") {
          let s = it.t === "svg" ? it.svg : await svgText(it.src);
          if (!s) continue;
          if (!/xmlns=/.test(s)) s = s.replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg"');
          node = figma.createNodeFromSvg(s); node.resize(Math.max(1, it.w), Math.max(1, it.h));
          node.name = it.t === "svgimg" ? clean(it.src) : "icon " + it.n;
        } else if (it.t === "text") {
          node = figma.createText();
          node.fontName = await font(it.fw, /mono/i.test(it.ff));
          node.characters = it.text;
          node.fontSize = Math.max(1, it.fs);
          const lh = parseFloat(it.lh); if (lh) node.lineHeight = { value: lh, unit: "PIXELS" };
          const ls = parseFloat(it.ls); if (ls) node.letterSpacing = { value: ls, unit: "PIXELS" };
          node.fills = solid(it.color);
          node.textAlignHorizontal = it.al === "center" ? "CENTER" : it.al === "right" || it.al === "end" ? "RIGHT" : "LEFT";
          if (it.multi) { node.textAutoResize = "HEIGHT"; node.resize(Math.max(1, it.w), node.height); } else node.textAutoResize = "WIDTH_AND_HEIGHT";
          node.name = it.text.slice(0, 40);
          node.setSharedPluginData("fast", "t", it.text);
        }
      } catch (e) { miss++; if (node) node.remove(); continue; }
      if (!node) continue;
      node.x = it.x; node.y = it.y - host.y;
      node.setSharedPluginData("fast", "b", [Math.round(node.x), Math.round(node.y), Math.round(node.width), Math.round(node.height)].join(","));
      if (it.op != null && it.op < 1) node.opacity = Math.max(0, it.op);
      host.f.appendChild(node); n++;
    }
    fr.setSharedPluginData("fast", "order", fr.children.filter((c) => c.name.startsWith("Section ")).sort((a, b) => a.y - b.y).map((c) => c.name.replace("Section ", "")).join(","));
    fr.appendChild(fixed);
    out.push(d.path + " " + n + " layers" + (miss ? ", " + miss + " missing" : ""));
    x0 = fr.x + 1440 + 200;
  }
  return out;
};
"ok";
