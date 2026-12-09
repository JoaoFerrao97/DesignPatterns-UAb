// This file only chooses WHICH ConcreteCreator handles each "tipo" stored in
// the question bank. It is the one place to change when a new question type
// is added: create its Question subclass and its Creator subclass, and
// register the creator below. The code that uses questions stays the same.

const MultipleChoiceCreator = require("./creators/MultipleChoiceCreator");
const TrueFalseCreator = require("./creators/TrueFalseCreator");

const CREATORS = {
  escolha_multipla: new MultipleChoiceCreator(),
  verdadeiro_falso: new TrueFalseCreator(),
};

// Question data from the database -> Question object of the right type.
function createQuestion(data) {
  const creator = CREATORS[data && data.tipo];
  if (!creator) {
    throw new Error(`Unknown question type: ${data && data.tipo}`);
  }
  return creator.create(data);
}

module.exports = { createQuestion };
