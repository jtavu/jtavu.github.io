# FAST website handoff

Website for FAST (Fashion and Student Trends) at UC Berkeley. Plain HTML, CSS and JavaScript. No build step, no framework, no server code. Any static host works (Vercel, GitHub Pages, Netlify).

New here? Read `START-HERE.md` first. AI helpers read `AGENTS.md`.

## Live site

- Vercel (main): https://fast-berkeley.vercel.app (project "fast-berkeley" in John Vu's projects, auto-deploys on every push to `main`)
- GitHub Pages (backup): https://jtavu.github.io
- Repo: https://github.com/jtavu/jtavu.github.io

To add a custom domain, open the Vercel project → Settings → Domains.

## Where everything lives

| Thing | Where | Owner |
|---|---|---|
| Site code | this repo | John Vu (jtavu) |
| Design source | Figma "FAST masterfile", page "hi fi" (designs) and "Website handoff" (captured copies of live pages) | UX@B team |
| Form submissions | Google Sheet "FAST Website Submissions" (https://docs.google.com/spreadsheets/d/1FROEw37Smy6RJz5poAgQTD15OIGYllvMAJZLOo3KkRU/edit) | jtavu@berkeley.edu |
| Form endpoint | Apps Script project "FAST Website Forms" (https://script.google.com/home/projects/1RbsqHIQ74hmnrkVjbpjN7SmHRVoPBeibeexp-1nRXpfZtlj6NqmINXDf/edit) | jtavu@berkeley.edu |
| Club repo | johannamarx/fast-berkeley-website (private) | Johanna Marx |

To hand the club the Sheet and the form endpoint, share the Sheet and the Apps Script project with the club's Google account as Editor. The endpoint keeps working as long as the owner's account exists, so move ownership before the owner graduates.

## Pages

Every page is finished and live.

| URL | File |
|---|---|
| `/` | `index.html` |
| `/runway` | `runway.html` |
| `/archive`, `/archive/runways`, `/archive/photoshoots` | `archive.html`, `archive/*.html` |
| `/join`, `/contact`, `/work-with-fast` | `join.html`, `contact.html`, `work-with-fast.html` |
| `/sustainability` | `sustainability.html` |
| `/departments/<name>` (11 departments) | `departments/*.html` |
| `/departments/execs` | `departments/execs.html` |
| anything else | `404.html` |

`/runway` works because hosts serve `runway.html` for `/runway` (Vercel uses `cleanUrls` in `vercel.json`; GitHub Pages does this by default).

## Folders

- `shared/` header, footer, menu animation and page styles used by every new page (`chrome.css`, `chrome.js`, `pages.css`, `menu.css`).
- `img/` images exported from the Hi Fi frames.
- `media/` club video clips (compressed, load only when scrolled to).
- `shared/pages/` one stylesheet and script per page for its layout and effects; `shared/motion.*` and `shared/signature.*` hold the scroll reveals and effects for the first five pages.
- `assets/` styles, scripts and images for the placeholder pages and the join/contact forms (`site.js`, `editorial.css`, `config.js`).
- `legacy/` styles and photos for the Beauty page.
- Root `*.jpg`, `*.svg`, `*.mp4`, `fonts.css` belong to the homepage (Bootzy TM is embedded in `fonts.css`).

## Forms

Four forms, each writing one row to its own tab of the Sheet:

| Form | Where on the site | Sheet tab |
|---|---|---|
| Newsletter ("Stay Updated") | footer on every page | Newsletter |
| Join the community | `/join`, "Join this department" buttons | Join the community |
| Work with FAST | `/work-with-fast` | Work with FAST |
| Contact us | `/contact`, email icon in the footer | Contact us |

The site posts to the Apps Script web app URL set in two places:
- `shared/chrome.js` (`FAST_FORMS_ENDPOINT`) for the footer newsletter
- `assets/config.js` (`formsEndpoint`) for the other forms

Spam protection is a hidden honeypot field. The script validates required fields and email format, and blocks formula injection.

To change the script: open the Apps Script project, edit `Code.gs`, then Deploy → Manage deployments → edit (pencil) → Version: New version → Deploy. Editing that existing deployment keeps the same URL. Creating a new deployment gives a new URL, and then both files above need updating.

Tested Dec 8, 2026: all four forms wrote correctly to their tabs, including from the live Vercel and GitHub Pages sites. Test rows were removed.

## Swap a photo or video (the 2 minute version)

1. Find the file name. Open the page in Chrome, right click the photo, Inspect. The `src` shows the name, like `/img/ar-shoot-4.jpg` or `/media/vd-c0019.mp4`. The Figma page "Website handoff" in the FAST masterfile also labels every photo and video with its file name.
2. Make the new file the same shape (same width to height ratio) as the old one. Photos: JPG, about 2000px on the long side, under 600 KB (squoosh.app works). Videos: MP4 (H.264), no sound needed, under 10 MB (handbrake.fr, "Fast 1080p30").
3. Give it the exact same file name and upload it to the same folder on GitHub: open the repo, go into `img/` or `media/`, Add file, Upload files, drop it in, Commit changes. Same name replaces the old one.
4. Wait about a minute. Vercel redeploys on its own. Hard refresh (Cmd+Shift+R) to see it.

Want a new name or a different shape? Upload the file, then edit the HTML page on GitHub (pencil icon), search for the old name, replace it, Commit.

Never reuse one photo in two places. Every photo on the site is used once.

## Add exec photos and names

The Execs page (`/departments/execs`) is a grid of exec cards. The layout is being redesigned, but photos always live at `img/execs/NN.jpg`.
1. Save each photo as `img/execs/01.jpg` (02, 03 and so on, matching the card order). Square-ish, about 800px, JPG. Upload them to the `img/execs/` folder on GitHub.
2. Ask Claude to fill in each card's name and role, or edit `departments/execs.html` on GitHub yourself.
A card with no photo shows a placeholder.

The Execs page is linked from the homepage "The people behind the show" row, the bottom of Join and every footer. It is not in the main menu on purpose.

## Editing text

Open the page's `.html` file on GitHub, click the pencil, change the words, Commit changes. Keep the brand rules: colours only #000 #d9d9d9 #fff #a60000 #ffb6b6 (no green), display font Bootzy TM, no long dashes in copy.

## Effects, for reference

- Page transition: a quiet native view transition. The header stays still and the page fades across, with a light flavour per page. All in `shared/transition.css`.
- Cursor: a tiny FAST logo on every page.
- Header and department menu: `shared/nav.css`, `shared/nav.js`.
- Footer sign up and pixel flower flicker: inlined at the bottom of each page (look for "Footer v2"). There are no cursor trails or image hover effects on purpose.
- Each page's own effects: `shared/pages/<page>.css` and `.js`.
- Everything respects the phone's "Reduce motion" setting.

## Figma round trip

You can design a change in Figma and have Claude put it on the site:
1. Ask Claude to send a page into Figma. It lands in the FAST masterfile, page "Website handoff". Frames are named by page path, photo layers by file name (`img/xyz.jpg`).
2. Edit the frame in Figma.
3. Ask Claude to update the page to match your frame. It previews first and pushes only after your OK.

Figma doesn't update the site by itself. Re-send a page before editing it so you're not working on an old copy. For a simple photo swap, the GitHub upload above is faster. Step by step: `START-HERE.md`. Agent detail: `AGENTS.md`. Never edit the other pages of the masterfile.

## Updating content

The HTML in this repo is the source of truth. Edit it directly and push to `main` (with an AI helper, preview first and push only after an OK). Vercel and GitHub Pages redeploy automatically. Using Claude or ChatGPT? Point it at `AGENTS.md` in this repo first.

## Known open items

- Instagram handles for individual members are not linked. Add them when the club confirms them.
- Club contact email isn't confirmed, so the footer email icon opens the contact form.
- Move ownership of the Sheet and Apps Script to a club Google account before the owner graduates.
