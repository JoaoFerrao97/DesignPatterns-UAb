// Exercises page (Provide activity) - shown to the student.
// Built from the session configuration (GetSessionConfig) and the questions
// that fit it (QueryQuestions). Only the statements and options go to the
// browser - never the correct answers.

const Database = require("../Database/database");
const { createQuestion } = require("../QuestionFactory/questionFactory");
const { readTemplate, fillTemplate, escapeHtml } = require("./helpers/htmlHelpers");
const { labelOf } = require("./helpers/labels");

const TEMPLATE = readTemplate("activity.html");

function renderOption(questionId, value, text) {
  return `<label class="opcao"><input type="radio" name="${escapeHtml(questionId)}" value="${escapeHtml(value)}"> ${escapeHtml(text)}</label>`;
}

// Works for any question type: the Question object (created by the Factory
// Method) says which options it has and how its type is called.
function renderQuestion(question, index) {
  const options = question
    .getOptions()
    .map((option) => renderOption(question.id, option.value, option.text))
    .join("");

  return `<fieldset class="pergunta">
      <legend>${index}. ${escapeHtml(question.enunciado)}</legend>
      <p class="tipo">${escapeHtml(question.getTypeLabel())}</p>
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
  const questions = db.queryQuestions(config).map(createQuestion);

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
