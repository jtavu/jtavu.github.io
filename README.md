# FAST at Berkeley website

The website for FAST (Fashion and Student Trends) at UC Berkeley.
Live at **https://fast-berkeley.vercel.app**. Every change to this repo goes live by itself in about a minute.

You don't need to know how to code. Pick the way that fits you:

## 1. Easiest: ask Claude in your browser (no install)

1. Go to **https://claude.ai/code** and sign in.
2. Connect GitHub when it asks, and pick this repo (`jtavu/jtavu.github.io`).
3. Type what you want in plain words. Claude already knows the site and its rules. For example:
   - "Change the Join page headline to *Apply for Spring 2027*."
   - "Add these exec photos and names." (attach the photos)
   - "Run the site check and tell me if anything looks wrong."
   - "Show me what changed before you publish."
4. Claude shows you the change first and only publishes when you say OK.

## 2. Just swapping a photo

1. Find the photo's file name (it's the layer name on the Figma "Website handoff" page, like `img/ph-3.jpg`).
2. Save your new photo with the **exact same name** and the same shape.
3. On this page, open the `img` folder, click **Add file**, then **Upload files**, drop it in, and click **Commit changes**. Live in about a minute.

## 3. Designing in Figma

Edit the pages on the FAST masterfile's "Website handoff" page, then tell Claude "bring my Figma changes over". Claude picks up your text and photo edits, tidies them up, checks the site and sends you a short report before anything goes live.
This part needs Claude running on a laptop with a browser it can control (the Claude desktop app or Claude Code with Chrome), because it has to open Figma. Steps are in `START-HERE.md`.

## Good to know

- **Nothing breaks for good.** Every change is saved in GitHub's history, and Claude can undo any of them.
- **Brand rules:** black, light grey, white, FAST red and soft pink only. Never green. No photo used twice.
- **Forms** (join, contact, work with FAST, newsletter) save into a Google Sheet. See `tools/forms/README.md`.

## Files to read

| File | For |
|---|---|
| `START-HERE.md` | People. A 5 minute tour. |
| `HANDOFF.md` | Accounts, owners, forms, domains. |
| `AGENTS.md` | The AI (Claude reads it automatically through `CLAUDE.md`). |

## Taking over the site (checklist for the outgoing owner)

- [ ] GitHub: add the new person as a collaborator (repo **Settings**, **Collaborators**, **Add people**), or transfer the repo to the club's account.
- [ ] Vercel: invite them to the `fast-berkeley` project, or transfer it (Vercel project **Settings**, **General**, **Transfer**).
- [ ] Google: share the "FAST Website Submissions" Sheet and the "FAST Website Forms" Apps Script with the club's Google account as Editor, then move ownership (links in `HANDOFF.md`).
- [ ] Figma: give them edit access to the FAST masterfile.
- [ ] Have them do one tiny test change with Claude (for example a word on the Contact page), approve it, and see it go live.
