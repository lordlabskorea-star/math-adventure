import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, SafeAreaView, ScrollView, Dimensions,
} from 'react-native';
import { COLORS, FONTS, SIZES, SHADOWS } from '../constants/theme';
import { getRankings, getUserData } from '../utils/storage';

export default function RankingScreen({ navigation }) {
  const [tab, setTab] = useState('all');
  const [rankings, setRankings] = useState([]);
  const [userData, setUserData] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const r = await getRankings();
    const u = await getUserData();
    setRankings(r);
    setUserData(u);
  };

  const now = new Date();
  const today = now.toISOString().split('T')[0];
  const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString();

  const filtered = rankings.filter(r => {
    if (tab === 'daily') return r.date?.startsWith(today);
    if (tab === 'weekly') return r.date >= weekAgo;
    return true;
  });

  const getMedal = (i) => {
    if (i === 0) return '🥇';
    if (i === 1) return '🥈';
    if (i === 2) return '🥉';
    return `${i + 1}`;
  };

  const tabs = [
    { id: 'daily', label: '오늘' },
    { id: 'weekly', label: '이번 주' },
    { id: 'all', label: '전체' },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backText}>← 뒤로</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>🏆 랭킹</Text>
        <View style={{ width: 60 }} />
      </View>

      <View style={styles.tabRow}>
        {tabs.map(t => (
          <TouchableOpacity
            key={t.id}
            style={[styles.tab, tab === t.id && styles.tabActive]}
            onPress={() => setTab(t.id)}
          >
            <Text style={[styles.tabText, tab === t.id && styles.tabTextActive]}>{t.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {userData && (
        <View style={styles.myRank}>
          <Text style={styles.myRankLabel}>내 기록</Text>
          <View style={styles.myStats}>
            <Text style={styles.myStat}>⭐ {userData.stars}별</Text>
            <Text style={styles.myStat}>📝 {userData.totalProblems}문제</Text>
            <Text style={styles.myStat}>🔥 최대 {userData.maxStreak}연속</Text>
          </View>
        </View>
      )}

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        {filtered.length === 0 ? (
          <View style={styles.emptyBox}>
            <Text style={styles.emptyEmoji}>📊</Text>
            <Text style={styles.emptyText}>아직 기록이 없어요!</Text>
            <Text style={styles.emptySubtext}>게임을 플레이하면 여기에 기록돼요</Text>
          </View>
        ) : (
          filtered.slice(0, 20).map((r, i) => (
            <View key={i} style={[styles.rankItem, i < 3 && styles.topRankItem]}>
              <Text style={[styles.rankNum, i < 3 && styles.topRankNum]}>{getMedal(i)}</Text>
              <View style={styles.rankInfo}>
                <Text style={styles.rankMode}>{r.mode || '학습'}</Text>
                <Text style={styles.rankDate}>{r.date?.split('T')[0] || ''}</Text>
              </View>
              <Text style={styles.rankScore}>{r.score}점</Text>
            </View>
          ))
        )}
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
  tabRow: { flexDirection: 'row', marginHorizontal: SIZES.padding, marginBottom: 16, backgroundColor: '#F3F4F6', borderRadius: 14, padding: 4 },
  tab: { flex: 1, paddingVertical: 10, borderRadius: 12, alignItems: 'center' },
  tabActive: { backgroundColor: COLORS.white, ...SHADOWS.small },
  tabText: { fontSize: FONTS.caption, fontWeight: '600', color: COLORS.textLight },
  tabTextActive: { color: COLORS.text },
  myRank: { backgroundColor: COLORS.white, marginHorizontal: SIZES.padding, padding: 16, borderRadius: SIZES.radius, marginBottom: 16, ...SHADOWS.small },
  myRankLabel: { fontSize: FONTS.caption, fontWeight: '700', color: COLORS.primary, marginBottom: 8 },
  myStats: { flexDirection: 'row', gap: 16 },
  myStat: { fontSize: FONTS.caption, fontWeight: '600', color: COLORS.text },
  scroll: { paddingHorizontal: SIZES.padding, paddingBottom: 30 },
  emptyBox: { alignItems: 'center', paddingVertical: 60 },
  emptyEmoji: { fontSize: 60, marginBottom: 12 },
  emptyText: { fontSize: FONTS.body, fontWeight: '700', color: COLORS.text },
  emptySubtext: { fontSize: FONTS.caption, color: COLORS.textLight, marginTop: 4 },
  rankItem: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.white, padding: 14, borderRadius: 14, marginBottom: 8, ...SHADOWS.small },
  topRankItem: { backgroundColor: '#FFFBEB' },
  rankNum: { fontSize: FONTS.body, fontWeight: '800', width: 40, textAlign: 'center', color: COLORS.textLight },
  topRankNum: { fontSize: 24 },
  rankInfo: { flex: 1, marginLeft: 8 },
  rankMode: { fontSize: FONTS.caption, fontWeight: '600', color: COLORS.text },
  rankDate: { fontSize: 11, color: COLORS.textLight },
  rankScore: { fontSize: FONTS.body, fontWeight: '800', color: COLORS.primary },
});
