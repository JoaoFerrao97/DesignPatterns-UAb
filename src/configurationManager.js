// Configuration Manager
// Provides the activity's configuration parameters (json_params_url).
// Returns data only (JSON); the configuration page itself is built by the
// UI Manager. The data comes from the Database (IDatabase).

const Database = require("./database");

// json_params_url: fields Inven!RA must read from the configuration page.
// Returns JSON only - no HTML.
function getConfigParams() {
  return Database.getInstance().queryConfigParams();
}

module.exports = { getConfigParams };
