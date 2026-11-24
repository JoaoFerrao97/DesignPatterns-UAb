// Exercises page (Provide activity) - shown to the student.
// Built from the session configuration (GetSessionConfig) and the questions
// that fit it (QueryQuestions). Only the statements and options go to the
// browser - never the correct answers.

const Database = require("../Database/database");
const { readTemplate, fillTemplate, escapeHtml } = require("./helpers/htmlHelpers");
const { labelOf } = require("./helpers/labels");

const TEMPLATE = readTemplate("activity.html");

// Random order, so the correct option isn't always in the same place.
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

  const config = db.getSessionConfig(activityID, studentID);
  if (!config) {
    return null;
  }
  const questions = db.queryQuestions(config);

  const configuracao =
    Object.entries(config)
      .map(([name, value]) => `<li>${escapeHtml(labelOf(name))}: ${escapeHtml(value)}</li>`)
      .join("\n      ") || "<li>(sem configuração)</li>";

  const perguntas = questions.map((q, i) => renderQuestion(q, i + 1)).join("\n    ");

  const dados = JSON.stringify({
    telemetria: `/atividade/${encodeURIComponent(activityID)}/aluno/${encodeURIComponent(studentID)}/telemetria`,
    perguntas: questions.map((q) => q.id),
  }).replace(/</g, "\\u003c");

  return fillTemplate(TEMPLATE, { configuracao, perguntas, dados });
}

module.exports = { getActivityHTML };
