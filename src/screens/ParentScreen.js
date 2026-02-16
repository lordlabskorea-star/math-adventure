import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, SafeAreaView, ScrollView, TextInput, Alert, Dimensions,
} from 'react-native';
import { COLORS, FONTS, SIZES, SHADOWS } from '../constants/theme';
import { getUserData, getLearningHistory, getSettings, saveSettings } from '../utils/storage';

const { width } = Dimensions.get('window');

export default function ParentScreen({ navigation }) {
  const [authenticated, setAuthenticated] = useState(false);
  const [pin, setPin] = useState('');
  const [settings, setSettingsState] = useState(null);
  const [userData, setUserData] = useState(null);
  const [history, setHistory] = useState([]);
  const [tab, setTab] = useState('report');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const s = await getSettings();
    const u = await getUserData();
    const h = await getLearningHistory();
    setSettingsState(s);
    setUserData(u);
    setHistory(h);
  };

  const checkPin = async () => {
    const s = await getSettings();
    if (pin === s.parentPin) {
      setAuthenticated(true);
    } else {
      Alert.alert('오류', '비밀번호가 틀렸어요!');
      setPin('');
    }
  };

  if (!authenticated) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Text style={styles.backText}>← 뒤로</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>🔒 학부모 인증</Text>
          <View style={{ width: 60 }} />
        </View>
        <View style={styles.pinArea}>
          <Text style={styles.pinEmoji}>👨‍👩‍👧</Text>
          <Text style={styles.pinTitle}>비밀번호를 입력하세요</Text>
          <Text style={styles.pinHint}>기본 비밀번호: 0000</Text>
          <TextInput
            style={styles.pinInput}
            value={pin}
            onChangeText={setPin}
            keyboardType="number-pad"
            maxLength={4}
            secureTextEntry
            placeholder="비밀번호 4자리"
            placeholderTextColor="#ccc"
          />
          <TouchableOpacity style={styles.pinBtn} onPress={checkPin}>
            <Text style={styles.pinBtnText}>확인</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const today = new Date().toISOString().split('T')[0];
  const todayHistory = history.filter(h => h.timestamp?.startsWith(today));
  const weekHistory = history.filter(h => {
    const d = new Date(h.timestamp);
    const now = new Date();
    return (now - d) < 7 * 24 * 60 * 60 * 1000;
  });

  const totalToday = todayHistory.reduce((s, h) => s + h.total, 0);
  const correctToday = todayHistory.reduce((s, h) => s + h.score, 0);
  const todayAccuracy = totalToday > 0 ? Math.round((correctToday / totalToday) * 100) : 0;

  const totalWeek = weekHistory.reduce((s, h) => s + h.total, 0);
  const correctWeek = weekHistory.reduce((s, h) => s + h.score, 0);
  const weekAccuracy = totalWeek > 0 ? Math.round((correctWeek / totalWeek) * 100) : 0;

  const categoryStats = {};
  history.forEach(h => {
    if (!categoryStats[h.category]) categoryStats[h.category] = { total: 0, correct: 0 };
    categoryStats[h.category].total += h.total;
    categoryStats[h.category].correct += h.score;
  });

  const catLabels = { addition: '덧셈', subtraction: '뺄셈', multiplication: '곱셈', gugudan: '구구단', timeattack: '타임어택' };

  const weakAreas = Object.entries(categoryStats)
    .map(([cat, stats]) => ({ cat, accuracy: stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) : 0, ...stats }))
    .sort((a, b) => a.accuracy - b.accuracy);

  const changePin = () => {
    Alert.prompt && Alert.prompt('새 비밀번호', '4자리 숫자를 입력하세요', async (newPin) => {
      if (newPin && newPin.length === 4) {
        await saveSettings({ ...settings, parentPin: newPin });
        setSettingsState({ ...settings, parentPin: newPin });
        Alert.alert('완료', '비밀번호가 변경되었어요!');
      }
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backText}>← 뒤로</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>👨‍👩‍👧 학부모</Text>
        <View style={{ width: 60 }} />
      </View>

      <View style={styles.tabRow}>
        {[{ id: 'report', label: '리포트' }, { id: 'settings', label: '설정' }].map(t => (
          <TouchableOpacity key={t.id} style={[styles.tab, tab === t.id && styles.tabActive]} onPress={() => setTab(t.id)}>
            <Text style={[styles.tabText, tab === t.id && styles.tabTextActive]}>{t.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        {tab === 'report' ? (
          <>
            <View style={styles.card}>
              <Text style={styles.cardTitle}>📊 오늘의 학습</Text>
              <View style={styles.statsRow}>
                <View style={styles.statItem}>
                  <Text style={styles.statValue}>{totalToday}</Text>
                  <Text style={styles.statLabel}>문제 수</Text>
                </View>
                <View style={styles.statItem}>
                  <Text style={styles.statValue}>{correctToday}</Text>
                  <Text style={styles.statLabel}>정답</Text>
                </View>
                <View style={styles.statItem}>
                  <Text style={styles.statValue}>{todayAccuracy}%</Text>
                  <Text style={styles.statLabel}>정답률</Text>
                </View>
              </View>
            </View>

            <View style={styles.card}>
              <Text style={styles.cardTitle}>📅 이번 주 학습</Text>
              <View style={styles.statsRow}>
                <View style={styles.statItem}>
                  <Text style={styles.statValue}>{totalWeek}</Text>
                  <Text style={styles.statLabel}>문제 수</Text>
                </View>
                <View style={styles.statItem}>
                  <Text style={styles.statValue}>{correctWeek}</Text>
                  <Text style={styles.statLabel}>정답</Text>
                </View>
                <View style={styles.statItem}>
                  <Text style={styles.statValue}>{weekAccuracy}%</Text>
                  <Text style={styles.statLabel}>정답률</Text>
                </View>
              </View>
            </View>

            <View style={styles.card}>
              <Text style={styles.cardTitle}>📈 영역별 분석</Text>
              {weakAreas.length === 0 ? (
                <Text style={styles.emptyText}>아직 학습 기록이 없어요</Text>
              ) : (
                weakAreas.map(area => (
                  <View key={area.cat} style={styles.areaRow}>
                    <Text style={styles.areaName}>{catLabels[area.cat] || area.cat}</Text>
                    <View style={styles.areaBar}>
                      <View style={[styles.areaFill, { width: `${area.accuracy}%`, backgroundColor: area.accuracy >= 70 ? COLORS.success : area.accuracy >= 40 ? COLORS.accent : COLORS.danger }]} />
                    </View>
                    <Text style={styles.areaPercent}>{area.accuracy}%</Text>
                  </View>
                ))
              )}
            </View>

            {weakAreas.length > 0 && weakAreas[0].accuracy < 70 && (
              <View style={[styles.card, { backgroundColor: '#FEF3C7' }]}>
                <Text style={styles.cardTitle}>💡 추천 학습</Text>
                <Text style={styles.recommend}>
                  {catLabels[weakAreas[0].cat]} 영역의 정답률이 {weakAreas[0].accuracy}%로 낮아요.{'\n'}
                  해당 영역을 더 연습해보세요!
                </Text>
              </View>
            )}

            <View style={styles.card}>
              <Text style={styles.cardTitle}>👤 전체 통계</Text>
              <View style={styles.infoRow}><Text style={styles.infoLabel}>총 문제 수</Text><Text style={styles.infoValue}>{userData?.totalProblems || 0}</Text></View>
              <View style={styles.infoRow}><Text style={styles.infoLabel}>총 정답</Text><Text style={styles.infoValue}>{userData?.totalCorrect || 0}</Text></View>
              <View style={styles.infoRow}><Text style={styles.infoLabel}>레벨</Text><Text style={styles.infoValue}>Lv.{userData?.level || 1}</Text></View>
              <View style={styles.infoRow}><Text style={styles.infoLabel}>최대 연속 정답</Text><Text style={styles.infoValue}>{userData?.maxStreak || 0}개</Text></View>
              <View style={styles.infoRow}><Text style={styles.infoLabel}>획득 배지</Text><Text style={styles.infoValue}>{userData?.badges?.length || 0}개</Text></View>
            </View>
          </>
        ) : (
          <>
            <View style={styles.card}>
              <Text style={styles.cardTitle}>🔐 비밀번호 변경</Text>
              <TouchableOpacity style={styles.settingBtn} onPress={changePin}>
                <Text style={styles.settingBtnText}>비밀번호 변경</Text>
              </TouchableOpacity>
            </View>
          </>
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
  pinArea: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: SIZES.padding },
  pinEmoji: { fontSize: 70, marginBottom: 16 },
  pinTitle: { fontSize: FONTS.subtitle, fontWeight: '700', color: COLORS.text, marginBottom: 8 },
  pinHint: { fontSize: FONTS.caption, color: COLORS.textLight, marginBottom: 20 },
  pinInput: { width: 200, fontSize: FONTS.title, fontWeight: '700', textAlign: 'center', borderWidth: 2, borderColor: '#E5E7EB', borderRadius: 16, padding: 14, letterSpacing: 10, marginBottom: 16 },
  pinBtn: { backgroundColor: COLORS.primary, paddingVertical: 14, paddingHorizontal: 40, borderRadius: 16 },
  pinBtnText: { fontSize: FONTS.body, fontWeight: '700', color: '#fff' },
  tabRow: { flexDirection: 'row', marginHorizontal: SIZES.padding, marginBottom: 16, backgroundColor: '#F3F4F6', borderRadius: 14, padding: 4 },
  tab: { flex: 1, paddingVertical: 10, borderRadius: 12, alignItems: 'center' },
  tabActive: { backgroundColor: COLORS.white, ...SHADOWS.small },
  tabText: { fontSize: FONTS.caption, fontWeight: '600', color: COLORS.textLight },
  tabTextActive: { color: COLORS.text },
  scroll: { paddingHorizontal: SIZES.padding, paddingBottom: 30 },
  card: { backgroundColor: COLORS.white, borderRadius: SIZES.radius, padding: 18, marginBottom: 14, ...SHADOWS.small },
  cardTitle: { fontSize: FONTS.body, fontWeight: '700', color: COLORS.text, marginBottom: 12 },
  statsRow: { flexDirection: 'row', justifyContent: 'space-around' },
  statItem: { alignItems: 'center' },
  statValue: { fontSize: FONTS.subtitle, fontWeight: '800', color: COLORS.primary },
  statLabel: { fontSize: 12, color: COLORS.textLight, marginTop: 4 },
  emptyText: { fontSize: FONTS.caption, color: COLORS.textLight, textAlign: 'center', paddingVertical: 10 },
  areaRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  areaName: { width: 70, fontSize: FONTS.caption, fontWeight: '600', color: COLORS.text },
  areaBar: { flex: 1, height: 12, backgroundColor: '#F3F4F6', borderRadius: 6, marginHorizontal: 8 },
  areaFill: { height: 12, borderRadius: 6 },
  areaPercent: { width: 40, fontSize: FONTS.caption, fontWeight: '700', color: COLORS.text, textAlign: 'right' },
  recommend: { fontSize: FONTS.caption, color: COLORS.text, lineHeight: 20 },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#F3F4F6' },
  infoLabel: { fontSize: FONTS.caption, color: COLORS.textLight },
  infoValue: { fontSize: FONTS.caption, fontWeight: '700', color: COLORS.text },
  settingBtn: { backgroundColor: COLORS.primary, paddingVertical: 12, borderRadius: 12, alignItems: 'center' },
  settingBtnText: { fontSize: FONTS.body, fontWeight: '700', color: '#fff' },
});
