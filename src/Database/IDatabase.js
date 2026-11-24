// IDatabase - Interface
// Every database implementation (the in-memory Database today, 
// a SQLite/MongoDB one later) must `extend IDatabase` and
// override ALL of these methods.
//
// The contract is enforced in two ways:
//   1. `new IDatabase()` is not allowed - it is abstract.
//   2. When a subclass is instantiated, the constructor checks that every
//      method below was overridden; if one is missing it fails immediately
//      instead of only when that method is first called.

class IDatabase {
  static METHODS = [ // Method names that every implementation must provide.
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

  queryConfigParams() {
    throw new Error("Not implemented: queryConfigParams");
  }

  getUIOptions() {
    throw new Error("Not implemented: getUIOptions");
  }

  getSessionConfig(activityID, studentID) {
    throw new Error("Not implemented: getSessionConfig");
  }

  queryQuestions(jsonParams) {
    throw new Error("Not implemented: queryQuestions");
  }

  queryAnalyticsSchema() {
    throw new Error("Not implemented: queryAnalyticsSchema");
  }

  getAnalyticsData(activityID) {
    throw new Error("Not implemented: getAnalyticsData");
  }

  saveDeployAP(url, activityID) {
    throw new Error("Not implemented: saveDeployAP");
  }

  getDeployment(activityID) {
    throw new Error("Not implemented: getDeployment");
  }

  saveSessionParams(activityID, studentID, jsonParams) {
    throw new Error("Not implemented: saveSessionParams");
  }

  saveAnalyticsData(activityID, studentID, metric, value) {
    throw new Error("Not implemented: saveAnalyticsData");
  }
}

module.exports = IDatabase;
