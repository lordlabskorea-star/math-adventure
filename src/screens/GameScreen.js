import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, SafeAreaView, Animated, Dimensions,
} from 'react-native';
import { COLORS, FONTS, SIZES, SHADOWS } from '../constants/theme';
import { generateProblemSet } from '../utils/problemGenerator';
import { addReward, getUserData, updateUserData, saveLearningRecord, addBadge } from '../utils/storage';
import { REWARDS } from '../constants/gameData';

const { width } = Dimensions.get('window');
const TOTAL_PROBLEMS = 10;

export default function GameScreen({ navigation, route }) {
  const { category, difficulty } = route.params;
  const [problems, setProblems] = useState([]);
  const [current, setCurrent] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [maxStreak, setMaxStreak] = useState(0);
  const [selected, setSelected] = useState(null);
  const [isCorrect, setIsCorrect] = useState(null);
  const [results, setResults] = useState([]);
  const shakeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const set = generateProblemSet(category, difficulty, TOTAL_PROBLEMS);
    setProblems(set);
    Animated.timing(fadeAnim, { toValue: 1, duration: 400, useNativeDriver: true }).start();
  }, []);

  const problem = problems[current];

  const handleAnswer = (choice) => {
    if (selected !== null) return;
    setSelected(choice);
    const correct = choice === problem.answer;
    setIsCorrect(correct);

    if (correct) {
      setScore(s => s + 1);
      setStreak(s => {
        const next = s + 1;
        if (next > maxStreak) setMaxStreak(next);
        return next;
      });
      Animated.sequence([
        Animated.timing(scaleAnim, { toValue: 1.2, duration: 150, useNativeDriver: true }),
        Animated.timing(scaleAnim, { toValue: 1, duration: 150, useNativeDriver: true }),
      ]).start();
    } else {
      setStreak(0);
      Animated.sequence([
        Animated.timing(shakeAnim, { toValue: 10, duration: 50, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: -10, duration: 50, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: 10, duration: 50, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: 0, duration: 50, useNativeDriver: true }),
      ]).start();
    }

    setResults(r => [...r, { ...problem, userAnswer: choice, correct }]);

    setTimeout(() => {
      if (current + 1 >= TOTAL_PROBLEMS) {
        finishGame(correct);
      } else {
        setCurrent(c => c + 1);
        setSelected(null);
        setIsCorrect(null);
      }
    }, 1000);
  };

  const finishGame = async (lastCorrect) => {
    const finalScore = score + (lastCorrect ? 1 : 0);
    const finalStreak = lastCorrect ? Math.max(maxStreak, streak + 1) : maxStreak;
    const stars = finalScore * REWARDS.correctAnswer.stars;
    const coins = finalScore * REWARDS.correctAnswer.coins;
    const bonusCoins = finalScore === TOTAL_PROBLEMS ? REWARDS.perfectStage.coins : 0;

    await addReward(stars, coins + bonusCoins);

    const userData = await getUserData();
    await updateUserData({
      totalProblems: userData.totalProblems + TOTAL_PROBLEMS,
      totalCorrect: userData.totalCorrect + finalScore,
      maxStreak: Math.max(userData.maxStreak, finalStreak),
    });

    if (userData.totalProblems + TOTAL_PROBLEMS >= 100) await addBadge('problems_100');
    if (userData.totalProblems + TOTAL_PROBLEMS >= 500) await addBadge('problems_500');
    if (finalStreak >= 10) await addBadge('streak_10');
    if (finalStreak >= 20) await addBadge('streak_20');
    if (finalScore === TOTAL_PROBLEMS && difficulty === 'hard') {
      if (category === 'addition') await addBadge('add_master');
      if (category === 'subtraction') await addBadge('sub_master');
      if (category === 'multiplication') await addBadge('mul_master');
    }
    if (userData.totalProblems === 0) await addBadge('first_step');

    await saveLearningRecord({
      category,
      difficulty,
      score: finalScore,
      total: TOTAL_PROBLEMS,
      streak: finalStreak,
    });

    navigation.replace('Result', {
      score: finalScore,
      total: TOTAL_PROBLEMS,
      stars,
      coins: coins + bonusCoins,
      streak: finalStreak,
      category,
      difficulty,
      results: results.concat({
        ...problem,
        userAnswer: selected,
        correct: lastCorrect,
      }),
    });
  };

  if (!problem) return <View style={styles.container}><Text>로딩 중...</Text></View>;

  const categoryLabels = { addition: '덧셈', subtraction: '뺄셈', multiplication: '곱셈' };
  const categoryColors = { addition: COLORS.addition, subtraction: COLORS.subtraction, multiplication: COLORS.multiplication };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backText}>✕</Text>
        </TouchableOpacity>
        <Text style={styles.progress}>{current + 1} / {TOTAL_PROBLEMS}</Text>
        <View style={styles.streakBox}>
          <Text style={styles.streakText}>🔥 {streak}</Text>
        </View>
      </View>

      <View style={styles.progressBar}>
        <View style={[styles.progressFill, { width: `${((current + 1) / TOTAL_PROBLEMS) * 100}%`, backgroundColor: categoryColors[category] || COLORS.primary }]} />
      </View>

      <Animated.View style={[styles.problemArea, { opacity: fadeAnim, transform: [{ translateX: shakeAnim }] }]}>
        {problem.objects && category === 'addition' && (
          <View style={styles.objectRow}>
            <Text style={styles.objectText}>{problem.objects.left.join('')}</Text>
            <Text style={styles.operatorBig}>+</Text>
            <Text style={styles.objectText}>{problem.objects.right.join('')}</Text>
          </View>
        )}

        {problem.grid && category === 'multiplication' && (
          <View style={styles.gridArea}>
            {Array.from({ length: Math.min(problem.grid.rows, 5) }).map((_, r) => (
              <View key={r} style={styles.gridRow}>
                {Array.from({ length: Math.min(problem.grid.cols, 5) }).map((_, c) => (
                  <Text key={c} style={styles.gridItem}>⭐</Text>
                ))}
              </View>
            ))}
            {problem.grid.rows > 5 && <Text style={styles.moreText}>... 더 많아요!</Text>}
          </View>
        )}

        <Animated.Text style={[styles.questionText, { transform: [{ scale: scaleAnim }] }]}>
          {problem.question}
        </Animated.Text>
      </Animated.View>

      <View style={styles.choicesGrid}>
        {problem.choices.map((choice, i) => {
          let btnStyle = styles.choiceBtn;
          if (selected !== null) {
            if (choice === problem.answer) btnStyle = [styles.choiceBtn, styles.correctBtn];
            else if (choice === selected && !isCorrect) btnStyle = [styles.choiceBtn, styles.wrongBtn];
          }
          return (
            <TouchableOpacity
              key={i}
              style={btnStyle}
              onPress={() => handleAnswer(choice)}
              disabled={selected !== null}
            >
              <Text style={[styles.choiceText, selected !== null && choice === problem.answer && { color: '#fff' }, selected === choice && !isCorrect && { color: '#fff' }]}>
                {choice}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {isCorrect !== null && (
        <View style={styles.feedback}>
          <Text style={styles.feedbackText}>
            {isCorrect ? '🎉 정답이에요!' : `😢 아쉬워요! 정답은 ${problem.answer}이에요`}
          </Text>
        </View>
      )}

      <View style={styles.scoreBar}>
        <Text style={styles.scoreText}>⭐ {score}점</Text>
        <Text style={styles.categoryLabel}>{categoryLabels[category]} - {difficulty === 'easy' ? '초급' : difficulty === 'medium' ? '중급' : '고급'}</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background, paddingTop: 50 },
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: SIZES.padding, marginBottom: 8 },
  backBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: COLORS.white, justifyContent: 'center', alignItems: 'center', ...SHADOWS.small },
  backText: { fontSize: 20, color: COLORS.textLight },
  progress: { fontSize: FONTS.body, fontWeight: '700', color: COLORS.text },
  streakBox: { backgroundColor: '#FEF3C7', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12 },
  streakText: { fontSize: FONTS.caption, fontWeight: '700' },
  progressBar: { height: 8, backgroundColor: '#E5E7EB', borderRadius: 4, marginHorizontal: SIZES.padding, marginBottom: 20 },
  progressFill: { height: 8, borderRadius: 4 },
  problemArea: { alignItems: 'center', paddingHorizontal: SIZES.padding, marginBottom: 20 },
  objectRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 16, flexWrap: 'wrap', justifyContent: 'center' },
  objectText: { fontSize: 28, letterSpacing: 2 },
  operatorBig: { fontSize: 30, marginHorizontal: 10, fontWeight: '800', color: COLORS.primary },
  gridArea: { marginBottom: 16, alignItems: 'center' },
  gridRow: { flexDirection: 'row', marginBottom: 4 },
  gridItem: { fontSize: 22, marginHorizontal: 2 },
  moreText: { fontSize: 14, color: COLORS.textLight },
  questionText: { fontSize: FONTS.problem, fontWeight: '800', color: COLORS.text },
  choicesGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 12, paddingHorizontal: SIZES.padding },
  choiceBtn: { width: (width - SIZES.padding * 2 - 12) / 2, paddingVertical: 22, backgroundColor: COLORS.white, borderRadius: SIZES.radius, alignItems: 'center', ...SHADOWS.small },
  correctBtn: { backgroundColor: COLORS.success },
  wrongBtn: { backgroundColor: COLORS.danger },
  choiceText: { fontSize: FONTS.subtitle, fontWeight: '800', color: COLORS.text },
  feedback: { alignItems: 'center', marginTop: 16 },
  feedbackText: { fontSize: FONTS.body, fontWeight: '700', color: COLORS.text },
  scoreBar: { position: 'absolute', bottom: 40, left: 0, right: 0, flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: SIZES.padding * 2 },
  scoreText: { fontSize: FONTS.body, fontWeight: '700', color: COLORS.accent },
  categoryLabel: { fontSize: FONTS.caption, color: COLORS.textLight },
});
