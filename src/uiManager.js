// UI Manager - Component
// Builds the HTML pages of the Activity Provider. The page layout lives in
// templates (src/views/*.html); the data comes from the Database (IDatabase).
//
// Configuration Interface (config_url) -> RequestConfigUI()
// The form fields are generated from the same parameter list that
// json_params_url returns (QueryConfigParams), so the field names on the page
// always match what Inven!RA reads.

const fs = require("fs");
const path = require("path");

const Database = require("./database");

const CONFIG_TEMPLATE = fs.readFileSync(
  path.join(__dirname, "views", "config.html"),
  "utf8"
);

const LABELS = {
  tipos_de_tratamento_de_superficie_dos_metais: "Tipo de tratamento de superfície",
  tipos_de_metais: "Tipo de metal",
  normas_a_utilizar: "Norma a utilizar",
};

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function renderSelect(index, name, values) {
  const label = LABELS[name] || name;
  const options = values
    .map((v) => `<option value="${escapeHtml(v)}">${escapeHtml(v)}</option>`)
    .join("");
  return `<label for="${name}">${index}. ${escapeHtml(label)}</label>
    <select id="${name}" name="${name}">${options}</select>`;
}

function requestConfigUI() {
  const db = Database.getInstance();
  const params = db.queryConfigParams();
  const options = db.getUIOptions();

  const fields = params
    .map(({ name }, i) => renderSelect(i + 1, name, options[name] || []))
    .join("\n    ");

  return CONFIG_TEMPLATE.replace("{{fields}}", fields);
}

module.exports = { requestConfigUI };
