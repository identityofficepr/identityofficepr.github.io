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
  const bar = root.querySelector('[data-bar]');
  const share = root.querySelector('[data-share]');
  const shareStatus = root.querySelector('[data-share-status]');
  let shareText = '';
  let index = 0; let credited = false;

  function showQuestion(focus) {
    const [question, choices] = quiz.questions[index];
    result.hidden = true;
    heading.hidden = false;
    progress.textContent = 'Question ' + (index + 1) + ' of ' + quiz.questions.length;
    heading.textContent = question;
    if (bar) bar.value = Math.round((index / quiz.questions.length) * 100);
    if (share) share.hidden = true;
    if (shareStatus) shareStatus.textContent = '';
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
    if (!credited) {
      credited = true;
      try {
        const key='afteriimage-game-points-v1';
        const receipts=JSON.parse(localStorage.getItem(key)||'[]');
        const points=quiz.trivia?10+answers.filter((a,i)=>a===quiz.questions[i][2]).length:15;
        receipts.push({name:quiz.reflection?'Private reflection':quiz.title,points,date:new Date().toISOString()});
        localStorage.setItem(key,JSON.stringify(receipts));
        if(shareStatus)shareStatus.textContent='+'+points+' GAME POINTS earned.';
      } catch {}
    }
    let title, description, breakdown = [];
    if (quiz.trivia) {
      const score = answers.filter((a, i) => a === quiz.questions[i][2]).length;
      const percent = Math.round(score / quiz.questions.length * 100);
      const level = percent >= 90 ? 'Pop culture editor' : percent >= 70 ? 'Certified pop culture insider' : percent >= 50 ? 'Casual culture connoisseur' : 'The rising intern';
      title = level + ' — ' + score + '/' + quiz.questions.length + ' (' + percent + '%)';
      description = percent >= 90 ? 'You know the headlines and the history. The desk is yours.' : percent >= 70 ? 'You have a strong grasp of the pop culture canon, with a few blind spots.' : percent >= 50 ? 'You know the big moments. The answer review will fill in the gaps.' : 'A fresh start for your pop culture education. Read the answer key and see how much you can learn.';
    } else {
      const counts = quiz.results.map(() => 0);
      const raw = quiz.results.map(() => 0);
      answers.forEach((answer, i) => {
        const mapping = quiz.questions[i][2];
        const [type, weight] = Array.isArray(mapping) ? mapping[answer] : [answer, 1];
        counts[type] += weight; raw[type]++;
      });
      const ranked = counts.map((score,i)=>({score,i})).sort((a,b)=>b.score-a.score || raw[b.i]-raw[a.i] || a.i-b.i);
      const total = counts.reduce((a,b)=>a+b,0);
      const winner = ranked[0].i;
      [title, description] = quiz.results[winner];
      const tied = ranked.filter(x=>x.score===ranked[0].score);
      if (tied.length>1) {
        title = tied.map(x=>quiz.results[x.i][0]).join(' + ') + ' (mixed result)';
        description = tied.map(x=>quiz.results[x.i][1]).join(' ') + ' Your top scores tied, so there is no single dominant pattern.';
      } else if (ranked[0].score-ranked[1].score<=2) {
        description += ' Your runner-up, ' + quiz.results[ranked[1].i][0] + ', was close; your answers suggest a blend rather than a rigid category.';
      }
      breakdown = ranked.map(x=>quiz.results[x.i][0]+': '+x.score+'/'+total+' weighted points ('+Math.round(x.score/total*100)+'% of points)');
    }
    if (bar) bar.value = 100;
    shareText = 'My AFTERIIMAGE. result: ' + title + ' — ' + quiz.title + ' ' + location.origin + location.pathname;
    if (share && !quiz.reflection) share.hidden = false;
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
    if (!quiz.trivia && !quiz.reflection) {
      breakdown.forEach(line => {
        const item = document.createElement('li'); item.textContent = line; explanations.append(item);
      });
    }
    if (quiz.trivia) {
      quiz.questions.forEach((question, i) => {
        const item = document.createElement('li');
        item.textContent = question[0] + ' Your answer: ' + question[1][answers[i]] + '. ' + (answers[i] === question[2] ? 'Correct. ' : 'Correct answer: ' + question[1][question[2]] + '. ') + question[3];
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
    answers.length = 0; credited = false;
    index = 0;
    showQuestion(true);
  });

  if (share) share.addEventListener('click', async () => {
    try {
      if (navigator.share) await navigator.share({title:quiz.title,text:shareText});
      else if (navigator.clipboard) {await navigator.clipboard.writeText(shareText); if(shareStatus) shareStatus.textContent='Result copied.';}
      else if (shareStatus) shareStatus.textContent=shareText;
    } catch (e) {if(e.name!=='AbortError' && shareStatus) shareStatus.textContent=shareText;}
  });
  if (quiz.reflection && share) share.remove();
  showQuestion(false);
})();
