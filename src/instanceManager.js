// Instance Manager - Component
// Interface - IInitiableActivity
//
// "Provide activity": when a student starts (or returns to) the activity,
// Inven!RA POSTs to the URL returned by the deploy, with the activityID, the
// student's Inven!RA ID and the configuration chosen by the teacher
// (json_params). The Instance Manager saves that session (SaveSessionParams)
// and returns the PATH of the student's exercises page; the API Gateway adds
// the server address before replying to Inven!RA.

const Database = require("./database");

// InitActivity(activityID, Inven!RAstdID, json_params) -> student path | null
// Returns null when the activity was never deployed.
function initActivity(activityID, studentID, jsonParams) {
  const db = Database.getInstance();

  if (!db.getDeployment(activityID)) {
    return null;
  }

  db.saveSessionParams(activityID, studentID, jsonParams);

  return `/atividade/${encodeURIComponent(activityID)}/aluno/${encodeURIComponent(studentID)}`;
}

module.exports = { initActivity };
