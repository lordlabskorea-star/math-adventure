import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, SafeAreaView, ScrollView, Dimensions,
} from 'react-native';
import { COLORS, FONTS, SIZES, SHADOWS } from '../constants/theme';
import { ADVENTURE_THEMES } from '../constants/gameData';

const { width } = Dimensions.get('window');

const STAGES = {
  forest: [
    { id: 1, name: '숲 입구', category: 'addition', difficulty: 'easy', emoji: '🌲' },
    { id: 2, name: '꽃밭 길', category: 'addition', difficulty: 'easy', emoji: '🌷' },
    { id: 3, name: '다람쥐 집', category: 'subtraction', difficulty: 'easy', emoji: '🐿️' },
    { id: 4, name: '버섯 마을', category: 'addition', difficulty: 'medium', emoji: '🍄' },
    { id: 5, name: '나무 위 집', category: 'subtraction', difficulty: 'medium', emoji: '🏡' },
    { id: 6, name: '숲의 호수', category: 'multiplication', difficulty: 'easy', emoji: '💧' },
    { id: 7, name: '마법의 나무', category: 'addition', difficulty: 'hard', emoji: '✨' },
    { id: 8, name: '숲의 왕', category: 'multiplication', difficulty: 'medium', emoji: '🦁' },
  ],
  ocean: [
    { id: 1, name: '해변', category: 'addition', difficulty: 'medium', emoji: '🏖️' },
    { id: 2, name: '산호초', category: 'subtraction', difficulty: 'medium', emoji: '🪸' },
    { id: 3, name: '해파리 동굴', category: 'multiplication', difficulty: 'easy', emoji: '🪼' },
    { id: 4, name: '보물선', category: 'addition', difficulty: 'hard', emoji: '🚢' },
    { id: 5, name: '심해 왕국', category: 'subtraction', difficulty: 'hard', emoji: '🏰' },
    { id: 6, name: '용궁', category: 'multiplication', difficulty: 'medium', emoji: '🐉' },
  ],
  space: [
    { id: 1, name: '발사대', category: 'multiplication', difficulty: 'easy', emoji: '🚀' },
    { id: 2, name: '달 기지', category: 'addition', difficulty: 'hard', emoji: '🌙' },
    { id: 3, name: '화성 탐사', category: 'subtraction', difficulty: 'hard', emoji: '🔴' },
    { id: 4, name: '소행성 벨트', category: 'multiplication', difficulty: 'medium', emoji: '☄️' },
    { id: 5, name: '은하수', category: 'multiplication', difficulty: 'hard', emoji: '🌌' },
  ],
};

export default function AdventureScreen({ navigation }) {
  const [selectedTheme, setSelectedTheme] = useState(null);

  if (!selectedTheme) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Text style={styles.backText}>← 뒤로</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>🗺️ 모험 모드</Text>
          <View style={{ width: 60 }} />
        </View>

        <Text style={styles.selectText}>어디로 모험을 떠날까요?</Text>

        {ADVENTURE_THEMES.map(theme => (
          <TouchableOpacity
            key={theme.id}
            style={[styles.themeCard, { borderLeftColor: theme.color, borderLeftWidth: 5 }]}
            onPress={() => setSelectedTheme(theme.id)}
          >
            <Text style={styles.themeEmoji}>{theme.emoji}</Text>
            <View>
              <Text style={styles.themeName}>{theme.name}</Text>
              <Text style={styles.themeStages}>{STAGES[theme.id].length}개 스테이지</Text>
            </View>
          </TouchableOpacity>
        ))}
      </SafeAreaView>
    );
  }

  const stages = STAGES[selectedTheme];
  const theme = ADVENTURE_THEMES.find(t => t.id === selectedTheme);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => setSelectedTheme(null)} style={styles.backBtn}>
          <Text style={styles.backText}>← 뒤로</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{theme.emoji} {theme.name}</Text>
        <View style={{ width: 60 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        {stages.map((stage, i) => (
          <TouchableOpacity
            key={stage.id}
            style={styles.stageCard}
            onPress={() => navigation.navigate('Game', { category: stage.category, difficulty: stage.difficulty })}
          >
            <View style={[styles.stageNum, { backgroundColor: theme.color }]}>
              <Text style={styles.stageNumText}>{stage.id}</Text>
            </View>
            <View style={styles.stageInfo}>
              <Text style={styles.stageName}>{stage.emoji} {stage.name}</Text>
              <Text style={styles.stageDesc}>
                {stage.category === 'addition' ? '덧셈' : stage.category === 'subtraction' ? '뺄셈' : '곱셈'} |{' '}
                {stage.difficulty === 'easy' ? '초급' : stage.difficulty === 'medium' ? '중급' : '고급'}
              </Text>
            </View>
            <Text style={styles.stageArrow}>▶</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background, paddingTop: 50 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: SIZES.padding, marginBottom: 10 },
  backBtn: { padding: 8 },
  backText: { fontSize: FONTS.body, color: COLORS.primary, fontWeight: '600' },
  headerTitle: { fontSize: FONTS.subtitle, fontWeight: '800', color: COLORS.text },
  selectText: { fontSize: FONTS.body, color: COLORS.textLight, textAlign: 'center', marginVertical: 20 },
  themeCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.white, marginHorizontal: SIZES.padding, marginBottom: 14, padding: 20, borderRadius: SIZES.radius, ...SHADOWS.small },
  themeEmoji: { fontSize: 50, marginRight: 16 },
  themeName: { fontSize: FONTS.button, fontWeight: '700', color: COLORS.text },
  themeStages: { fontSize: FONTS.caption, color: COLORS.textLight, marginTop: 4 },
  scroll: { paddingHorizontal: SIZES.padding, paddingBottom: 30 },
  stageCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.white, padding: 16, borderRadius: 16, marginBottom: 10, ...SHADOWS.small },
  stageNum: { width: 36, height: 36, borderRadius: 18, justifyContent: 'center', alignItems: 'center', marginRight: 14 },
  stageNumText: { color: '#fff', fontWeight: '800', fontSize: 16 },
  stageInfo: { flex: 1 },
  stageName: { fontSize: FONTS.body, fontWeight: '700', color: COLORS.text },
  stageDesc: { fontSize: 12, color: COLORS.textLight, marginTop: 2 },
  stageArrow: { fontSize: 16, color: COLORS.textLight },
});
