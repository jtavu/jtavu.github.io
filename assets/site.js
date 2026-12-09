// Shared site behavior: forms (modal and inline), newsletter, show banner, and the
// sub-page mobile menu. Loaded on every page after config.js.
(() => {
  const config = window.FAST_CONFIG || {};
  const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  const DEPARTMENTS = [
    "Marketing",
    "Show Production",
    "Design",
    "Modeling",
    "Styling",
    "Finance",
    "Beauty",
    "Photo",
    "Video",
    "Graphic Design",
    "Professional Development",
    "Sustainability",
    "Execs",
    "Not sure yet",
  ];

  const FORMS = {
    join: {
      title: "Join the community",
      intro: "Tell us who you are and where you'd like to start. No experience needed.",
      submit: "Send application interest",
      success: "Thanks for reaching out. We'll be in touch when applications open.",
      fields: [
        { name: "name", label: "Full name", required: true, autocomplete: "name" },
        { name: "email", label: "Email", type: "email", required: true, autocomplete: "email" },
        {
          name: "year",
          label: "Year",
          type: "select",
          options: ["1st year", "2nd year", "3rd year", "4th year", "5th year +", "Transfer", "Grad student"],
        },
        { name: "major", label: "Major" },
        { name: "departments", label: "Department(s) you're interested in", type: "checks", options: DEPARTMENTS, required: true },
        { name: "instagram", label: "Instagram (optional)", placeholder: "@" },
        { name: "message", label: "Anything else?", type: "textarea" },
      ],
    },
    work: {
      title: "Work with FAST",
      intro: "Brands, press and collaborators: tell us what you have in mind.",
      submit: "Send",
      success: "Thanks. Our team will get back to you soon.",
      fields: [
        { name: "name", label: "Your name", required: true, autocomplete: "name" },
        { name: "email", label: "Email", type: "email", required: true, autocomplete: "email" },
        { name: "organization", label: "Organization or brand", required: true, autocomplete: "organization" },
        { name: "type", label: "Type", type: "select", required: true, options: ["Sponsor", "Collab", "Press", "Model", "Other"] },
        { name: "message", label: "Message", type: "textarea", required: true },
      ],
    },
    contact: {
      title: "Contact us",
      intro: "Questions about FAST, the runway or anything else.",
      submit: "Send message",
      success: "Thanks. We got your message.",
      fields: [
        { name: "name", label: "Your name", required: true, autocomplete: "name" },
        { name: "email", label: "Email", type: "email", required: true, autocomplete: "email" },
        { name: "subject", label: "Subject", required: true },
        { name: "message", label: "Message", type: "textarea", required: true },
      ],
    },
  };

  let formCount = 0;

  function buildForm(key, prefill = {}) {
    const spec = FORMS[key];
    const id = `fastform-${key}-${++formCount}`;
    const form = document.createElement("form");
    form.className = "fast-form";
    form.noValidate = true;
    form.dataset.formKey = key;
    form.setAttribute("aria-labelledby", `${id}-title`);
    form.innerHTML = `
      <h2 class="fast-form-title" id="${id}-title">${spec.title}</h2>
      <p class="fast-form-intro">${spec.intro}</p>
      <div class="fast-form-hp" aria-hidden="true">
        <label>Website <input name="website" tabindex="-1" autocomplete="off" /></label>
      </div>`;
    spec.fields.forEach((field) => {
      const fieldId = `${id}-${field.name}`;
      const wrap = document.createElement("div");
      wrap.className = `fast-field fast-field-${field.type || "text"}`;
      const req = field.required ? ' <span class="fast-req" aria-hidden="true">*</span>' : "";
      if (field.type === "checks") {
        wrap.innerHTML = `<fieldset><legend>${field.label}${req}</legend><div class="fast-checks"></div></fieldset>`;
        const box = wrap.querySelector(".fast-checks");
        field.options.forEach((option, i) => {
          const label = document.createElement("label");
          label.innerHTML = `<input type="checkbox" name="${field.name}" value="${option}" id="${fieldId}-${i}" /> <span>${option}</span>`;
          box.append(label);
        });
      } else {
        const label = `<label for="${fieldId}">${field.label}${req}</label>`;
        let control;
        if (field.type === "select") {
          control = `<select id="${fieldId}" name="${field.name}" ${field.required ? "required" : ""}>
            <option value="">Choose one</option>${field.options.map((o) => `<option>${o}</option>`).join("")}</select>`;
        } else if (field.type === "textarea") {
          control = `<textarea id="${fieldId}" name="${field.name}" rows="4" maxlength="2000" ${field.required ? "required" : ""}></textarea>`;
        } else {
          control = `<input id="${fieldId}" name="${field.name}" type="${field.type || "text"}" maxlength="200"
            ${field.required ? "required" : ""} ${field.autocomplete ? `autocomplete="${field.autocomplete}"` : ""}
            ${field.placeholder ? `placeholder="${field.placeholder}"` : ""} />`;
        }
        wrap.innerHTML = label + control;
      }
      wrap.insertAdjacentHTML("beforeend", `<p class="fast-error" id="${fieldId}-error" aria-live="polite"></p>`);
      form.append(wrap);
    });
    form.insertAdjacentHTML(
      "beforeend",
      `<button type="submit" class="fast-submit">${spec.submit}</button>
       <p class="fast-status" role="status" aria-live="polite"></p>`,
    );
    if (prefill.department) {
      form.querySelectorAll('input[name="departments"]').forEach((box) => {
        if (box.value === prefill.department) box.checked = true;
      });
    }
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      submit(form, key);
    });
    return form;
  }

  function collect(form, key) {
    const data = new URLSearchParams();
    data.set("form", key);
    data.set("website", form.elements.website ? form.elements.website.value : "");
    const errors = {};
    (key === "newsletter" ? [{ name: "email", type: "email", required: true }] : FORMS[key].fields).forEach((field) => {
      let value;
      if (field.type === "checks") {
        value = [...form.querySelectorAll(`input[name="${field.name}"]:checked`)].map((b) => b.value).join(", ");
      } else {
        value = (form.elements[field.name]?.value || "").trim();
      }
      if (field.required && !value) errors[field.name] = field.type === "checks" ? "Pick at least one." : "Required.";
      else if (field.type === "email" && value && !EMAIL.test(value)) errors[field.name] = "Enter a valid email.";
      data.set(field.name, value);
    });
    if (key === "newsletter") data.set("source", location.pathname);
    return { data, errors };
  }

  async function submit(form, key) {
    const status = form.querySelector(".fast-status");
    status.textContent = "";
    const button = form.querySelector('button[type="submit"], button:not([type])');
    form.querySelectorAll(".fast-error").forEach((p) => (p.textContent = ""));
    form.querySelectorAll("[aria-invalid]").forEach((el) => el.removeAttribute("aria-invalid"));
    const { data, errors } = collect(form, key);
    const invalid = Object.keys(errors);
    if (invalid.length) {
      invalid.forEach((name) => {
        const control = form.elements[name];
        const target = control instanceof RadioNodeList ? control[0] : control;
        const error = target?.closest(".fast-field")?.querySelector(".fast-error");
        if (error) target.setAttribute("aria-describedby", error.id);
        if (error) error.textContent = errors[name];
        else if (status) status.textContent = errors[name];
        if (target) target.setAttribute("aria-invalid", "true");
      });
      const first = form.elements[invalid[0]];
      (first instanceof RadioNodeList ? first[0] : first)?.focus();
      return;
    }
    // Honeypot filled: pretend success, send nothing.
    if (data.get("website")) return done(form, key, status);
    button.disabled = true;
    status.textContent = "Sending…";
    try {
      const response = await fetch(config.formsEndpoint, { method: "POST", body: data });
      const result = await response.json();
      if (response.status === 503) {
        status.textContent = "This form is not accepting submissions yet. You can reach FAST on Instagram at @fastcal.";
        return;
      }
      if (!response.ok || !result.ok) throw new Error("Could not confirm submission");
      done(form, key, status);
    } catch (error) {
      status.textContent = "Something went wrong. Please try again in a minute.";
    } finally {
      button.disabled = false;
    }
  }

  function done(form, key, status) {
    if (key === "newsletter") {
      form.reset();
      status.textContent = "You're on the list.";
      return;
    }
    form.innerHTML = `<h2 id="${form.getAttribute("aria-labelledby")}" class="fast-form-title">${FORMS[key].title}</h2><p class="fast-success" tabindex="-1">${FORMS[key].success}</p>`;
    form.querySelector(".fast-success").focus();
  }

  // Modal forms, opened by any element with data-form="join|work|contact".
  const dialog = document.createElement("dialog");
  dialog.className = "fast-form-dialog";
  dialog.innerHTML = `<button type="button" class="fast-form-close" aria-label="Close">×</button><div class="fast-form-slot"></div>`;
  document.body.append(dialog);
  dialog.querySelector(".fast-form-close").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener("close", () => document.documentElement.classList.remove("form-open"));

  document.addEventListener("click", (event) => {
    const trigger = event.target.closest("[data-form]");
    if (!trigger || !Object.hasOwn(FORMS, trigger.dataset.form)) return;
    event.preventDefault();
    const slot = dialog.querySelector(".fast-form-slot");
    const form = buildForm(trigger.dataset.form, { department: trigger.dataset.department });
    dialog.setAttribute("aria-labelledby", form.getAttribute("aria-labelledby"));
    slot.replaceChildren(form);
    document.documentElement.classList.add("form-open");
    dialog.showModal();
    slot.querySelector("input:not([name=website]), select, textarea")?.focus();
  });

  // Inline forms: <div data-form-inline="join"></div>. ?department= pre-fills the join form.
  const params = new URLSearchParams(location.search);
  document.querySelectorAll("[data-form-inline]").forEach((slot) => {
    slot.append(buildForm(slot.dataset.formInline, { department: params.get("department") }));
  });

  // Newsletter sign-up (footer on every page).
  document.querySelectorAll(".signup-form").forEach((form) => {
    if (!form.querySelector('[name="website"]')) {
      form.insertAdjacentHTML(
        "afterbegin",
        '<div class="fast-form-hp" aria-hidden="true"><label>Website <input name="website" tabindex="-1" autocomplete="off" /></label></div>',
      );
    }
    const input = form.querySelector('input[type="email"]');
    if (input && !input.name) input.name = "email";
    form.noValidate = true;
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      event.stopImmediatePropagation();
      submit(form, "newsletter");
    }, true);
  });

  // Upcoming show banner.
  if (config.banner?.text && config.banner.url) {
    const banner = document.createElement("a");
    banner.className = "show-banner";
    banner.href = config.banner.url;
    banner.textContent = config.banner.text;
    if (/^https?:/.test(banner.href)) banner.target = "_blank";
    document.body.prepend(banner);
    document.documentElement.classList.add("has-banner");
  }

  // Sub-page mobile menu (the homepage has its own).
  const pageMenu = document.querySelector(".page-menu-toggle");
  const pageNav = document.querySelector(".page-nav");
  if (pageMenu && pageNav) {
    const items = [...pageNav.children];
    items.forEach((item, i) => {
      item.style.setProperty("--i", i);
      item.style.setProperty("--n", items.length - 1);
    });
    const setMenu = (open, restoreFocus) => {
      if (pageNav.classList.contains("open") === open) return;
      pageNav.classList.toggle("open", open);
      document.documentElement.classList.toggle("menu-locked", open);
      pageMenu.setAttribute("aria-expanded", String(open));
      pageMenu.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      if (open) requestAnimationFrame(() => pageNav.querySelector("summary, a")?.focus({ preventScroll: true }));
      else if (restoreFocus) pageMenu.focus();
    };
    pageMenu.addEventListener("click", () => setMenu(!pageNav.classList.contains("open")));
    pageNav.addEventListener("click", (event) => {
      if (event.target === pageNav || event.target.closest("a")) setMenu(false);
    });
    document.addEventListener("click", (event) => {
      if (pageNav.classList.contains("open") && !event.target.closest(".page-header")) setMenu(false);
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && pageNav.classList.contains("open")) setMenu(false, true);
    });
    matchMedia("(min-width: 701px)").addEventListener?.("change", (event) => {
      if (event.matches) setMenu(false);
    });
  }
})();
