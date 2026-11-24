// Configuration page (config_url)
// The form fields are generated from the same parameter list that
// json_params_url returns (QueryConfigParams), so the field names on the
// page always match what Inven!RA reads.

const Database = require("../Database/database");

const { readTemplate, fillTemplate, escapeHtml, renderOptions } = require("./helpers/htmlHelpers");
const { labelOf } = require("./helpers/labels");

const TEMPLATE = readTemplate("config.html");

function renderSelect(index, name, values) {
  return `<label for="${name}">${index}. ${escapeHtml(labelOf(name))}</label>
    <select id="${name}" name="${name}">${renderOptions(values)}</select>`;
}

function requestConfigUI() {
  const db = Database.getInstance();
  const params = db.queryConfigParams();
  const options = db.getUIOptions();

  const fields = params
    .map(({ name }, i) => renderSelect(i + 1, name, options[name] || []))
    .join("\n    ");

  return fillTemplate(TEMPLATE, { fields });
}

module.exports = { requestConfigUI };
