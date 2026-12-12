# Figma round trip tools

These let an AI helper (Claude Code with a browser it can control) copy pages into Figma and read changes back.

## Setup (once per session)
1. From the repo root: `python3 tools/figma-handoff/serve.py . tools/figma-handoff/out 47961`
   This serves the site at http://127.0.0.1:47961 with the headers Figma needs, and saves captures into `tools/figma-handoff/out/`.
2. Open the FAST masterfile in a browser tab the AI controls, signed in with edit access. In that tab the Figma `figma` object is available to scripts.

## Send pages to Figma
1. Open `http://127.0.0.1:47961/tools/figma-handoff/capture.html?p=/departments/beauty` (comma separate several paths).
   The tab title says `done ...` when finished. Keep runs to about 5 pages per tab; several tabs can run at once.
2. In the Figma tab, load `build.js` (fetch it from the local server and eval it), then:
   `await window.__fastBuild(["departments__beauty"])`
   Names are the page path with `/` turned into `__` (`index` for the homepage). An existing frame with the same name is replaced in place.
3. Result: a frame `Page /departments/beauty` on the page "Website handoff". Photo layers are named by file (`img/bt-lips.jpg`), text layers by their original text, sections by their HTML class.
   Text uses Inter because Bootzy TM is not available to Figma in the browser.

## Bring changes back
1. In the Figma tab, load `pull.js`, then `await window.__fastPullAll()` (or `__fastPull("/departments/beauty")` for one page).
2. It returns a short summary, one line per changed page, and writes `out/changes/<page>.json` and `out/changes/REPORT.txt`. Swapped photos are saved in `out/pulled/`.
3. It has a margin built in: spacing, quotes, line breaks, case-only edits and layers moved under 24 px or resized under 12 % are ignored. Bigger moves are listed as layout notes, which you don't apply without asking.
4. Apply the text, photo and order changes, tidy them up, run `python3 tools/check.py`, preview, and send the short report (see `AGENTS.md`, "The report").
5. Get the human's OK, then commit and push. Afterwards rebuild those frames so Figma matches the site again.

Tested Dec 11, 2026 on the live Figma file:
- extra spaces and a 10 px nudge were ignored
- a real text edit and a photo swap were caught
- an 80 px move came back as a layout note only

`out/` is ignored by git.
