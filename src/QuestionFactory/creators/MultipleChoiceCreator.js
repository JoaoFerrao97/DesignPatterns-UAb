// Overrides the factory method to create multiple choice questions.

const QuestionCreator = require("./QuestionCreator");
const MultipleChoiceQuestion = require("../products/MultipleChoiceQuestion");

class MultipleChoiceCreator extends QuestionCreator {
  createQuestion(data) {
    return new MultipleChoiceQuestion(data);
  }
}

module.exports = MultipleChoiceCreator;
