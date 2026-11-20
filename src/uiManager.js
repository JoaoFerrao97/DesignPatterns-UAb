// UI Manager - Component
// Builds the HTML pages of the Activity Provider. The page layout lives in
// templates (src/views/*.html); the data comes from the Database (IDatabase).
//
// Configuration Interface (config_url) -> RequestConfigUI()
// The form fields are generated from the same parameter list that
// json_params_url returns (QueryConfigParams), so the field names on the page
// always match what Inven!RA reads.
//
// Exercises (Provide activity) -> GetActivityHTML(activityID, Inven!RAstdID)
// Builds the student's exercises page from the session configuration
// (GetSessionConfig) and the questions that fit it (QueryQuestions).

const fs = require("fs");
const path = require("path");

const Database = require("./database");

const readTemplate = (name) =>
  fs.readFileSync(path.join(__dirname, "views", name), "utf8");

const CONFIG_TEMPLATE = readTemplate("config.html");
const ACTIVITY_TEMPLATE = readTemplate("activity.html");
const HOME_TEMPLATE = readTemplate("home.html");

// Fills {{placeholders}}. A function is used as the replacement so "$" in
// the content is never treated as a special replacement pattern.
function fillTemplate(template, values) {
  return Object.entries(values).reduce(
    (html, [key, value]) => html.replace(`{{${key}}}`, () => value),
    template
  );
}

const LABELS = {
  tipos_de_tratamento_de_superficie_dos_metais: "Tipo de tratamento de superfície",
  tipos_de_metais: "Tipo de metal",
  normas_a_utilizar: "Norma a utilizar",
};

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function renderSelect(index, name, values) {
  const label = LABELS[name] || name;
  const options = values
    .map((v) => `<option value="${escapeHtml(v)}">${escapeHtml(v)}</option>`)
    .join("");
  return `<label for="${name}">${index}. ${escapeHtml(label)}</label>
    <select id="${name}" name="${name}">${options}</select>`;
}

function requestConfigUI() {
  const db = Database.getInstance();
  const params = db.queryConfigParams();
  const options = db.getUIOptions();

  const fields = params
    .map(({ name }, i) => renderSelect(i + 1, name, options[name] || []))
    .join("\n    ");

  return fillTemplate(CONFIG_TEMPLATE, { fields });
}

// ---------------------------------------------------------------------------
// Exercises page
// ---------------------------------------------------------------------------

function shuffle(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function renderOption(questionId, value, text) {
  return `<label class="opcao"><input type="radio" name="${escapeHtml(questionId)}" value="${escapeHtml(value)}"> ${escapeHtml(text)}</label>`;
}

// Only the statement and the options go to the browser - never the answer.
function renderQuestion(question, index) {
  const options =
    question.tipo === "verdadeiro_falso"
      ? renderOption(question.id, "true", "Verdadeiro") + renderOption(question.id, "false", "Falso")
      : shuffle(question.opcoes).map((o) => renderOption(question.id, o, o)).join("");
  const tipo = question.tipo === "verdadeiro_falso" ? "Verdadeiro ou falso" : "Escolha múltipla";

  return `<fieldset class="pergunta">
      <legend>${index}. ${escapeHtml(question.enunciado)}</legend>
      <p class="tipo">${tipo}</p>
      ${options}
    </fieldset>`;
}

// GetActivityHTML(activityID, Inven!RAstdID) -> HTML | null (no session)
function getActivityHTML(activityID, studentID) {
  const db = Database.getInstance();

  const config = db.getSessionConfig(activityID, studentID); // GetSessionConfig()
  if (!config) {
    return null;
  }
  const questions = db.queryQuestions(config); // QueryQuestions(json_params)

  const configuracao = Object.entries(config)
    .map(([name, value]) => `<li>${escapeHtml(LABELS[name] || name)}: ${escapeHtml(value)}</li>`)
    .join("\n      ") || "<li>(sem configuração)</li>";

  const perguntas = questions.map((q, i) => renderQuestion(q, i + 1)).join("\n    ");

  // Data for the page's script. "<" is escaped so the JSON can't close the
  // <script> tag it lives in.
  const dados = JSON.stringify({
    telemetria: `/atividade/${encodeURIComponent(activityID)}/aluno/${encodeURIComponent(studentID)}/telemetria`,
    perguntas: questions.map((q) => q.id),
  }).replace(/</g, "\\u003c");

  return fillTemplate(ACTIVITY_TEMPLATE, { configuracao, perguntas, dados });
}

// ---------------------------------------------------------------------------
// Home page (not part of the Inven!RA contract)
// ---------------------------------------------------------------------------

// GetHomeHTML() -> home page. The "Simular a Inven!RA" block gets one
// dropdown per configuration parameter, with the same options as /config.
function getHomeHTML() {
  const db = Database.getInstance();
  const params = db.queryConfigParams();
  const options = db.getUIOptions();

  const configFields = params
    .map(({ name }) => {
      const label = LABELS[name] || name;
      const opts = (options[name] || [])
        .map((v) => `<option value="${escapeHtml(v)}">${escapeHtml(v)}</option>`)
        .join("");
      return `<div class="campo"><label for="sim-${name}">${escapeHtml(label)}:</label><select id="sim-${name}" data-param="${name}">${opts}</select></div>`;
    })
    .join("\n  ");

  return fillTemplate(HOME_TEMPLATE, { configFields });
}

module.exports = { requestConfigUI, getActivityHTML, getHomeHTML };
