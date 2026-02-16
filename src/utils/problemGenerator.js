import { DIFFICULTY_RANGES, OBJECTS } from '../constants/gameData';

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function getRandomObjects(count) {
  const pool = [...OBJECTS.fruits, ...OBJECTS.animals];
  const obj = pool[Math.floor(Math.random() * pool.length)];
  return Array(count).fill(obj);
}

export function generateAddition(difficulty = 'easy') {
  const range = DIFFICULTY_RANGES.addition[difficulty];
  const a = randomInt(range.min, range.max);
  const b = randomInt(range.min, range.max);
  const answer = a + b;
  const choices = generateChoices(answer, range.min, range.max * 2);

  return {
    type: 'addition',
    difficulty,
    a,
    b,
    operator: '+',
    question: `${a} + ${b} = ?`,
    answer,
    choices,
    objects: { left: getRandomObjects(a), right: getRandomObjects(b) },
  };
}

export function generateSubtraction(difficulty = 'easy') {
  const range = DIFFICULTY_RANGES.subtraction[difficulty];
  let a = randomInt(range.min, range.max);
  let b = randomInt(range.min, Math.min(a, range.max));
  if (b > a) [a, b] = [b, a];
  const answer = a - b;
  const choices = generateChoices(answer, 0, range.max);

  return {
    type: 'subtraction',
    difficulty,
    a,
    b,
    operator: '-',
    question: `${a} - ${b} = ?`,
    answer,
    choices,
    objects: { left: getRandomObjects(a), removed: b },
  };
}

export function generateMultiplication(difficulty = 'easy') {
  const range = DIFFICULTY_RANGES.multiplication[difficulty];
  const factor = range.factors[Math.floor(Math.random() * range.factors.length)];
  const b = randomInt(1, range.max);
  const a = factor;
  const answer = a * b;
  const choices = generateChoices(answer, 1, a * range.max + 5);

  return {
    type: 'multiplication',
    difficulty,
    a,
    b,
    operator: '×',
    question: `${a} × ${b} = ?`,
    answer,
    choices,
    grid: { rows: b, cols: a },
  };
}

export function generateGugudan(dan) {
  const b = randomInt(1, 9);
  const answer = dan * b;
  const choices = generateChoices(answer, dan, dan * 9);

  return {
    type: 'gugudan',
    dan,
    a: dan,
    b,
    operator: '×',
    question: `${dan} × ${b} = ?`,
    answer,
    choices,
  };
}

function generateChoices(answer, min, max) {
  const choiceSet = new Set([answer]);
  while (choiceSet.size < 4) {
    let wrong;
    const offset = randomInt(1, 5);
    if (Math.random() > 0.5) {
      wrong = answer + offset;
    } else {
      wrong = Math.max(0, answer - offset);
    }
    if (wrong !== answer && wrong >= 0) {
      choiceSet.add(wrong);
    }
  }
  return shuffle([...choiceSet]);
}

export function generateProblem(category, difficulty, dan) {
  switch (category) {
    case 'addition':
      return generateAddition(difficulty);
    case 'subtraction':
      return generateSubtraction(difficulty);
    case 'multiplication':
      return generateMultiplication(difficulty);
    case 'gugudan':
      return generateGugudan(dan || 2);
    default:
      return generateAddition(difficulty);
  }
}

export function generateProblemSet(category, difficulty, count = 10, dan) {
  return Array.from({ length: count }, () =>
    generateProblem(category, difficulty, dan)
  );
}
