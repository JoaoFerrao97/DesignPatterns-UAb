// Configuration Manager
// Provides the activity's configuration parameters (json_params_url).
// Returns data only (JSON). The data comes from the Database (IDatabase).

const Database = require("./Database/database");

function getConfigParams() {
  return Database.getInstance().queryConfigParams();
}

module.exports = { getConfigParams };
