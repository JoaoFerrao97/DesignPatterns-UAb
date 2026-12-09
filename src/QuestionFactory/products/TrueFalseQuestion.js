// A true/false question. The browser sends the answer as "true" or "false".

const Question = require("./Question");

class TrueFalseQuestion extends Question {
  getTypeLabel() {
    return "Verdadeiro ou falso";
  }

  getOptions() {
    return [
      { value: "true", text: "Verdadeiro" },
      { value: "false", text: "Falso" },
    ];
  }

  isCorrect(answer) {
    return answer === String(this.correta);
  }

  describeAnswer(answer) {
    if (answer === "true") return "Verdadeiro";
    if (answer === "false") return "Falso";
    return answer;
  }
}

module.exports = TrueFalseQuestion;
