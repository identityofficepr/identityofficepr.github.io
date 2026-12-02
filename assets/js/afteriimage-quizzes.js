(() => {
  'use strict';
  const root = document.querySelector('[data-quiz]');
  const data = document.querySelector('#quiz-data');
  if (!root || !data) return;

  const quiz = JSON.parse(data.textContent);
  const heading = root.querySelector('[data-question]');
  const progress = root.querySelector('[data-progress]');
  const options = root.querySelector('[data-options]');
  const next = root.querySelector('[data-next]');
  const back = root.querySelector('[data-back]');
  const restart = root.querySelector('[data-restart]');
  const result = root.querySelector('[data-result]');
  const answers = [];
  let index = 0;

  function showQuestion(focus) {
    const [question, choices] = quiz.questions[index];
    result.hidden = true;
    heading.hidden = false;
    progress.textContent = 'Question ' + (index + 1) + ' of ' + quiz.questions.length;
    heading.textContent = question;
    options.replaceChildren(...choices.map((choice, number) => {
      const label = document.createElement('label');
      const input = document.createElement('input');
      input.type = 'radio';
      input.name = 'quiz-answer';
      input.checked = answers[index] === number;
      input.addEventListener('change', () => {
        answers[index] = number;
        next.disabled = false;
      });
      const text = document.createElement('span');
      text.textContent = choice;
      label.append(input, text);
      return label;
    }));
    options.hidden = false;
    next.hidden = false;
    next.disabled = answers[index] === undefined;
    next.textContent = index + 1 === quiz.questions.length ? 'See my result' : 'Next question';
    back.hidden = index === 0;
    restart.hidden = true;
    if (focus) heading.focus();
  }

  function showResult() {
    let title;
    let description;
    if (quiz.trivia) {
      const score = answers.filter((answer, i) => answer === quiz.questions[i][2]).length;
      title = score + ' out of ' + quiz.questions.length;
      description = score === quiz.questions.length ? 'You know your pop history.' : 'See how each question shook out.';
    } else if (quiz.reflection) {
      [title, description] = quiz.results[answers[1]];
    } else {
      const counts = quiz.results.map((_, i) => answers.filter(answer => answer === i).length);
      const high = Math.max(...counts);
      const leading = counts.map((count, i) => count === high ? i : -1).filter(i => i >= 0);
      const type = leading.includes(answers[0]) ? answers[0] : leading[0];
      [title, description] = quiz.results[type];
    }

    progress.textContent = quiz.reflection ? 'A thought to take with you' : 'Your result';
    heading.hidden = true;
    options.hidden = true;
    next.hidden = true;
    back.hidden = false;
    restart.hidden = false;
    const resultTitle = result.querySelector('h2');
    resultTitle.textContent = title;
    result.querySelector('p').textContent = description;
    const explanations = result.querySelector('ol');
    explanations.replaceChildren();
    if (quiz.trivia) {
      quiz.questions.forEach((question, i) => {
        const item = document.createElement('li');
        item.textContent = (answers[i] === question[2] ? 'Correct. ' : 'Missed. ') + question[3];
        explanations.append(item);
      });
    }
    result.hidden = false;
    resultTitle.focus();
  }

  next.addEventListener('click', () => {
    if (answers[index] === undefined) return;
    if (index === quiz.questions.length - 1) {
      showResult();
      return;
    }
    index += 1;
    showQuestion(true);
  });
  back.addEventListener('click', () => {
    if (result.hidden && index > 0) index -= 1;
    showQuestion(true);
  });
  restart.addEventListener('click', () => {
    answers.length = 0;
    index = 0;
    showQuestion(true);
  });

  showQuestion(false);
})();
