// Database - Component
// Implements the IDatabase interface
//
// Creational pattern: SINGLETON.
// Every manager (Configuration Manager, Analytics Tracker, Deploy Manager,
// and later Instance Manager and Student Telemetry) must work on the same
// data: a deploy saved by the Deploy Manager has to be visible to the
// Analytics Tracker. So the class guarantees there is only one instance and
// gives a single global access point to it: Database.getInstance().
//
// For now the data lives in memory and is seeded with sample data. Swapping
// it for a real database (SQLite, MongoDB, ...) only changes this file: the
// managers keep calling the same IDatabase methods.

const IDatabase = require("./IDatabase");

class Database extends IDatabase {
  static #instance = null;
  static #constructing = false;

  constructor() {
    // Blocks `new Database()` from outside: only getInstance() may create it.
    if (!Database.#constructing) {
      throw new Error("Database is a Singleton: use Database.getInstance()");
    }

    // IDatabase checks that every interface method is implemented.
    super();

    this.createdAt = new Date().toISOString();

    // Configuration parameters (read by Inven!RA via json_params_url).
    this.configParams = [
      { name: "tipos_de_tratamento_de_superficie_dos_metais", type: "text/plain" },
      { name: "tipos_de_metais", type: "text/plain" },
      { name: "normas_a_utilizar", type: "text/plain" },
    ];

    // Options shown in the configuration page, one list per configParams
    // name (the keys MUST match the names above).
    this.uiOptions = {
      tipos_de_tratamento_de_superficie_dos_metais: [
        "Decapagem",
        "Galvanização",
        "Anodização",
        "Pintura eletrostática",
        "Polimento",
      ],
      tipos_de_metais: ["Aço carbono", "Aço inoxidável", "Alumínio", "Cobre", "Latão"],
      normas_a_utilizar: [
        "ISO 1101 (tolerâncias geométricas)",
        "ISO 128 (linhas de desenho)",
        "ISO 8501-1 (preparação de superfícies)",
      ],
    };

    // Analytics the activity collects (analytics_list_url).
    this.analyticsSchema = {
      qualAnalytics: [
        { name: "log_com_registo_de_operacoes", type: "text/plain" },
      ],
      quantAnalytics: [
        { name: "percentagem_de_acerto", type: "integer" },
        { name: "tempo_ate_conclusao", type: "integer" },
      ],
    };

    // activityID -> { url, deployedAt }
    this.deployments = new Map();

    // "activityID|studentID" -> json_params
    this.sessions = new Map();

    // activityID -> Map(studentID -> { metric: value })
    this.analytics = new Map();

    // Sample analytics returned while no real student data exists
    // (Student Telemetry / "Provide activity" are not implemented yet).
    // The metric names MUST match the names in analyticsSchema above.
    this.sampleAnalytics = [
      {
        studentID: "1001",
        metrics: {
          percentagem_de_acerto: 80,
          tempo_ate_conclusao: 1260,
          log_com_registo_de_operacoes:
            "Selecionou Galvanização; marcou linha de eixo; submeteu 5/5",
        },
      },
      {
        studentID: "1002",
        metrics: {
          percentagem_de_acerto: 67,
          tempo_ate_conclusao: 940,
          log_com_registo_de_operacoes:
            "Selecionou Decapagem; corrigiu linha de cota; submeteu 3/5",
        },
      },
      {
        studentID: "1003",
        metrics: {
          percentagem_de_acerto: 0,
          tempo_ate_conclusao: 0,
          log_com_registo_de_operacoes: "",
        },
      },
    ];
  }

  // Single global access point. Creates the instance on first use (lazy).
  static getInstance() {
    if (!Database.#instance) {
      Database.#constructing = true;
      Database.#instance = new Database();
      Database.#constructing = false;
    }
    return Database.#instance;
  }

  // ------------------------------------------------------------------------
  // IDatabase implementation - methods named as in the component diagram.
  // They return copies, so callers can't change the stored data by accident.
  // ------------------------------------------------------------------------

  queryConfigParams() {
    return structuredClone(this.configParams);
  }

  getUIOptions() {
    return structuredClone(this.uiOptions);
  }

  queryAnalyticsSchema() {
    return structuredClone(this.analyticsSchema);
  }

  saveDeployAP(url, activityID) {
    this.deployments.set(activityID, { url, deployedAt: new Date().toISOString() });
  }

  getDeployment(activityID) {
    const deployment = this.deployments.get(activityID);
    return deployment ? { ...deployment } : null;
  }

  // Instance Manager -> SaveSessionParams(activityID, Inven!RAstdID, json_params)
  saveSessionParams(activityID, studentID, jsonParams) {
    this.sessions.set(`${activityID}|${studentID}`, structuredClone(jsonParams));
  }

  // UI Manager -> GetSessionConfig(activityID, Inven!RAstdID)
  getSessionConfig(activityID, studentID) {
    const params = this.sessions.get(`${activityID}|${studentID}`);
    return params ? structuredClone(params) : null;
  }

  // Student Telemetry -> SaveAnalyticsData(activityID, Inven!RAstdID, metric, value)
  saveAnalyticsData(activityID, studentID, metric, value) {
    if (!this.analytics.has(activityID)) this.analytics.set(activityID, new Map());
    const students = this.analytics.get(activityID);
    if (!students.has(studentID)) students.set(studentID, {});
    students.get(studentID)[metric] = value;
  }

  // Analytics Tracker -> GetAnalyticsData(activityID)
  // Returns [{ studentID, metrics: { metric: value } }].
  // Falls back to the sample data while no student has recorded anything.
  getAnalyticsData(activityID) {
    const students = this.analytics.get(activityID);
    if (!students || students.size === 0) {
      return structuredClone(this.sampleAnalytics);
    }
    return [...students].map(([studentID, metrics]) => ({
      studentID,
      metrics: { ...metrics },
    }));
  }
}

module.exports = Database;
