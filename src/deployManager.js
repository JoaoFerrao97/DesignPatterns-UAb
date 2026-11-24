// Deploy Manager - Component
// 
// Interface - IDeployment (Not implemented, for now)
// user_url: Inven!RA calls it with the activityID of a new instance of the
// activity in an IAP. The Deploy Manager creates that instance, saves it in
// the Database (SaveDeployAP) and returns the PATH of the activity
// (e.g. "/atividade/abc123"), which Inven!RA will later POST to when a
// student opens the activity ("Provide activity").
//
// It returns a path, not a full URL: the Deploy Manager does not know (and
// should not know) the server's public address. The API Gateway, which
// handles HTTP, adds the address in front before replying to Inven!RA.
//
// Deploying is idempotent: if the same activityID is deployed again, the
// existing instance is kept and the same path is returned, so links already
// handed to students never change.

const Database = require("./Database/database");

function deployActivity(activityID) {
  const db = Database.getInstance();

  const existing = db.getDeployment(activityID);
  if (existing) {
    return existing.url;
  }

  const path = `/atividade/${encodeURIComponent(activityID)}`;
  db.saveDeployAP(path, activityID);
  return path;
}

module.exports = { deployActivity };
