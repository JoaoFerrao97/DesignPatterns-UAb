// Declares the factory method createQuestion(data), which returns a
// Question. It does NOT know which concrete class is created: each
// subclass (ConcreteCreator) decides that by overriding the factory method.
//
// create(data) is the Creator's own operation that USES the factory method:
// it checks the data every question needs, asks the subclass for the object,
// and makes sure the result is a Question. It is written once, here, and
// works for every question type.

const Question = require("../products/Question");

class QuestionCreator {
  constructor() {
    if (new.target === QuestionCreator) {
      throw new Error("QuestionCreator is abstract: use a concrete creator");
    }
  }

  // The factory method: implemented by each ConcreteCreator.
  createQuestion(data) {
    throw new Error("Not implemented: createQuestion");
  }

  create(data) {
    if (!data || !data.id || !data.enunciado) {
      throw new Error("Invalid question data: id and enunciado are required");
    }
    const question = this.createQuestion(data);
    if (!(question instanceof Question)) {
      throw new Error(`${this.constructor.name}.createQuestion must return a Question`);
    }
    return question;
  }
}

module.exports = QuestionCreator;
