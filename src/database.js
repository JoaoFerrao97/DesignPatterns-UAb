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

    // Question bank used by the exercises ("Provide activity").
    // tipo: "escolha_multipla" (has opcoes) or "verdadeiro_falso".
    // correta: the correct option text, or true/false.
    // etiquetas: configuration values the question belongs to (keys are the
    // configParams names). A question with no etiqueta for a parameter fits
    // any value of that parameter; a question with no etiquetas is general.
    const T = "tipos_de_tratamento_de_superficie_dos_metais";
    const M = "tipos_de_metais";
    const N = "normas_a_utilizar";
    this.questions = [
      // General
      { id: "geral-1", tipo: "verdadeiro_falso", enunciado: "A corrosão do aço é um processo eletroquímico.", correta: true, etiquetas: {} },
      { id: "geral-2", tipo: "escolha_multipla", enunciado: "Antes de aplicar um revestimento ou tratamento de superfície, qual é o passo essencial?", opcoes: ["Limpeza e preparação da superfície", "Aquecer a peça até ao ponto de fusão", "Aplicar o revestimento sem qualquer preparação", "Arrefecer a peça em água"], correta: "Limpeza e preparação da superfície", etiquetas: {} },

      // Surface treatments
      { id: "trat-decapagem", tipo: "verdadeiro_falso", enunciado: "A decapagem remove óxidos, calamina e outras impurezas da superfície do metal.", correta: true, etiquetas: { [T]: "Decapagem" } },
      { id: "trat-galvanizacao", tipo: "escolha_multipla", enunciado: "Qual o tratamento que reveste o aço com zinco para o proteger da corrosão?", opcoes: ["Galvanização", "Anodização", "Polimento", "Decapagem"], correta: "Galvanização", etiquetas: { [T]: "Galvanização" } },
      { id: "trat-galvanizacao-vf", tipo: "verdadeiro_falso", enunciado: "Na galvanização por imersão a quente, a peça de aço é mergulhada em zinco fundido.", correta: true, etiquetas: { [T]: "Galvanização" } },
      { id: "trat-anodizacao", tipo: "escolha_multipla", enunciado: "Que tratamento forma, por via eletroquímica, uma camada de óxido protetora no alumínio?", opcoes: ["Anodização", "Galvanização", "Pintura eletrostática", "Decapagem"], correta: "Anodização", etiquetas: { [T]: "Anodização" } },
      { id: "trat-anodizacao-vf", tipo: "verdadeiro_falso", enunciado: "A anodização é aplicada sobretudo ao alumínio e às suas ligas.", correta: true, etiquetas: { [T]: "Anodização" } },
      { id: "trat-pintura", tipo: "escolha_multipla", enunciado: "Na pintura eletrostática a pó, o que faz o pó aderir à peça antes da cura no forno?", opcoes: ["A atração eletrostática entre o pó carregado e a peça ligada à terra", "Uma cola aplicada previamente", "O calor da peça", "A humidade do ar"], correta: "A atração eletrostática entre o pó carregado e a peça ligada à terra", etiquetas: { [T]: "Pintura eletrostática" } },
      { id: "trat-polimento", tipo: "verdadeiro_falso", enunciado: "O polimento aumenta a rugosidade da superfície.", correta: false, etiquetas: { [T]: "Polimento" } },

      // Metals
      { id: "metal-aco-carbono", tipo: "verdadeiro_falso", enunciado: "O aço carbono sem proteção oxida (enferruja) facilmente em ambientes húmidos.", correta: true, etiquetas: { [M]: "Aço carbono" } },
      { id: "metal-inox", tipo: "escolha_multipla", enunciado: "A resistência à corrosão do aço inoxidável deve-se principalmente a que elemento de liga?", opcoes: ["Crómio", "Carbono", "Chumbo", "Enxofre"], correta: "Crómio", etiquetas: { [M]: "Aço inoxidável" } },
      { id: "metal-aluminio", tipo: "verdadeiro_falso", enunciado: "O alumínio forma naturalmente uma fina camada de óxido que o protege da corrosão.", correta: true, etiquetas: { [M]: "Alumínio" } },
      { id: "metal-cobre", tipo: "verdadeiro_falso", enunciado: "O cobre exposto à atmosfera forma, com o tempo, uma pátina esverdeada.", correta: true, etiquetas: { [M]: "Cobre" } },
      { id: "metal-latao", tipo: "escolha_multipla", enunciado: "O latão é uma liga de cobre com:", opcoes: ["Zinco", "Estanho", "Ferro", "Alumínio"], correta: "Zinco", etiquetas: { [M]: "Latão" } },

      // Standards
      { id: "norma-128-ocultas", tipo: "escolha_multipla", enunciado: "Segundo a ISO 128, que tipo de linha representa arestas invisíveis (ocultas)?", opcoes: ["Tracejada", "Contínua grossa", "Traço-ponto fina", "Contínua fina"], correta: "Tracejada", etiquetas: { [N]: "ISO 128 (linhas de desenho)" } },
      { id: "norma-128-eixo", tipo: "verdadeiro_falso", enunciado: "Segundo a ISO 128, as linhas de eixo representam-se com traço contínuo grosso.", correta: false, etiquetas: { [N]: "ISO 128 (linhas de desenho)" } },
      { id: "norma-128-cota", tipo: "escolha_multipla", enunciado: "Segundo a ISO 128, que tipo de linha se usa para as linhas de cota?", opcoes: ["Contínua fina", "Contínua grossa", "Tracejada", "Traço-ponto grossa"], correta: "Contínua fina", etiquetas: { [N]: "ISO 128 (linhas de desenho)" } },
      { id: "norma-1101", tipo: "escolha_multipla", enunciado: "A norma ISO 1101 define:", opcoes: ["Tolerâncias geométricas (forma, orientação, localização e batimento)", "Graus de preparação de superfícies de aço", "Tipos de linhas de desenho", "A composição química dos aços"], correta: "Tolerâncias geométricas (forma, orientação, localização e batimento)", etiquetas: { [N]: "ISO 1101 (tolerâncias geométricas)" } },
      { id: "norma-1101-orientacao", tipo: "verdadeiro_falso", enunciado: "Na ISO 1101, o paralelismo e a perpendicularidade são tolerâncias de orientação.", correta: true, etiquetas: { [N]: "ISO 1101 (tolerâncias geométricas)" } },
      { id: "norma-8501", tipo: "escolha_multipla", enunciado: "A norma ISO 8501-1 serve para avaliar:", opcoes: ["O grau de limpeza de superfícies de aço antes da pintura", "As tolerâncias geométricas de uma peça", "Os tipos de linhas num desenho técnico", "A dureza de um metal"], correta: "O grau de limpeza de superfícies de aço antes da pintura", etiquetas: { [N]: "ISO 8501-1 (preparação de superfícies)" } },
      { id: "norma-8501-sa3", tipo: "verdadeiro_falso", enunciado: "Na ISO 8501-1, o grau Sa 3 corresponde a uma limpeza por jato abrasivo até ao aço visualmente limpo.", correta: true, etiquetas: { [N]: "ISO 8501-1 (preparação de superfícies)" } },
    ];

    // activityID -> { url, deployedAt }
    this.deployments = new Map();

    // "activityID|studentID" -> json_params
    this.sessions = new Map();

    // activityID -> Map(studentID -> [{ metric, value, timestamp }])
    // Raw student interactions (LogStudentInteraction), in arrival order.
    // The Analytics Analyzer turns them into the analytics Inven!RA receives.
    this.analytics = new Map();

    // Sample raw interactions returned while an activity has no real student
    // data yet, so analytics_url always shows something to evaluate.
    this.sampleAnalytics = [
      {
        studentID: "1001",
        interactions: [
          { metric: "inicio", value: { perguntas: ["geral-1", "trat-galvanizacao", "metal-aco-carbono", "norma-128-ocultas", "norma-128-cota"] }, timestamp: "2026-11-20T10:00:00.000Z" },
          { metric: "resposta", value: { pergunta: "geral-1", resposta: "true" }, timestamp: "2026-11-20T10:02:10.000Z" },
          { metric: "resposta", value: { pergunta: "trat-galvanizacao", resposta: "Galvanização" }, timestamp: "2026-11-20T10:06:30.000Z" },
          { metric: "resposta", value: { pergunta: "metal-aco-carbono", resposta: "true" }, timestamp: "2026-11-20T10:09:05.000Z" },
          { metric: "resposta", value: { pergunta: "norma-128-ocultas", resposta: "Tracejada" }, timestamp: "2026-11-20T10:14:40.000Z" },
          { metric: "resposta", value: { pergunta: "norma-128-cota", resposta: "Contínua grossa" }, timestamp: "2026-11-20T10:19:15.000Z" },
          { metric: "conclusao", value: {}, timestamp: "2026-11-20T10:21:00.000Z" },
        ],
      },
      {
        studentID: "1002",
        interactions: [
          { metric: "inicio", value: { perguntas: ["geral-1", "trat-galvanizacao", "metal-aco-carbono"] }, timestamp: "2026-11-20T11:00:00.000Z" },
          { metric: "resposta", value: { pergunta: "geral-1", resposta: "false" }, timestamp: "2026-11-20T11:03:00.000Z" },
          { metric: "resposta", value: { pergunta: "geral-1", resposta: "true" }, timestamp: "2026-11-20T11:04:20.000Z" },
          { metric: "resposta", value: { pergunta: "trat-galvanizacao", resposta: "Anodização" }, timestamp: "2026-11-20T11:09:00.000Z" },
          { metric: "resposta", value: { pergunta: "metal-aco-carbono", resposta: "true" }, timestamp: "2026-11-20T11:13:30.000Z" },
          { metric: "conclusao", value: {}, timestamp: "2026-11-20T11:15:40.000Z" },
        ],
      },
      {
        studentID: "1003",
        interactions: [
          { metric: "inicio", value: { perguntas: ["geral-1", "geral-2"] }, timestamp: "2026-11-20T12:00:00.000Z" },
        ],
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

  // UI Manager / Analytics Tracker -> QueryQuestions(json_params)
  // Questions that fit the configuration: for every etiqueta of a question,
  // the configuration either doesn't set that parameter or sets the same
  // value. With no configuration ({}), returns the whole bank.
  queryQuestions(jsonParams = {}) {
    const fits = (q) =>
      Object.entries(q.etiquetas).every(
        ([param, value]) => !jsonParams[param] || jsonParams[param] === value
      );
    return structuredClone(this.questions.filter(fits));
  }

  // Analytics Tracker -> SaveAnalyticsData(activityID, Inven!RAstdID, metric, value)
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

  // Analytics Tracker -> GetAnalyticsData(activityID)
  // Returns the raw data: [{ studentID, interactions: [{ metric, value, timestamp }] }].
  // Falls back to the sample data while no student has recorded anything.
  getAnalyticsData(activityID) {
    const students = this.analytics.get(activityID);
    if (!students || students.size === 0) {
      return structuredClone(this.sampleAnalytics);
    }
    return [...students].map(([studentID, interactions]) => ({
      studentID,
      interactions: structuredClone(interactions),
    }));
  }
}

module.exports = Database;
