// Database - Component (Implements the IDatabase interface)
//
// Every manager (Configuration Manager, Analytics Tracker, Deploy Manager,
// and later Instance Manager and Student Telemetry) must work on the same
// data: a deploy saved by the Deploy Manager has to be visible to the
// Analytics Tracker. So the class guarantees there is only one instance and
// gives a single global access point to it: Database.getInstance().
//
// For now the data lives in memory. The initial data (seed) is in the
// seed/*.json files, and only this file reads them: every other component
// gets data through the IDatabase methods. Swapping it for a real database
// (SQLite, MongoDB, ...) only changes this folder: the managers keep calling
// the same IDatabase methods.
//
// Seed files:
//   configParams.json     parameters read by Inven!RA (json_params_url)
//   uiOptions.json        options of each parameter, keyed by parameter name
//   analyticsSchema.json  analytics the activity collects (analytics_list_url)
//   questions.json        question bank for the exercises. Each question:
//                           tipo: "escolha_multipla" | "verdadeiro_falso"
//                           correta: the correct option text, or true/false
//                           etiquetas: { parameterName: value } the question
//                             belongs to; {} = general question
//   sampleAnalytics.json  sample student interactions, used while an
//                         activity has no real data yet

const IDatabase = require("./IDatabase");

const SEED = {
  configParams: require("./seed/configParams.json"),
  uiOptions: require("./seed/uiOptions.json"),
  analyticsSchema: require("./seed/analyticsSchema.json"),
  questions: require("./seed/questions.json"),
  sampleAnalytics: require("./seed/sampleAnalytics.json"),
};

class Database extends IDatabase {
  static #instance = null;
  static #constructing = false;

  constructor() {
    if (!Database.#constructing) {
      throw new Error("Database is a Singleton: use Database.getInstance()");
    }

    super();

    // Data created at run time (empty at startup).
    this.createdAt = new Date().toISOString();

    // activityID -> { url, deployedAt }
    this.deployments = new Map();

    // "activityID|studentID" -> json_params
    this.sessions = new Map();

    // activityID -> Map(studentID -> [{ metric, value, timestamp }])
    // Raw student interactions (LogStudentInteraction), in arrival order.
    // The Analytics Analyzer turns them into the analytics Inven!RA receives.
    this.analytics = new Map();
  }

  // Single global access point. Creates the instance on first use (lazy initialization).
  static getInstance() {
    if (!Database.#instance) {
      Database.#constructing = true;
      Database.#instance = new Database();
      Database.#constructing = false;
    }
    return Database.#instance;
  }

  // ------------------------------------------------------------------------
  // IDatabase implementation methods.
  // ------------------------------------------------------------------------

  queryConfigParams() {
    return structuredClone(SEED.configParams);
  }

  getUIOptions() {
    return structuredClone(SEED.uiOptions);
  }

  queryAnalyticsSchema() {
    return structuredClone(SEED.analyticsSchema);
  }

  saveDeployAP(url, activityID) {
    this.deployments.set(activityID, { url, deployedAt: new Date().toISOString() });
  }

  getDeployment(activityID) {
    const deployment = this.deployments.get(activityID);
    return deployment ? { ...deployment } : null;
  }

  saveSessionParams(activityID, studentID, jsonParams) {
    this.sessions.set(`${activityID}|${studentID}`, structuredClone(jsonParams));
  }

  getSessionConfig(activityID, studentID) {
    const params = this.sessions.get(`${activityID}|${studentID}`);
    return params ? structuredClone(params) : null;
  }

// Returns the questions that match the teacher's configuration (json_params).
// Each question has etiquetas saying which treatment / metal / standard it
// is about. A question is included when ALL its etiquetas match what the
// teacher chose (a parameter the teacher didn't set doesn't exclude it).
// Questions with no etiquetas are general and always included.
// Called with no configuration (jsonParams = {}), it returns every question.
  queryQuestions(jsonParams = {}) {
    const fits = (q) =>
      Object.entries(q.etiquetas).every(
        ([param, value]) => !jsonParams[param] || jsonParams[param] === value
      );
    return structuredClone(SEED.questions.filter(fits));
  }

  // Appends the interaction with the server time, so the full history is kept.
  saveAnalyticsData(activityID, studentID, metric, value) {
    if (!this.analytics.has(activityID)) this.analytics.set(activityID, new Map());
    const students = this.analytics.get(activityID);
    if (!students.has(studentID)) students.set(studentID, []);
    students.get(studentID).push({
      metric,
      value: structuredClone(value),
      timestamp: new Date().toISOString(),
    });
  }

  // Returns the raw data: [{ studentID, interactions: [{ metric, value, timestamp }] }].
  // Falls back to the sample data while no student has recorded anything.
  getAnalyticsData(activityID) {
    const students = this.analytics.get(activityID);
    if (!students || students.size === 0) {
      return structuredClone(SEED.sampleAnalytics);
    }
    return [...students].map(([studentID, interactions]) => ({
      studentID,
      interactions: structuredClone(interactions),
    }));
  }
}

module.exports = Database;
