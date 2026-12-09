// The interface of every question type. The code that uses questions (UI
// Manager, Analytics Analyzer, Analytics Tracker) only knows this class: it
// never checks the type ("escolha_multipla", "verdadeiro_falso") itself.
// Each concrete question decides how it is shown and how it is corrected.

class Question {
  constructor(data) {
    if (new.target === Question) {
      throw new Error("Question is abstract: create a concrete question type");
    }
    this.id = data.id;
    this.tipo = data.tipo;
    this.enunciado = data.enunciado;
    this.correta = data.correta;
  }

  // Text shown under the statement, e.g. "Escolha múltipla".
  getTypeLabel() {
    throw new Error("Not implemented: getTypeLabel");
  }

  // Options shown to the student: [{ value, text }].
  // value = what the browser sends back; text = what the student reads.
  getOptions() {
    throw new Error("Not implemented: getOptions");
  }

  // Is this answer (as sent by the browser, a string)
  isCorrect(answer) {
    throw new Error("Not implemented: isCorrect");
  }

  // Is this answer one of the options of the question?
  isValidAnswer(answer) {
    return this.getOptions().some((option) => option.value === answer);
  }

  // How the answer is written in the operations log.
  describeAnswer(answer) {
    return answer;
  }
}

module.exports = Question;
