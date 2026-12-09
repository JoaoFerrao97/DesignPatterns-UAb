// A multiple choice question: the student picks one of several options.

const Question = require("./Question");

// Random order, so the correct option isn't always in the same place.
function shuffle(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

class MultipleChoiceQuestion extends Question {
  constructor(data) {
    super(data);
    this.opcoes = data.opcoes;
  }

  getTypeLabel() {
    return "Escolha múltipla";
  }

  getOptions() {
    return shuffle(this.opcoes).map((option) => ({ value: option, text: option }));
  }

  isCorrect(answer) {
    return answer === this.correta;
  }
}

module.exports = MultipleChoiceQuestion;
