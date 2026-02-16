import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
  USER_DATA: 'math_adventure_user',
  LEARNING_HISTORY: 'math_adventure_history',
  RANKINGS: 'math_adventure_rankings',
  SETTINGS: 'math_adventure_settings',
};

const defaultUserData = {
  nickname: '수학 탐험가',
  character: 'bear',
  stars: 0,
  coins: 0,
  badges: [],
  ownedCharacters: ['bear', 'rabbit'],
  totalProblems: 0,
  totalCorrect: 0,
  maxStreak: 0,
  level: 1,
  exp: 0,
  createdAt: new Date().toISOString(),
};

export async function getUserData() {
  try {
    const data = await AsyncStorage.getItem(KEYS.USER_DATA);
    return data ? JSON.parse(data) : { ...defaultUserData };
  } catch {
    return { ...defaultUserData };
  }
}

export async function saveUserData(data) {
  try {
    await AsyncStorage.setItem(KEYS.USER_DATA, JSON.stringify(data));
  } catch (e) {
    console.error('Failed to save user data:', e);
  }
}

export async function updateUserData(updates) {
  const current = await getUserData();
  const updated = { ...current, ...updates };
  await saveUserData(updated);
  return updated;
}

export async function addReward(stars, coins) {
  const data = await getUserData();
  data.stars += stars;
  data.coins += coins;
  data.exp += stars * 10;
  if (data.exp >= data.level * 100) {
    data.exp -= data.level * 100;
    data.level += 1;
  }
  await saveUserData(data);
  return data;
}

export async function addBadge(badgeId) {
  const data = await getUserData();
  if (!data.badges.includes(badgeId)) {
    data.badges.push(badgeId);
    await saveUserData(data);
  }
  return data;
}

export async function saveLearningRecord(record) {
  try {
    const history = await getLearningHistory();
    history.push({
      ...record,
      timestamp: new Date().toISOString(),
    });
    await AsyncStorage.setItem(KEYS.LEARNING_HISTORY, JSON.stringify(history));
  } catch (e) {
    console.error('Failed to save learning record:', e);
  }
}

export async function getLearningHistory() {
  try {
    const data = await AsyncStorage.getItem(KEYS.LEARNING_HISTORY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export async function saveRanking(score, mode) {
  try {
    const rankings = await getRankings();
    rankings.push({
      score,
      mode,
      date: new Date().toISOString(),
    });
    rankings.sort((a, b) => b.score - a.score);
    await AsyncStorage.setItem(KEYS.RANKINGS, JSON.stringify(rankings.slice(0, 100)));
  } catch (e) {
    console.error('Failed to save ranking:', e);
  }
}

export async function getRankings() {
  try {
    const data = await AsyncStorage.getItem(KEYS.RANKINGS);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export async function getSettings() {
  try {
    const data = await AsyncStorage.getItem(KEYS.SETTINGS);
    return data ? JSON.parse(data) : { dailyLimit: 60, parentPin: '0000' };
  } catch {
    return { dailyLimit: 60, parentPin: '0000' };
  }
}

export async function saveSettings(settings) {
  try {
    await AsyncStorage.setItem(KEYS.SETTINGS, JSON.stringify(settings));
  } catch (e) {
    console.error('Failed to save settings:', e);
  }
}
