# Start here

Hi! This is the website for FAST (Fashion and Student Trends) at UC Berkeley. You don't need to know how to code to look after it. This page explains the basics in a few minutes.

## Your first five minutes

1. Open this folder in an AI coding app: **Claude Code** (best), Cursor, or Codex.
2. Say **"hi"**. The AI reads the guide in this folder on its own, checks you're connected to GitHub, and walks you through signing in if you're not. Sign-in happens in your browser. Never paste a password into the chat.
3. If it says you don't have permission yet, send your GitHub username to John Vu so he can add you. Then say "check again".
4. Once it says **"You're connected"**, you can ask for changes in plain words. Nothing goes live until you say OK.

## Where the site lives

- **GitHub** is the real site. Every page, photo and video is a file in this repo (jtavu/jtavu.github.io). Change a file here and the site changes.
- **Vercel** is what visitors see: https://fast-berkeley.vercel.app. It copies GitHub on its own, about a minute after each change.
- **Figma** is the map and a design copy. The FAST masterfile has a page called "Website handoff" with copies of the site's pages. Editing Figma does not change the site by itself.

## The three most common jobs

**1. Swap a photo**
Find the photo's file name (the Figma "Website handoff" page shows it, like `img/ph-3.jpg`). Make your new photo the same shape and give it the exact same name. On GitHub, open the `img` folder, click Add file, then Upload files, drop it in and click Commit changes. Live in about a minute.

**2. Change some words**
Ask Claude: "On the Join page, change 'X' to 'Y'." It finds the right file, shows you the change and asks before publishing.

**3. Add exec photos**
Save each photo as a number that matches the exec's card: `01.jpg`, `02.jpg` and so on. Upload them to the `img/execs` folder on GitHub. Ask Claude to fill in the names and roles.

## Designing in Figma, then putting it on the site

1. Open this repo in Claude Code (or Claude with GitHub connected) and say: **"read AGENTS.md"**.
2. Say: **"send the Runway page into Figma"** (or any page). Claude copies the live page into the FAST masterfile, page "Website handoff", as layers you can edit. Each frame is named after the page (like `/runway`). Each photo layer is named after its file (like `img/rw-look-2.jpg`).
3. Edit in Figma. Swap a photo, change text, move sections around.
4. Tell Claude: **"bring my Figma changes over"**. It checks every page in one go and only picks up real edits (words you changed, photos you swapped, sections you moved). Small nudges don't count, because Figma never lines up exactly with the real site.
5. Claude tidies up your edits so they look right on the site (crops photos to fit, checks long text), runs the site check, and sends you a short report of what changed.
6. When you say OK, it publishes to GitHub. The site is live in about a minute.

## Good to know

- Figma doesn't update the site by itself. Step 4 is what makes the change real.
- Always re-send a page to Figma before you edit it there, so you're not editing an old copy.
- Just need a new photo? The GitHub upload (job 1) is faster than the Figma loop.
- Only use the brand colours: black, light grey, white, FAST red and soft pink. Never green.
- Don't use the same photo twice anywhere on the site.
- Nothing goes live without your OK. If something breaks, Claude can undo it.
- Want a health check any time? Ask Claude to **"run the site check"**. It lists anything broken or off-brand in a few lines.
- Big layout moves in Figma (dragging things far) aren't copied over automatically. Claude will ask you about them.
- The forms (join, contact, work with FAST, newsletter) save into a Google Sheet. How that works: `tools/forms/README.md`.

More detail: `HANDOFF.md` (for people) and `AGENTS.md` (for the AI).
