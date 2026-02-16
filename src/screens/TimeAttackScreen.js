import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, SafeAreaView, Animated, Dimensions,
} from 'react-native';
import { COLORS, FONTS, SIZES, SHADOWS } from '../constants/theme';
import { generateProblem } from '../utils/problemGenerator';
import { addReward, getUserData, updateUserData, saveRanking, saveLearningRecord } from '../utils/storage';

const { width } = Dimensions.get('window');

export default function TimeAttackScreen({ navigation }) {
  const [phase, setPhase] = useState('select'); // select, playing, done
  const [timeLimit, setTimeLimit] = useState(60);
  const [timeLeft, setTimeLeft] = useState(60);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [maxStreak, setMaxStreak] = useState(0);
  const [problem, setProblem] = useState(null);
  const [selected, setSelected] = useState(null);
  const [isCorrect, setIsCorrect] = useState(null);
  const timerRef = useRef(null);
  const pulseAnim = useRef(new Animated.Value(1)).current;

  const categories = ['addition', 'subtraction', 'multiplication'];

  const nextProblem = () => {
    const cat = categories[Math.floor(Math.random() * categories.length)];
    const diffs = ['easy', 'medium', 'hard'];
    const diff = diffs[Math.floor(Math.random() * diffs.length)];
    setProblem(generateProblem(cat, diff));
    setSelected(null);
    setIsCorrect(null);
  };

  const startGame = (seconds) => {
    setTimeLimit(seconds);
    setTimeLeft(seconds);
    setScore(0);
    setStreak(0);
    setMaxStreak(0);
    setPhase('playing');
    nextProblem();
  };

  useEffect(() => {
    if (phase === 'playing' && timeLeft > 0) {
      timerRef.current = setTimeout(() => setTimeLeft(t => t - 1), 1000);
      if (timeLeft <= 10) {
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 1.2, duration: 200, useNativeDriver: true }),
          Animated.timing(pulseAnim, { toValue: 1, duration: 200, useNativeDriver: true }),
        ]).start();
      }
    }
    if (phase === 'playing' && timeLeft === 0) {
      finishGame();
    }
    return () => clearTimeout(timerRef.current);
  }, [timeLeft, phase]);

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
    } else {
      setStreak(0);
    }

    setTimeout(() => {
      nextProblem();
    }, 500);
  };

  const finishGame = async () => {
    clearTimeout(timerRef.current);
    setPhase('done');

    const stars = score;
    const coins = score * 5;
    await addReward(stars, coins);
    await saveRanking(score, `타임어택 ${timeLimit}초`);

    const userData = await getUserData();
    await updateUserData({
      totalProblems: userData.totalProblems + score,
      totalCorrect: userData.totalCorrect + score,
      maxStreak: Math.max(userData.maxStreak, maxStreak),
    });

    await saveLearningRecord({ category: 'timeattack', difficulty: `${timeLimit}s`, score, total: score });
  };

  if (phase === 'select') {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Text style={styles.backText}>← 뒤로</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>⏱️ 타임 어택</Text>
          <View style={{ width: 60 }} />
        </View>

        <View style={styles.centerArea}>
          <Text style={styles.selectEmoji}>⏱️</Text>
          <Text style={styles.selectTitle}>시간을 선택하세요!</Text>
          <Text style={styles.selectDesc}>제한 시간 안에 최대한 많이 풀어봐요</Text>

          <TouchableOpacity style={[styles.timeBtn, { backgroundColor: '#E8FAF0' }]} onPress={() => startGame(60)}>
            <Text style={styles.timeBtnText}>60초 도전!</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.timeBtn, { backgroundColor: '#FEF3C7' }]} onPress={() => startGame(120)}>
            <Text style={styles.timeBtnText}>120초 도전!</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  if (phase === 'done') {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.centerArea}>
          <Text style={styles.doneEmoji}>🎉</Text>
          <Text style={styles.doneTitle}>시간 종료!</Text>
          <Text style={styles.doneScore}>{score}문제 정답!</Text>
          <Text style={styles.doneStreak}>🔥 최대 연속 {maxStreak}개</Text>
          <Text style={styles.doneReward}>⭐ +{score}  🪙 +{score * 5}</Text>

          <View style={styles.doneButtons}>
            <TouchableOpacity style={[styles.btn, { backgroundColor: COLORS.primary }]} onPress={() => setPhase('select')}>
              <Text style={styles.btnText}>다시 하기</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.btn, { backgroundColor: COLORS.white, ...SHADOWS.small }]} onPress={() => navigation.goBack()}>
              <Text style={[styles.btnText, { color: COLORS.text }]}>홈으로</Text>
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  if (!problem) return null;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.playingTop}>
        <Animated.Text style={[styles.timer, timeLeft <= 10 && styles.timerDanger, { transform: [{ scale: pulseAnim }] }]}>
          ⏱️ {timeLeft}초
        </Animated.Text>
        <Text style={styles.playingScore}>✅ {score}문제</Text>
      </View>

      <View style={styles.timerBar}>
        <View style={[styles.timerFill, { width: `${(timeLeft / timeLimit) * 100}%`, backgroundColor: timeLeft <= 10 ? COLORS.danger : COLORS.success }]} />
      </View>

      <View style={styles.problemArea}>
        <Text style={styles.questionText}>{problem.question}</Text>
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

      <View style={styles.streakArea}>
        {streak > 0 && <Text style={styles.streakText}>🔥 {streak}연속 정답!</Text>}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background, paddingTop: 50 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: SIZES.padding, marginBottom: 10 },
  backBtn: { padding: 8 },
  backText: { fontSize: FONTS.body, color: COLORS.primary, fontWeight: '600' },
  headerTitle: { fontSize: FONTS.subtitle, fontWeight: '800', color: COLORS.text },
  centerArea: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: SIZES.padding },
  selectEmoji: { fontSize: 80, marginBottom: 16 },
  selectTitle: { fontSize: FONTS.subtitle, fontWeight: '800', color: COLORS.text, marginBottom: 8 },
  selectDesc: { fontSize: FONTS.body, color: COLORS.textLight, marginBottom: 30 },
  timeBtn: { width: width - SIZES.padding * 4, paddingVertical: 20, borderRadius: SIZES.radius, alignItems: 'center', marginBottom: 14, ...SHADOWS.small },
  timeBtnText: { fontSize: FONTS.button, fontWeight: '700', color: COLORS.text },
  playingTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: SIZES.padding, marginBottom: 8 },
  timer: { fontSize: FONTS.subtitle, fontWeight: '800', color: COLORS.text },
  timerDanger: { color: COLORS.danger },
  playingScore: { fontSize: FONTS.body, fontWeight: '700', color: COLORS.success },
  timerBar: { height: 8, backgroundColor: '#E5E7EB', borderRadius: 4, marginHorizontal: SIZES.padding, marginBottom: 30 },
  timerFill: { height: 8, borderRadius: 4 },
  problemArea: { alignItems: 'center', marginBottom: 30 },
  questionText: { fontSize: FONTS.problem, fontWeight: '800', color: COLORS.text },
  choicesGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 12, paddingHorizontal: SIZES.padding },
  choiceBtn: { width: (width - SIZES.padding * 2 - 12) / 2, paddingVertical: 22, backgroundColor: COLORS.white, borderRadius: SIZES.radius, alignItems: 'center', ...SHADOWS.small },
  correctBtn: { backgroundColor: COLORS.success },
  wrongBtn: { backgroundColor: COLORS.danger },
  choiceText: { fontSize: FONTS.subtitle, fontWeight: '800', color: COLORS.text },
  streakArea: { alignItems: 'center', marginTop: 20 },
  streakText: { fontSize: FONTS.body, fontWeight: '700', color: '#F59E0B' },
  doneEmoji: { fontSize: 80, marginBottom: 16 },
  doneTitle: { fontSize: FONTS.title, fontWeight: '800', color: COLORS.text, marginBottom: 8 },
  doneScore: { fontSize: FONTS.subtitle, fontWeight: '700', color: COLORS.primary, marginBottom: 8 },
  doneStreak: { fontSize: FONTS.body, color: COLORS.text, marginBottom: 8 },
  doneReward: { fontSize: FONTS.body, fontWeight: '600', color: COLORS.accent, marginBottom: 30 },
  doneButtons: { flexDirection: 'row', gap: 12 },
  btn: { paddingVertical: 16, paddingHorizontal: 28, borderRadius: SIZES.radius },
  btnText: { fontSize: FONTS.body, fontWeight: '700', color: '#fff' },
});
