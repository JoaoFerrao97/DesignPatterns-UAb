// IDatabase - Interface
//
// JavaScript has no `interface` keyword, so the contract is written as an
// abstract base class. Every database implementation (the in-memory
// Database today, a SQLite/MongoDB one later) must `extend IDatabase` and
// override ALL of these methods.
//
// The contract is enforced in two ways:
//   1. `new IDatabase()` is not allowed - it is abstract.
//   2. When a subclass is instantiated, the constructor checks that every
//      method below was overridden; if one is missing it fails immediately
//      instead of only when that method is first called.

class IDatabase {
  // Method names that every implementation must provide.
  static METHODS = [
    "queryConfigParams",
    "getUIOptions",
    "queryAnalyticsSchema",
    "saveDeployAP",
    "getDeployment",
    "saveSessionParams",
    "getSessionConfig",
    "queryQuestions",
    "saveAnalyticsData",
    "getAnalyticsData",
  ];

  constructor() {
    if (new.target === IDatabase) {
      throw new Error("IDatabase is an interface and cannot be instantiated");
    }

    const missing = IDatabase.METHODS.filter(
      (name) => this[name] === IDatabase.prototype[name]
    );
    if (missing.length > 0) {
      throw new Error(
        `${new.target.name} does not implement IDatabase: missing ${missing.join(", ")}`
      );
    }
  }

  // ---- Configuration Manager --------------------------------------------

  /** QueryConfigParams() -> [{ name, type }] parameters read by Inven!RA */
  queryConfigParams() {
    throw new Error("Not implemented: queryConfigParams");
  }

  // ---- UI Manager ---------------------------------------------------------

  /** GetUIOptions() -> { field: [options] } shown in the configuration page */
  getUIOptions() {
    throw new Error("Not implemented: getUIOptions");
  }

  /** GetSessionConfig(activityID, Inven!RAstdID) -> json_params | null */
  getSessionConfig(activityID, studentID) {
    throw new Error("Not implemented: getSessionConfig");
  }

  /** QueryQuestions(json_params) -> questions that fit the configuration ({} = all) */
  queryQuestions(jsonParams) {
    throw new Error("Not implemented: queryQuestions");
  }

  // ---- Analytics Tracker --------------------------------------------------

  /** QueryAnalyticsSchema() -> { qualAnalytics: [...], quantAnalytics: [...] } */
  queryAnalyticsSchema() {
    throw new Error("Not implemented: queryAnalyticsSchema");
  }

  /** GetAnalyticsData(activityID) -> [{ studentID, interactions: [{ metric, value, timestamp }] }] */
  getAnalyticsData(activityID) {
    throw new Error("Not implemented: getAnalyticsData");
  }

  // ---- Deploy Manager -----------------------------------------------------

  /** SaveDeployAP(URL, activityID) -> void */
  saveDeployAP(url, activityID) {
    throw new Error("Not implemented: saveDeployAP");
  }

  /** GetDeployment(activityID) -> { url, deployedAt } | null */
  getDeployment(activityID) {
    throw new Error("Not implemented: getDeployment");
  }

  // ---- Instance Manager ---------------------------------------------------

  /** SaveSessionParams(activityID, Inven!RAstdID, json_params) -> void */
  saveSessionParams(activityID, studentID, jsonParams) {
    throw new Error("Not implemented: saveSessionParams");
  }

  // ---- Analytics Tracker (Student Telemetry) -------------------------------

  /** SaveAnalyticsData(activityID, Inven!RAstdID, metric, value) -> void (appends) */
  saveAnalyticsData(activityID, studentID, metric, value) {
    throw new Error("Not implemented: saveAnalyticsData");
  }
}

module.exports = IDatabase;
