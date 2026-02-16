import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, SafeAreaView, Animated, Dimensions,
} from 'react-native';
import { COLORS, FONTS, SIZES, SHADOWS } from '../constants/theme';
import { getUserData } from '../utils/storage';
import { CHARACTERS } from '../constants/gameData';

const { width } = Dimensions.get('window');

export default function HomeScreen({ navigation }) {
  const [userData, setUserData] = useState(null);
  const bounceAnim = new Animated.Value(0);

  useEffect(() => {
    loadData();
    startBounce();
  }, []);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', loadData);
    return unsubscribe;
  }, [navigation]);

  const loadData = async () => {
    const data = await getUserData();
    setUserData(data);
  };

  const startBounce = () => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(bounceAnim, { toValue: -15, duration: 800, useNativeDriver: true }),
        Animated.timing(bounceAnim, { toValue: 0, duration: 800, useNativeDriver: true }),
      ])
    ).start();
  };

  const character = userData
    ? CHARACTERS.find(c => c.id === userData.character) || CHARACTERS[0]
    : CHARACTERS[0];

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.profileBtn} onPress={() => navigation.navigate('Profile')}>
          <Text style={styles.profileEmoji}>{character.emoji}</Text>
          <View>
            <Text style={styles.nickname}>{userData?.nickname || '수학 탐험가'}</Text>
            <Text style={styles.level}>Lv.{userData?.level || 1}</Text>
          </View>
        </TouchableOpacity>
        <View style={styles.statsRow}>
          <Text style={styles.statText}>⭐ {userData?.stars || 0}</Text>
          <Text style={styles.statText}>🪙 {userData?.coins || 0}</Text>
        </View>
      </View>

      <View style={styles.titleArea}>
        <Animated.Text style={[styles.titleEmoji, { transform: [{ translateY: bounceAnim }] }]}>
          🏰
        </Animated.Text>
        <Text style={styles.title}>수학 나라 모험</Text>
        <Text style={styles.subtitle}>재미있는 수학 세계로 떠나볼까요?</Text>
      </View>

      <View style={styles.menuGrid}>
        <TouchableOpacity
          style={[styles.menuCard, { backgroundColor: '#FFF0F3' }]}
          onPress={() => navigation.navigate('LearningSelect')}
        >
          <Text style={styles.menuEmoji}>📚</Text>
          <Text style={styles.menuText}>학습 모드</Text>
          <Text style={styles.menuDesc}>덧셈, 뺄셈, 곱셈, 구구단</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.menuCard, { backgroundColor: '#F0F9FF' }]}
          onPress={() => navigation.navigate('Adventure')}
        >
          <Text style={styles.menuEmoji}>🗺️</Text>
          <Text style={styles.menuText}>모험 모드</Text>
          <Text style={styles.menuDesc}>스토리를 따라 모험해요</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.menuCard, { backgroundColor: '#F0FFF4' }]}
          onPress={() => navigation.navigate('TimeAttack')}
        >
          <Text style={styles.menuEmoji}>⏱️</Text>
          <Text style={styles.menuText}>타임 어택</Text>
          <Text style={styles.menuDesc}>시간 안에 많이 풀어봐요</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.menuCard, { backgroundColor: '#FFF7ED' }]}
          onPress={() => navigation.navigate('Ranking')}
        >
          <Text style={styles.menuEmoji}>🏆</Text>
          <Text style={styles.menuText}>랭킹</Text>
          <Text style={styles.menuDesc}>나는 몇 등일까?</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity
        style={styles.parentBtn}
        onPress={() => navigation.navigate('Parent')}
      >
        <Text style={styles.parentText}>👨‍👩‍👧 학부모 페이지</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    paddingHorizontal: SIZES.padding,
    paddingTop: 50,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  profileBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: SIZES.radius,
    ...SHADOWS.small,
  },
  profileEmoji: {
    fontSize: 30,
    marginRight: 8,
  },
  nickname: {
    fontSize: FONTS.caption,
    fontWeight: '700',
    color: COLORS.text,
  },
  level: {
    fontSize: 12,
    color: COLORS.textLight,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  statText: {
    fontSize: FONTS.caption,
    fontWeight: '600',
    backgroundColor: COLORS.white,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    overflow: 'hidden',
    ...SHADOWS.small,
  },
  titleArea: {
    alignItems: 'center',
    marginVertical: 20,
  },
  titleEmoji: {
    fontSize: 70,
  },
  title: {
    fontSize: FONTS.title,
    fontWeight: '800',
    color: COLORS.text,
    marginTop: 8,
  },
  subtitle: {
    fontSize: FONTS.body,
    color: COLORS.textLight,
    marginTop: 4,
  },
  menuGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 12,
  },
  menuCard: {
    width: (width - SIZES.padding * 2 - 12) / 2,
    paddingVertical: 22,
    paddingHorizontal: 16,
    borderRadius: SIZES.radius,
    alignItems: 'center',
    ...SHADOWS.small,
  },
  menuEmoji: {
    fontSize: 40,
    marginBottom: 8,
  },
  menuText: {
    fontSize: FONTS.button,
    fontWeight: '700',
    color: COLORS.text,
  },
  menuDesc: {
    fontSize: 12,
    color: COLORS.textLight,
    marginTop: 4,
    textAlign: 'center',
  },
  parentBtn: {
    marginTop: 20,
    alignSelf: 'center',
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: COLORS.white,
    borderRadius: SIZES.radius,
    ...SHADOWS.small,
  },
  parentText: {
    fontSize: FONTS.caption,
    color: COLORS.textLight,
  },
});
