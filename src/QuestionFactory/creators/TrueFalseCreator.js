// Overrides the factory method to create true/false questions.

const QuestionCreator = require("./QuestionCreator");
const TrueFalseQuestion = require("../products/TrueFalseQuestion");

class TrueFalseCreator extends QuestionCreator {
  createQuestion(data) {
    return new TrueFalseQuestion(data);
  }
}

module.exports = TrueFalseCreator;
