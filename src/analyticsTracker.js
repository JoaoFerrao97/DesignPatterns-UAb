// Analytics Tracker - Component
// Interfaces - IAnalyticsSchema, IAnalyticsData, ITrackableData
//
// - LogStudentInteraction(activityID, Inven!RAstdID, metric, value): records
//   each interaction of a student with the exercises (Student Telemetry).
// - GetAnalytics(activityID): reads the raw interactions, asks the Analytics
//   Analyzer to evaluate them and returns the results in Inven!RA's format.
// It holds no data itself: everything is read from / saved to the Database.

const Database = require("./Database/database");
const analyticsAnalyzer = require("./analyticsAnalyzer");
const { createQuestion } = require("./QuestionFactory/questionFactory");

// Interactions the exercises page can send.
const METRICS = ["inicio", "resposta", "conclusao"];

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

  const sessionQuestions = db.queryQuestions(config).map(createQuestion);

  if (metric === "inicio") {
    value = { perguntas: sessionQuestions.map((q) => q.id) };
  }
  if (metric === "resposta") {
    // The question itself (Factory Method) says whether the answer is one of
    // its options, whatever its type.
    const question = value && sessionQuestions.find((q) => q.id === value.pergunta);
    const answer = value && value.resposta !== undefined ? String(value.resposta) : undefined;
    if (!question || answer === undefined || !question.isValidAnswer(answer)) {
      return { ok: false, error: "invalid_value" };
    }
    value = { pergunta: question.id, resposta: answer };
  }
  if (metric === "conclusao") {
    value = {};
  }

  db.saveAnalyticsData(activityID, studentID, metric, value);
  return { ok: true };
}

function getAnalytics(activityID) {
  const db = Database.getInstance();
  const schema = db.queryAnalyticsSchema();

  const records = db.getAnalyticsData(activityID);
  const questions = db.queryQuestions();
  const results = analyticsAnalyzer.evaluateAnalytics({ records, questions });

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
