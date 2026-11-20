// Analytics Analyzer - Component
// Interface - IAnalyticsAnalyzer
//
// EvaluateAnalytics(Data Structure da Data Analytics)
//   -> Data Structure da Data Analytics Results
//
// Receives the raw interactions of each student (as stored by
// SaveAnalyticsData) plus the question bank (answer key), and computes the
// analytics declared in analytics_list_url:
//   - percentagem_de_acerto: correct answers / questions shown x 100
//   - tempo_ate_conclusao: seconds from the first "inicio" to the last
//     "conclusao" (null while the student hasn't submitted)
//   - log_com_registo_de_operacoes: every interaction, in order
// It reads nothing from the Database: it only evaluates the data it gets.

function seconds(fromIso, toIso) {
  return Math.round((Date.parse(toIso) - Date.parse(fromIso)) / 1000);
}

function hhmmss(iso) {
  return iso.slice(11, 19);
}

function describeAnswer(value) {
  if (value === "true") return "Verdadeiro";
  if (value === "false") return "Falso";
  return value;
}

function describe(interaction) {
  const { metric, value = {}, timestamp } = interaction;
  const time = hhmmss(timestamp);
  switch (metric) {
    case "inicio":
      return `${time} iniciou (${(value.perguntas || []).length} perguntas)`;
    case "resposta":
      return `${time} respondeu ${value.pergunta}: ${describeAnswer(value.resposta)}`;
    case "conclusao":
      return `${time} submeteu`;
    default:
      return `${time} ${metric}`;
  }
}

function evaluateStudent({ studentID, interactions }, answerKey) {
  const starts = interactions.filter((i) => i.metric === "inicio");
  const ends = interactions.filter((i) => i.metric === "conclusao");

  // Questions shown in the latest attempt.
  const lastStart = starts[starts.length - 1];
  const shown = lastStart ? lastStart.value.perguntas || [] : [];

  // Latest answer to each question (a student may change an answer).
  const answers = new Map();
  for (const i of interactions) {
    if (i.metric === "resposta") answers.set(i.value.pergunta, i.value.resposta);
  }

  // Only answers to questions that were shown count, so the result can never
  // go above 100%.
  const counted = shown.length ? [...answers].filter(([id]) => shown.includes(id)) : [...answers];
  const total = shown.length || answers.size;
  const correct = counted.filter(
    ([questionId, answer]) =>
      answerKey.has(questionId) && String(answerKey.get(questionId)) === String(answer)
  ).length;

  return {
    studentID,
    metrics: {
      percentagem_de_acerto: total ? Math.round((correct / total) * 100) : 0,
      tempo_ate_conclusao:
        starts.length && ends.length
          ? seconds(starts[0].timestamp, ends[ends.length - 1].timestamp)
          : null,
      log_com_registo_de_operacoes: interactions.map(describe).join("; "),
    },
  };
}

// EvaluateAnalytics({ records, questions }) -> [{ studentID, metrics }]
function evaluateAnalytics({ records, questions }) {
  const answerKey = new Map(questions.map((q) => [q.id, q.correta]));
  return records.map((record) => evaluateStudent(record, answerKey));
}

module.exports = { evaluateAnalytics };
