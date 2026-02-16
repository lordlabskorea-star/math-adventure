import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, SafeAreaView, Animated,Dimensions,
} from 'react-native';
import { COLORS, FONTS, SIZES, SHADOWS } from '../constants/theme';
import { generateGugudan } from '../utils/problemGenerator';
import { addReward, getUserData, updateUserData, saveLearningRecord, addBadge } from '../utils/storage';

const { width } = Dimensions.get('window');
const TOTAL = 9;

export default function GugudanScreen({ navigation, route }) {
  const dan = route.params?.dan || 2;
  const [problems, setProblems] = useState([]);
  const [current, setCurrent] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [selected, setSelected] = useState(null);
  const [isCorrect, setIsCorrect] = useState(null);
  const scaleAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const set = [];
    for (let i = 1; i <= 9; i++) {
      const p = generateGugudan(dan);
      p.b = i;
      p.answer = dan * i;
      p.question = `${dan} × ${i} = ?`;
      const choices = generateChoicesForGugudan(dan * i, dan);
      p.choices = choices;
      set.push(p);
    }
    setProblems(set);
  }, []);

  function generateChoicesForGugudan(answer, dan) {
    const s = new Set([answer]);
    while (s.size < 4) {
      const offset = Math.floor(Math.random() * 5) + 1;
      const wrong = Math.random() > 0.5 ? answer + offset : Math.max(0, answer - offset);
      if (wrong !== answer && wrong >= 0) s.add(wrong);
    }
    const arr = [...s];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  const problem = problems[current];

  const handleAnswer = (choice) => {
    if (selected !== null) return;
    setSelected(choice);
    const correct = choice === problem.answer;
    setIsCorrect(correct);

    if (correct) {
      setScore(s => s + 1);
      setStreak(s => s + 1);
      Animated.sequence([
        Animated.timing(scaleAnim, { toValue: 1.3, duration: 150, useNativeDriver: true }),
        Animated.timing(scaleAnim, { toValue: 1, duration: 150, useNativeDriver: true }),
      ]).start();
    } else {
      setStreak(0);
    }

    setTimeout(() => {
      if (current + 1 >= TOTAL) {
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
    const stars = finalScore;
    const coins = finalScore * 10;

    await addReward(stars, coins);
    const userData = await getUserData();
    await updateUserData({
      totalProblems: userData.totalProblems + TOTAL,
      totalCorrect: userData.totalCorrect + finalScore,
    });

    if (finalScore === TOTAL) {
      await addBadge(`gugudan_${dan}`);
      const updated = await getUserData();
      const allDans = [2,3,4,5,6,7,8,9].every(d => updated.badges.includes(`gugudan_${d}`));
      if (allDans) await addBadge('gugudan_all');
    }

    await saveLearningRecord({ category: 'gugudan', dan, score: finalScore, total: TOTAL });

    navigation.replace('Result', {
      score: finalScore,
      total: TOTAL,
      stars,
      coins,
      streak,
      category: 'gugudan',
      difficulty: `${dan}단`,
    });
  };

  if (!problem) return <View style={styles.container}><Text>로딩 중...</Text></View>;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backText}>✕</Text>
        </TouchableOpacity>
        <Text style={styles.title}>🎵 {dan}단</Text>
        <Text style={styles.progress}>{current + 1}/{TOTAL}</Text>
      </View>

      <View style={styles.progressBar}>
        <View style={[styles.progressFill, { width: `${((current + 1) / TOTAL) * 100}%` }]} />
      </View>

      <View style={styles.problemArea}>
        <Text style={styles.danDisplay}>{dan}단</Text>
        <Animated.Text style={[styles.questionText, { transform: [{ scale: scaleAnim }] }]}>
          {problem.question}
        </Animated.Text>
        <View style={styles.streakBox}>
          <Text style={styles.streakText}>🔥 연속 {streak}개</Text>
        </View>
      </View>

      <View style={styles.choicesGrid}>
        {problem.choices.map((choice, i) => {
          let btnStyle = [styles.choiceBtn];
          if (selected !== null) {
            if (choice === problem.answer) btnStyle.push(styles.correctBtn);
            else if (choice === selected) btnStyle.push(styles.wrongBtn);
          }
          return (
            <TouchableOpacity key={i} style={btnStyle} onPress={() => handleAnswer(choice)} disabled={selected !== null}>
              <Text style={[styles.choiceText, selected !== null && (choice === problem.answer || choice === selected) && { color: '#fff' }]}>
                {choice}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {isCorrect !== null && (
        <Text style={styles.feedback}>
          {isCorrect ? '🎉 맞았어요!' : `😢 정답: ${dan} × ${problem.b} = ${problem.answer}`}
        </Text>
      )}

      <Text style={styles.scoreLabel}>⭐ {score}점</Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background, paddingTop: 50 },
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: SIZES.padding, marginBottom: 8 },
  backBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: COLORS.white, justifyContent: 'center', alignItems: 'center', ...SHADOWS.small },
  backText: { fontSize: 20, color: COLORS.textLight },
  title: { fontSize: FONTS.subtitle, fontWeight: '800', color: COLORS.gugudan },
  progress: { fontSize: FONTS.body, fontWeight: '700', color: COLORS.text },
  progressBar: { height: 8, backgroundColor: '#E5E7EB', borderRadius: 4, marginHorizontal: SIZES.padding, marginBottom: 20 },
  progressFill: { height: 8, borderRadius: 4, backgroundColor: COLORS.gugudan },
  problemArea: { alignItems: 'center', marginBottom: 30 },
  danDisplay: { fontSize: 20, fontWeight: '700', color: COLORS.gugudan, marginBottom: 8, backgroundColor: '#F3E8FF', paddingHorizontal: 16, paddingVertical: 6, borderRadius: 12, overflow: 'hidden' },
  questionText: { fontSize: FONTS.problem, fontWeight: '800', color: COLORS.text, marginBottom: 12 },
  streakBox: { backgroundColor: '#FEF3C7', paddingHorizontal: 14, paddingVertical: 6, borderRadius: 12 },
  streakText: { fontSize: FONTS.caption, fontWeight: '600' },
  choicesGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 12, paddingHorizontal: SIZES.padding },
  choiceBtn: { width: (width - SIZES.padding * 2 - 12) / 2, paddingVertical: 22, backgroundColor: COLORS.white, borderRadius: SIZES.radius, alignItems: 'center', ...SHADOWS.small },
  correctBtn: { backgroundColor: COLORS.success },
  wrongBtn: { backgroundColor: COLORS.danger },
  choiceText: { fontSize: FONTS.subtitle, fontWeight: '800', color: COLORS.text },
  feedback: { textAlign: 'center', fontSize: FONTS.body, fontWeight: '700', color: COLORS.text, marginTop: 20 },
  scoreLabel: { position: 'absolute', bottom: 40, alignSelf: 'center', fontSize: FONTS.body, fontWeight: '700', color: COLORS.accent },
});
