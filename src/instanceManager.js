// Instance Manager (Interface - IInitiableActivity)
//
// When a student starts (or returns to) the activity,
// Inven!RA POSTs to the URL returned by the deploy, with the activityID, the
// student's Inven!RA ID and the configuration chosen by the teacher
// (json_params). The Instance Manager saves that session (SaveSessionParams)
// and returns the PATH of the student's exercises page. The API Gateway adds
// the server address before replying to Inven!RA.

const Database = require("./Database/database");

// InitActivity(activityID, studentID, config) -> student path | null
// Receives the INTERNAL format: the Inven!RA Adapter has already read
// "Inven!RAstdID" (-> studentID) and json_params (-> config) from the request.
// Returns null when the activity was never deployed.
function initActivity(activityID, studentID, config) {
  const db = Database.getInstance();

  if (!db.getDeployment(activityID)) {
    return null;
  }

  db.saveSessionParams(activityID, studentID, config);

  return `/atividade/${encodeURIComponent(activityID)}/aluno/${encodeURIComponent(studentID)}`;
}

module.exports = { initActivity };
