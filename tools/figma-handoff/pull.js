// Reads the "Page <path>" frames on the "Website handoff" Figma page and lists only what the designer
// really changed, with a margin for the small differences that always exist between Figma and the browser.
//
//   await window.__fastPull("/departments/beauty")   one page
//   await window.__fastPullAll()                      every page; returns a SHORT summary, pages with no edits skipped
//
// What counts as a change (applied to the site):
//   TEXT   the words changed. Ignored: spacing, line breaks, curly vs straight quotes, trailing punctuation spaces.
//          Upper/lower case only changes are listed as "case" (the site often sets case in CSS, so usually skip).
//   PHOTO  the image inside a photo layer was swapped. The new image is saved to tools/figma-handoff/out/pulled/.
//   ORDER  sections were dragged into a new order.
// What is only noted (NOT applied unless the human asks):
//   LAYOUT a layer moved more than 24 px or changed size by more than 12 %. Figma frames are a snapshot,
//          fonts and spacing never match the browser exactly, so small shifts are always ignored.
// The full result for each page is written to tools/figma-handoff/out/changes/<page>.json and a one-line-per-page
// summary to out/changes/REPORT.txt, so the AI can read the small files instead of the whole Figma file.
(() => {
  const BASE = "http://127.0.0.1:47961";
  const MOVE = 24, SIZE = 0.12;
  const norm = (s) => String(s || "").replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/ /g, " ").replace(/\s+/g, " ").replace(/\s([,.!?;:])/g, "$1").trim();
  const save = (name, body) => fetch(BASE + "/save?name=" + encodeURIComponent(name), { method: "POST", body });
  const pageOf = async () => {
    const page = figma.root.children.find((p) => p.name === "Website handoff");
    if (!page) throw new Error('No "Website handoff" page in this file');
    await figma.setCurrentPageAsync(page);
    return page;
  };

  async function pullFrame(fr) {
    const path = fr.name.replace(/^Page /, "");
    const slug = path === "/" ? "home" : path.replace(/^\//, "").replace(/\W+/g, "_");
    const out = { path, text: [], caseOnly: [], images: [], layout: [], order: null };
    for (const t of fr.findAll((x) => x.type === "TEXT")) {
      const fresh = !!t.getSharedPluginData("fast", "b"); // built by this version: the full original text is stored
      const orig = fresh ? t.getSharedPluginData("fast", "t") : t.name, cur = t.characters;
      const legacy = !fresh && orig.length >= 40; // older frames only kept 40 characters
      if (!fresh) { let p = t.parent, inIcon = false; while (p && p !== fr) { if (p.getSharedPluginData("fast", "b") || /^icon /.test(p.name)) { inIcon = true; break; } p = p.parent; } if (inIcon) continue; } // text baked inside an icon // frames made before this version only kept 40 characters
      if (legacy ? norm(cur).startsWith(norm(orig)) : norm(cur) === norm(orig)) continue;
      if (norm(cur).toLowerCase() === norm(orig).toLowerCase()) { out.caseOnly.push({ from: orig, to: cur }); continue; }
      out.text.push({ from: orig, to: cur });
    }
    for (const r of fr.findAll((x) => x.type === "RECTANGLE" && Array.isArray(x.fills) && x.fills.some((f) => f.type === "IMAGE"))) {
      const fill = r.fills.find((f) => f.type === "IMAGE");
      const was = r.getSharedPluginData("fast", "h");
      let changed;
      if (was) changed = fill.imageHash !== was;
      else if (/\.jpe?g$/i.test(r.name)) { // older frames: compare against the original JPG file
        try { changed = figma.createImage(new Uint8Array(await (await fetch(BASE + "/" + r.name)).arrayBuffer())).hash !== fill.imageHash; } catch (e) { changed = false; }
      } else changed = false;
      if (!changed) continue;
      const bytes = await figma.getImageByHash(fill.imageHash).getBytesAsync();
      const nm = "pulled/" + slug + "__" + (r.name.split("/").pop() || "photo").replace(/\.\w+$/, "") + ".bin";
      await save(nm, bytes);
      out.images.push({ layer: r.name, box: [Math.round(r.width), Math.round(r.height)], savedAs: "tools/figma-handoff/out/" + nm });
    }
    for (const n of fr.findAll((x) => x.getSharedPluginData("fast", "b"))) {
      const [x, y, w, h] = n.getSharedPluginData("fast", "b").split(",").map(Number);
      const dx = Math.round(n.x - x), dy = Math.round(n.y - y);
      const ds = Math.max(Math.abs(n.width - w) / Math.max(1, w), Math.abs(n.height - h) / Math.max(1, h));
      if (Math.abs(dx) > MOVE || Math.abs(dy) > MOVE || ds > SIZE) out.layout.push({ layer: n.name.slice(0, 40), moved: [dx, dy], resized: Math.round(ds * 100) + "%" });
    }
    const secs = fr.children.filter((c) => c.name.startsWith("Section ")).sort((a, b) => a.y - b.y).map((c) => c.name.replace("Section ", ""));
    const orig = fr.getSharedPluginData("fast", "order");
    if (orig && orig !== secs.join(",")) out.order = secs;
    out.summary = `${path}: ${out.text.length} text, ${out.images.length} photo, ${out.order ? "new order" : "same order"}` +
      (out.layout.length ? `, ${out.layout.length} layout notes (not applied)` : "") + (out.caseOnly.length ? `, ${out.caseOnly.length} case-only (skip)` : "");
    out.changed = !!(out.text.length || out.images.length || out.order);
    await save("changes/" + slug + ".json", JSON.stringify(out, null, 1));
    return out;
  }

  window.__fastPull = async (path) => {
    const page = await pageOf();
    const fr = page.children.find((x) => x.name === "Page " + path);
    if (!fr) return "No frame named Page " + path;
    return pullFrame(fr);
  };

  window.__fastPullAll = async () => {
    const page = await pageOf();
    const lines = [];
    for (const fr of page.children.filter((x) => x.type === "FRAME" && x.name.startsWith("Page "))) {
      const r = await pullFrame(fr);
      if (r.changed || r.layout.length) lines.push(r.summary);
    }
    const report = lines.length ? lines.join("\n") : "No changes in Figma.";
    await save("changes/REPORT.txt", report);
    return report;
  };
})();
"ok";
