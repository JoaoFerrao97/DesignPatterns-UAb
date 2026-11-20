// Analytics Tracker - Component
// Interfaces - IAnalyticsSchema, IAnalyticsData, ITrackableData
//
// - GetAnalyticsSchema(): which analytics the activity collects.
// - LogStudentInteraction(activityID, Inven!RAstdID, metric, value): records
//   each interaction of a student with the exercises (Student Telemetry).
// - GetAnalytics(activityID): reads the raw interactions, asks the Analytics
//   Analyzer to evaluate them and returns the results in Inven!RA's format.
// It holds no data itself: everything is read from / saved to the Database.

const Database = require("./database");
const analyticsAnalyzer = require("./analyticsAnalyzer");

// Interactions the exercises page can send.
const METRICS = ["inicio", "resposta", "conclusao"];

// GetAnalyticsSchema() -> { qualAnalytics, quantAnalytics }
function getAnalyticsSchema() {
  return Database.getInstance().queryAnalyticsSchema();
}

// LogStudentInteraction(activityID, Inven!RAstdID, metric, value)
// Returns { ok: true } or { ok: false, error } so the API Gateway can choose
// the HTTP status (404 = no session, 400 = invalid interaction).
function logStudentInteraction(activityID, studentID, metric, value) {
  const db = Database.getInstance();

  const config = db.getSessionConfig(activityID, studentID);
  if (!config) {
    return { ok: false, error: "no_session" };
  }
  if (!METRICS.includes(metric)) {
    return { ok: false, error: "invalid_metric" };
  }

  // The questions of this session are decided by the server (same rule the
  // UI Manager uses to build the page), never taken from the browser.
  const sessionQuestions = db.queryQuestions(config).map((q) => q.id);

  if (metric === "inicio") {
    value = { perguntas: sessionQuestions };
  }
  if (metric === "resposta") {
    const valid =
      value &&
      sessionQuestions.includes(value.pergunta) &&
      (typeof value.resposta === "string" || typeof value.resposta === "boolean");
    if (!valid) {
      return { ok: false, error: "invalid_value" };
    }
    value = { pergunta: value.pergunta, resposta: String(value.resposta) };
  }
  if (metric === "conclusao") {
    value = {};
  }

  db.saveAnalyticsData(activityID, studentID, metric, value); // SaveAnalyticsData()
  return { ok: true };
}

// GetAnalytics(activityID) -> analytics of every student, Inven!RA format.
// A metric with no value yet (e.g. time before submitting) is null.
function getAnalytics(activityID) {
  const db = Database.getInstance();
  const schema = db.queryAnalyticsSchema();

  const records = db.getAnalyticsData(activityID); // GetAnalyticsData(activityID)
  const questions = db.queryQuestions(); // answer key (whole bank)
  const results = analyticsAnalyzer.evaluateAnalytics({ records, questions }); // EvaluateAnalytics()

  return results.map(({ studentID, metrics }) => {
    const withValues = (list) =>
      list.map(({ name, type }) => ({ name, type, value: metrics[name] ?? null }));

    return {
      inveniraStdID: studentID,
      quantAnalytics: withValues(schema.quantAnalytics),
      qualAnalytics: withValues(schema.qualAnalytics),
    };
  });
}

module.exports = { getAnalyticsSchema, logStudentInteraction, getAnalytics };
