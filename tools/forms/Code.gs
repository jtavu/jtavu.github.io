/**
 * FAST website form endpoint.
 * Receives POSTs from the site's forms and appends one row to the matching tab of
 * "FAST Website Submissions". Deploy as a Web app (Execute as: Me, Who has access: Anyone).
 */
const SHEET_ID = "1FROEw37Smy6RJz5poAgQTD15OIGYllvMAJZLOo3KkRU";

const FORMS = {
  join: {
    tab: "Join the community",
    fields: ["name", "email", "year", "major", "departments", "instagram", "message"],
    required: ["name", "email", "departments"],
  },
  work: {
    tab: "Work with FAST",
    fields: ["name", "email", "organization", "type", "message"],
    required: ["name", "email", "organization", "type", "message"],
  },
  contact: {
    tab: "Contact us",
    fields: ["name", "email", "subject", "message"],
    required: ["name", "email", "subject", "message"],
  },
  newsletter: {
    tab: "Newsletter",
    fields: ["email", "source"],
    required: ["email"],
  },
};

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MAX_LENGTH = 2000;

function doPost(e) {
  try {
    const params = (e && e.parameter) || {};
    // Honeypot: real visitors never see or fill this field.
    if (params.website) return respond({ ok: true });

    if (e && e.contentLength > 8192) return respond({ ok: false, error: "Request too long." });
    const form = Object.hasOwn(FORMS, params.form) ? FORMS[params.form] : null;
    if (!form) return respond({ ok: false, error: "Unknown form." });

    for (const field of form.required) {
      if (!String(params[field] || "").trim()) {
        return respond({ ok: false, error: "Missing " + field + "." });
      }
    }
    if (!EMAIL.test(String(params.email || "").trim())) {
      return respond({ ok: false, error: "Invalid email." });
    }

    if (params.form === "work" && !["Sponsor", "Collab", "Press", "Model", "Other"].includes(params.type)) {
      return respond({ ok: false, error: "Invalid inquiry type." });
    }
    if (params.form === "join") {
      const options = ["Marketing", "Show Production", "Design", "Modeling", "Styling", "Finance", "Beauty",
        "Photo", "Video", "Graphic Design", "Professional Development", "Sustainability", "Execs", "Not sure yet"];
      if (String(params.departments).split(", ").some((choice) => !options.includes(choice))) {
        return respond({ ok: false, error: "Invalid department." });
      }
    }
    const row = [new Date()].concat(form.fields.map((field) => clean(params[field])));
    const lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      SpreadsheetApp.openById(SHEET_ID).getSheetByName(form.tab).appendRow(row);
    } finally {
      lock.releaseLock();
    }
    return respond({ ok: true });
  } catch (error) {
    return respond({ ok: false, error: "Server error." });
  }
}

// Lets John open the web app URL in a browser to confirm it is live.
function doGet() {
  return respond({ ok: true, service: "FAST website forms" });
}

// Trims, caps length, and stops spreadsheet formula injection.
function clean(value) {
  let text = String(value == null ? "" : value).trim().slice(0, MAX_LENGTH);
  if (/^[=+\-@]/.test(text)) text = "'" + text;
  return text;
}

function respond(body) {
  return ContentService.createTextOutput(JSON.stringify(body)).setMimeType(
    ContentService.MimeType.JSON,
  );
}
