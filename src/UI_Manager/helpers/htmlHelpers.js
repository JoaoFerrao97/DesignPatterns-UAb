// HTML helpers used by the UI Manager pages.
// Generic tools: they know nothing about metals, questions or Inven!RA.

const fs = require("fs");
const path = require("path");

// Reads a template from src/UI_Manager/views/ (once, at startup).
function readTemplate(name) {
  return fs.readFileSync(path.join(__dirname, "..", "views", name), "utf8");
}

// Fills {{placeholders}} in a template with the given values.
// A function is used as the replacement so "$" in the content is never
// treated as a special replacement pattern.
function fillTemplate(template, values) {
  return Object.entries(values).reduce(
    (html, [key, value]) => html.replace(`{{${key}}}`, () => value),
    template
  );
}

// Makes text safe to put inside HTML (so "<", "&", quotes can't break the page).
function escapeHtml(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// <option> elements for a <select>, one per value.
function renderOptions(values) {
  return values
    .map((v) => `<option value="${escapeHtml(v)}">${escapeHtml(v)}</option>`)
    .join("");
}

module.exports = { readTemplate, fillTemplate, escapeHtml, renderOptions };
