import React, { useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, SafeAreaView, Animated, Dimensions,
} from 'react-native';
import { COLORS, FONTS, SIZES, SHADOWS } from '../constants/theme';

const { width } = Dimensions.get('window');

export default function ResultScreen({ navigation, route }) {
  const { score, total, stars, coins, streak, category, difficulty } = route.params;
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const starAnim = useRef(new Animated.Value(0)).current;
  const percentage = Math.round((score / total) * 100);

  useEffect(() => {
    Animated.sequence([
      Animated.spring(scaleAnim, { toValue: 1, friction: 4, useNativeDriver: true }),
      Animated.timing(starAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
    ]).start();
  }, []);

  const getMessage = () => {
    if (percentage === 100) return { emoji: '🏆', text: '완벽해요! 천재!' };
    if (percentage >= 80) return { emoji: '🎉', text: '대단해요! 잘했어요!' };
    if (percentage >= 60) return { emoji: '😊', text: '좋아요! 조금 더 연습해봐요!' };
    if (percentage >= 40) return { emoji: '💪', text: '괜찮아요! 다시 도전해봐요!' };
    return { emoji: '🤗', text: '힘내요! 연습하면 잘할 수 있어요!' };
  };

  const msg = getMessage();
  const categoryLabels = { addition: '덧셈', subtraction: '뺄셈', multiplication: '곱셈', gugudan: '구구단' };

  const getStarCount = () => {
    if (percentage === 100) return 3;
    if (percentage >= 70) return 2;
    if (percentage >= 40) return 1;
    return 0;
  };

  return (
    <SafeAreaView style={styles.container}>
      <Animated.View style={[styles.resultCard, { transform: [{ scale: scaleAnim }] }]}>
        <Text style={styles.emoji}>{msg.emoji}</Text>
        <Text style={styles.message}>{msg.text}</Text>

        <Animated.View style={[styles.starRow, { opacity: starAnim }]}>
          {[1, 2, 3].map(i => (
            <Text key={i} style={[styles.star, i <= getStarCount() ? styles.starActive : styles.starInactive]}>
              ⭐
            </Text>
          ))}
        </Animated.View>

        <View style={styles.scoreCircle}>
          <Text style={styles.scoreNum}>{score}</Text>
          <Text style={styles.scoreTotal}>/ {total}</Text>
        </View>
        <Text style={styles.percentage}>정답률 {percentage}%</Text>

        <View style={styles.rewardsRow}>
          <View style={styles.rewardItem}>
            <Text style={styles.rewardEmoji}>⭐</Text>
            <Text style={styles.rewardValue}>+{stars}</Text>
            <Text style={styles.rewardLabel}>별</Text>
          </View>
          <View style={styles.rewardItem}>
            <Text style={styles.rewardEmoji}>🪙</Text>
            <Text style={styles.rewardValue}>+{coins}</Text>
            <Text style={styles.rewardLabel}>코인</Text>
          </View>
          <View style={styles.rewardItem}>
            <Text style={styles.rewardEmoji}>🔥</Text>
            <Text style={styles.rewardValue}>{streak}</Text>
            <Text style={styles.rewardLabel}>최대 연속</Text>
          </View>
        </View>

        <Text style={styles.categoryInfo}>
          {categoryLabels[category]} - {difficulty}
        </Text>
      </Animated.View>

      <View style={styles.buttonRow}>
        <TouchableOpacity style={[styles.btn, styles.retryBtn]} onPress={() => {
          if (category === 'gugudan') {
            navigation.replace('Gugudan', { dan: parseInt(difficulty) || 2 });
          } else {
            navigation.replace('Game', { category, difficulty });
          }
        }}>
          <Text style={styles.btnText}>🔄 다시 하기</Text>
        </TouchableOpacity>

        <TouchableOpacity style={[styles.btn, styles.homeBtn]} onPress={() => navigation.popToTop()}>
          <Text style={[styles.btnText, { color: COLORS.text }]}>🏠 홈으로</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background, justifyContent: 'center', alignItems: 'center', paddingHorizontal: SIZES.padding },
  resultCard: { backgroundColor: COLORS.white, borderRadius: 28, padding: 30, alignItems: 'center', width: width - SIZES.padding * 2, ...SHADOWS.medium },
  emoji: { fontSize: 70, marginBottom: 8 },
  message: { fontSize: FONTS.subtitle, fontWeight: '800', color: COLORS.text, textAlign: 'center', marginBottom: 16 },
  starRow: { flexDirection: 'row', gap: 8, marginBottom: 20 },
  star: { fontSize: 36 },
  starActive: { opacity: 1 },
  starInactive: { opacity: 0.2 },
  scoreCircle: { flexDirection: 'row', alignItems: 'baseline', marginBottom: 4 },
  scoreNum: { fontSize: FONTS.huge, fontWeight: '900', color: COLORS.primary },
  scoreTotal: { fontSize: FONTS.subtitle, fontWeight: '600', color: COLORS.textLight, marginLeft: 4 },
  percentage: { fontSize: FONTS.body, color: COLORS.textLight, marginBottom: 20 },
  rewardsRow: { flexDirection: 'row', gap: 24, marginBottom: 16 },
  rewardItem: { alignItems: 'center' },
  rewardEmoji: { fontSize: 28 },
  rewardValue: { fontSize: FONTS.body, fontWeight: '800', color: COLORS.text, marginTop: 4 },
  rewardLabel: { fontSize: 12, color: COLORS.textLight },
  categoryInfo: { fontSize: FONTS.caption, color: COLORS.textLight },
  buttonRow: { flexDirection: 'row', gap: 12, marginTop: 24 },
  btn: { paddingVertical: 16, paddingHorizontal: 28, borderRadius: SIZES.radius },
  retryBtn: { backgroundColor: COLORS.primary },
  homeBtn: { backgroundColor: COLORS.white, ...SHADOWS.small },
  btnText: { fontSize: FONTS.body, fontWeight: '700', color: '#fff' },
});
