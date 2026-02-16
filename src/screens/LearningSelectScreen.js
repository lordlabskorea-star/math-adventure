import React from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, SafeAreaView, ScrollView, Dimensions,
} from 'react-native';
import { COLORS, FONTS, SIZES, SHADOWS } from '../constants/theme';
import { CATEGORIES, DIFFICULTY_LABELS, GUGUDAN_STAGES } from '../constants/gameData';

const { width } = Dimensions.get('window');

export default function LearningSelectScreen({ navigation }) {
  const handleSelect = (category, difficulty) => {
    if (category === 'gugudan') {
      navigation.navigate('Gugudan');
      return;
    }
    navigation.navigate('Game', { category, difficulty });
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backText}>← 뒤로</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>📚 학습 모드</Text>
        <View style={{ width: 60 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        {CATEGORIES.map((cat) => (
          <View key={cat.id} style={styles.categoryCard}>
            <View style={styles.categoryHeader}>
              <Text style={styles.categoryEmoji}>{cat.emoji}</Text>
              <View>
                <Text style={styles.categoryName}>{cat.name}</Text>
                <Text style={styles.categoryDesc}>{cat.description}</Text>
              </View>
            </View>

            {cat.id === 'gugudan' ? (
              <View style={styles.gugudanGrid}>
                {GUGUDAN_STAGES.map((dan) => (
                  <TouchableOpacity
                    key={dan}
                    style={[styles.danBtn, { backgroundColor: COLORS.gradientPurple[1] }]}
                    onPress={() => navigation.navigate('Gugudan', { dan })}
                  >
                    <Text style={styles.danText}>{dan}단</Text>
                  </TouchableOpacity>
                ))}
              </View>
            ) : (
              <View style={styles.difficultyRow}>
                {Object.entries(DIFFICULTY_LABELS).map(([key, label]) => {
                  const bgColors = {
                    easy: '#E8FAF0',
                    medium: '#FEF3C7',
                    hard: '#FEE2E2',
                  };
                  return (
                    <TouchableOpacity
                      key={key}
                      style={[styles.diffBtn, { backgroundColor: bgColors[key] }]}
                      onPress={() => handleSelect(cat.id, key)}
                    >
                      <Text style={styles.diffText}>{label}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    paddingTop: 50,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SIZES.padding,
    marginBottom: 10,
  },
  backBtn: {
    padding: 8,
  },
  backText: {
    fontSize: FONTS.body,
    color: COLORS.primary,
    fontWeight: '600',
  },
  headerTitle: {
    fontSize: FONTS.subtitle,
    fontWeight: '800',
    color: COLORS.text,
  },
  scroll: {
    paddingHorizontal: SIZES.padding,
    paddingBottom: 30,
  },
  categoryCard: {
    backgroundColor: COLORS.white,
    borderRadius: SIZES.radius,
    padding: 18,
    marginBottom: 16,
    ...SHADOWS.small,
  },
  categoryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  categoryEmoji: {
    fontSize: 40,
    marginRight: 12,
  },
  categoryName: {
    fontSize: FONTS.button,
    fontWeight: '700',
    color: COLORS.text,
  },
  categoryDesc: {
    fontSize: FONTS.caption,
    color: COLORS.textLight,
    marginTop: 2,
  },
  difficultyRow: {
    flexDirection: 'row',
    gap: 10,
  },
  diffBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
  },
  diffText: {
    fontSize: FONTS.caption,
    fontWeight: '700',
    color: COLORS.text,
  },
  gugudanGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  danBtn: {
    width: (width - SIZES.padding * 2 - 36 - 8 * 3) / 4,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  danText: {
    fontSize: FONTS.caption,
    fontWeight: '700',
    color: COLORS.text,
  },
});
