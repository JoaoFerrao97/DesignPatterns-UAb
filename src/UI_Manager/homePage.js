// Home page (not part of the Inven!RA contract) - for people only.
// The "Simular a Inven!RA" block gets one dropdown per configuration
// parameter, with the same options as /config.

const Database = require("../Database/database");
const { readTemplate, fillTemplate, escapeHtml, renderOptions } = require("./helpers/htmlHelpers");
const { labelOf } = require("./helpers/labels");

const TEMPLATE = readTemplate("home.html");

// GetHomeHTML() -> HTML
function getHomeHTML() {
  const db = Database.getInstance();
  const params = db.queryConfigParams();
  const options = db.getUIOptions();

  const configFields = params
    .map(
      ({ name }) =>
        `<div class="campo"><label for="sim-${name}">${escapeHtml(labelOf(name))}:</label><select id="sim-${name}" data-param="${name}">${renderOptions(options[name] || [])}</select></div>`
    )
    .join("\n  ");

  return fillTemplate(TEMPLATE, { configFields });
}

module.exports = { getHomeHTML };
