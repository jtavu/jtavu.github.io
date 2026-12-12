# Forms and the Google Sheet

All four site forms (newsletter, join, work with FAST, contact) post to one Google Apps Script web app, which writes one row per submission into the Google Sheet "FAST Website Submissions", one tab per form.

- Sheet and script links, owners and the redeploy steps: see `HANDOFF.md`, section "Forms".
- `Code.gs` here is a copy of the deployed script (Dec 8, 2026), kept so the repo has everything. The live copy is in the Apps Script project. If you change the script there, paste the new version here too.
- The site reads the endpoint URL from `assets/config.js` (`formsEndpoint`) and `shared/chrome.js` (`FAST_FORMS_ENDPOINT`, footer newsletter). Both must match.
- To add a field: add the input to the form HTML with a `name`, add that name to the form's `fields` list in `Code.gs`, add a matching column header in the Sheet tab, then redeploy (Deploy, Manage deployments, pencil, New version). Editing the existing deployment keeps the same URL.
- To test: submit the form on the preview, check that a row appears in the right tab, then delete the test row.
- Spam: a hidden field named `website` (honeypot). Bots fill it, and the script drops the row.
