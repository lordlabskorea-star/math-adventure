export const DIFFICULTY = {
  EASY: 'easy',
  MEDIUM: 'medium',
  HARD: 'hard',
};

export const DIFFICULTY_LABELS = {
  easy: '초급 ⭐',
  medium: '중급 ⭐⭐',
  hard: '고급 ⭐⭐⭐',
};

export const DIFFICULTY_RANGES = {
  addition: {
    easy: { min: 1, max: 5 },
    medium: { min: 6, max: 20 },
    hard: { min: 21, max: 50 },
  },
  subtraction: {
    easy: { min: 1, max: 5 },
    medium: { min: 6, max: 20 },
    hard: { min: 21, max: 50 },
  },
  multiplication: {
    easy: { factors: [2, 5], max: 5 },
    medium: { factors: [3, 4, 6], max: 7 },
    hard: { factors: [7, 8, 9], max: 9 },
  },
};

export const GUGUDAN_STAGES = [2, 3, 4, 5, 6, 7, 8, 9];

export const CATEGORIES = [
  { id: 'addition', name: '덧셈', emoji: '➕', description: '숫자를 더해봐요!' },
  { id: 'subtraction', name: '뺄셈', emoji: '➖', description: '숫자를 빼봐요!' },
  { id: 'multiplication', name: '곱셈', emoji: '✖️', description: '숫자를 곱해봐요!' },
  { id: 'gugudan', name: '구구단', emoji: '🎵', description: '구구단을 외워봐요!' },
];

export const ADVENTURE_THEMES = [
  { id: 'forest', name: '마법의 숲', emoji: '🌳', color: '#34D399' },
  { id: 'ocean', name: '깊은 바다', emoji: '🌊', color: '#60A5FA' },
  { id: 'space', name: '우주 탐험', emoji: '🚀', color: '#C084FC' },
];

export const REWARDS = {
  correctAnswer: { stars: 1, coins: 5 },
  perfectStage: { stars: 5, coins: 50 },
  streakBonus: { 5: 10, 10: 30, 20: 100 },
  gugudanMaster: { stars: 10, coins: 100, badge: true },
};

export const BADGES = [
  { id: 'first_step', name: '첫 걸음', desc: '첫 문제를 풀었어요!', emoji: '👶' },
  { id: 'add_master', name: '덧셈 마스터', desc: '덧셈 고급을 클리어!', emoji: '🧮' },
  { id: 'sub_master', name: '뺄셈 마스터', desc: '뺄셈 고급을 클리어!', emoji: '✨' },
  { id: 'mul_master', name: '곱셈 마스터', desc: '곱셈 고급을 클리어!', emoji: '🌟' },
  { id: 'gugudan_2', name: '2단 마스터', desc: '구구단 2단 완료!', emoji: '2️⃣' },
  { id: 'gugudan_3', name: '3단 마스터', desc: '구구단 3단 완료!', emoji: '3️⃣' },
  { id: 'gugudan_4', name: '4단 마스터', desc: '구구단 4단 완료!', emoji: '4️⃣' },
  { id: 'gugudan_5', name: '5단 마스터', desc: '구구단 5단 완료!', emoji: '5️⃣' },
  { id: 'gugudan_6', name: '6단 마스터', desc: '구구단 6단 완료!', emoji: '6️⃣' },
  { id: 'gugudan_7', name: '7단 마스터', desc: '구구단 7단 완료!', emoji: '7️⃣' },
  { id: 'gugudan_8', name: '8단 마스터', desc: '구구단 8단 완료!', emoji: '8️⃣' },
  { id: 'gugudan_9', name: '9단 마스터', desc: '구구단 9단 완료!', emoji: '9️⃣' },
  { id: 'gugudan_all', name: '구구단 챔피언', desc: '구구단 전체 완료!', emoji: '🏆' },
  { id: 'streak_10', name: '연속 10문제', desc: '10문제 연속 정답!', emoji: '🔥' },
  { id: 'streak_20', name: '연속 20문제', desc: '20문제 연속 정답!', emoji: '💎' },
  { id: 'problems_100', name: '100문제 도전', desc: '총 100문제를 풀었어요!', emoji: '📚' },
  { id: 'problems_500', name: '500문제 도전', desc: '총 500문제를 풀었어요!', emoji: '🎓' },
];

export const CHARACTERS = [
  { id: 'bear', name: '곰돌이', emoji: '🐻', cost: 0 },
  { id: 'rabbit', name: '토끼', emoji: '🐰', cost: 0 },
  { id: 'cat', name: '고양이', emoji: '🐱', cost: 100 },
  { id: 'dog', name: '강아지', emoji: '🐶', cost: 100 },
  { id: 'penguin', name: '펭귄', emoji: '🐧', cost: 200 },
  { id: 'unicorn', name: '유니콘', emoji: '🦄', cost: 500 },
  { id: 'dragon', name: '드래곤', emoji: '🐉', cost: 1000 },
  { id: 'phoenix', name: '불사조', emoji: '🔥', cost: 2000 },
];

export const OBJECTS = {
  fruits: ['🍎', '🍊', '🍋', '🍇', '🍓', '🍑', '🍒', '🫐'],
  animals: ['🐶', '🐱', '🐰', '🐻', '🐼', '🐨', '🦊', '🐸'],
  stars: ['⭐', '🌟', '💫', '✨'],
};
