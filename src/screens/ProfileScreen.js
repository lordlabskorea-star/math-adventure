import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, SafeAreaView, ScrollView, TextInput, Modal, Dimensions,
} from 'react-native';
import { COLORS, FONTS, SIZES, SHADOWS } from '../constants/theme';
import { getUserData, updateUserData } from '../utils/storage';
import { CHARACTERS, BADGES } from '../constants/gameData';

const { width } = Dimensions.get('window');

export default function ProfileScreen({ navigation }) {
  const [userData, setUserData] = useState(null);
  const [showCharModal, setShowCharModal] = useState(false);
  const [editName, setEditName] = useState(false);
  const [nameInput, setNameInput] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const data = await getUserData();
    setUserData(data);
    setNameInput(data.nickname);
  };

  const selectCharacter = async (char) => {
    if (!userData.ownedCharacters.includes(char.id)) {
      if (userData.coins >= char.cost) {
        const updated = await updateUserData({
          coins: userData.coins - char.cost,
          character: char.id,
          ownedCharacters: [...userData.ownedCharacters, char.id],
        });
        setUserData(updated);
      }
      return;
    }
    const updated = await updateUserData({ character: char.id });
    setUserData(updated);
    setShowCharModal(false);
  };

  const saveName = async () => {
    if (nameInput.trim()) {
      const updated = await updateUserData({ nickname: nameInput.trim() });
      setUserData(updated);
    }
    setEditName(false);
  };

  if (!userData) return <View style={styles.container}><Text>로딩 중...</Text></View>;

  const currentChar = CHARACTERS.find(c => c.id === userData.character) || CHARACTERS[0];
  const accuracy = userData.totalProblems > 0 ? Math.round((userData.totalCorrect / userData.totalProblems) * 100) : 0;
  const earnedBadges = BADGES.filter(b => userData.badges.includes(b.id));

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backText}>← 뒤로</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>내 프로필</Text>
        <View style={{ width: 60 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <View style={styles.profileCard}>
          <TouchableOpacity onPress={() => setShowCharModal(true)}>
            <Text style={styles.charEmoji}>{currentChar.emoji}</Text>
            <Text style={styles.changeText}>변경</Text>
          </TouchableOpacity>
          {editName ? (
            <View style={styles.nameEditRow}>
              <TextInput style={styles.nameInput} value={nameInput} onChangeText={setNameInput} maxLength={10} autoFocus />
              <TouchableOpacity onPress={saveName}><Text style={styles.saveBtn}>저장</Text></TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity onPress={() => setEditName(true)}>
              <Text style={styles.nickname}>{userData.nickname} ✏️</Text>
            </TouchableOpacity>
          )}
          <Text style={styles.level}>Lv.{userData.level} (EXP: {userData.exp}/{userData.level * 100})</Text>
        </View>

        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <Text style={styles.statEmoji}>⭐</Text>
            <Text style={styles.statValue}>{userData.stars}</Text>
            <Text style={styles.statLabel}>별</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statEmoji}>🪙</Text>
            <Text style={styles.statValue}>{userData.coins}</Text>
            <Text style={styles.statLabel}>코인</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statEmoji}>📝</Text>
            <Text style={styles.statValue}>{userData.totalProblems}</Text>
            <Text style={styles.statLabel}>총 문제</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statEmoji}>🎯</Text>
            <Text style={styles.statValue}>{accuracy}%</Text>
            <Text style={styles.statLabel}>정답률</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🏅 획득 배지 ({earnedBadges.length}/{BADGES.length})</Text>
          {earnedBadges.length === 0 ? (
            <Text style={styles.emptyText}>아직 배지가 없어요. 도전해보세요!</Text>
          ) : (
            <View style={styles.badgeGrid}>
              {earnedBadges.map(b => (
                <View key={b.id} style={styles.badgeItem}>
                  <Text style={styles.badgeEmoji}>{b.emoji}</Text>
                  <Text style={styles.badgeName}>{b.name}</Text>
                </View>
              ))}
            </View>
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📊 학습 통계</Text>
          <View style={styles.statRow}>
            <Text style={styles.statRowLabel}>최대 연속 정답</Text>
            <Text style={styles.statRowValue}>🔥 {userData.maxStreak}개</Text>
          </View>
          <View style={styles.statRow}>
            <Text style={styles.statRowLabel}>총 정답 수</Text>
            <Text style={styles.statRowValue}>✅ {userData.totalCorrect}개</Text>
          </View>
        </View>
      </ScrollView>

      <Modal visible={showCharModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>캐릭터 선택</Text>
            <View style={styles.charGrid}>
              {CHARACTERS.map(c => {
                const owned = userData.ownedCharacters.includes(c.id);
                const selected = userData.character === c.id;
                return (
                  <TouchableOpacity key={c.id} style={[styles.charItem, selected && styles.charSelected]} onPress={() => selectCharacter(c)}>
                    <Text style={styles.charItemEmoji}>{c.emoji}</Text>
                    <Text style={styles.charName}>{c.name}</Text>
                    {!owned && <Text style={styles.charCost}>🪙 {c.cost}</Text>}
                    {selected && <Text style={styles.charUsing}>사용 중</Text>}
                  </TouchableOpacity>
                );
              })}
            </View>
            <TouchableOpacity style={styles.closeBtn} onPress={() => setShowCharModal(false)}>
              <Text style={styles.closeBtnText}>닫기</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background, paddingTop: 50 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: SIZES.padding, marginBottom: 10 },
  backBtn: { padding: 8 },
  backText: { fontSize: FONTS.body, color: COLORS.primary, fontWeight: '600' },
  headerTitle: { fontSize: FONTS.subtitle, fontWeight: '800', color: COLORS.text },
  scroll: { paddingHorizontal: SIZES.padding, paddingBottom: 30 },
  profileCard: { backgroundColor: COLORS.white, borderRadius: SIZES.radius, padding: 24, alignItems: 'center', marginBottom: 16, ...SHADOWS.small },
  charEmoji: { fontSize: 70, textAlign: 'center' },
  changeText: { textAlign: 'center', fontSize: 12, color: COLORS.primary, marginTop: 4 },
  nickname: { fontSize: FONTS.subtitle, fontWeight: '800', color: COLORS.text, marginTop: 10 },
  nameEditRow: { flexDirection: 'row', alignItems: 'center', marginTop: 10, gap: 8 },
  nameInput: { borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 12, paddingHorizontal: 14, paddingVertical: 8, fontSize: FONTS.body, width: 150 },
  saveBtn: { fontSize: FONTS.body, color: COLORS.primary, fontWeight: '700' },
  level: { fontSize: FONTS.caption, color: COLORS.textLight, marginTop: 4 },
  statsGrid: { flexDirection: 'row', gap: 10, marginBottom: 16 },
  statCard: { flex: 1, backgroundColor: COLORS.white, borderRadius: 16, padding: 14, alignItems: 'center', ...SHADOWS.small },
  statEmoji: { fontSize: 24 },
  statValue: { fontSize: FONTS.body, fontWeight: '800', color: COLORS.text, marginTop: 4 },
  statLabel: { fontSize: 11, color: COLORS.textLight },
  section: { backgroundColor: COLORS.white, borderRadius: SIZES.radius, padding: 18, marginBottom: 16, ...SHADOWS.small },
  sectionTitle: { fontSize: FONTS.body, fontWeight: '700', color: COLORS.text, marginBottom: 12 },
  emptyText: { fontSize: FONTS.caption, color: COLORS.textLight, textAlign: 'center', paddingVertical: 10 },
  badgeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  badgeItem: { alignItems: 'center', width: 70 },
  badgeEmoji: { fontSize: 30 },
  badgeName: { fontSize: 11, color: COLORS.text, textAlign: 'center', marginTop: 4 },
  statRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#F3F4F6' },
  statRowLabel: { fontSize: FONTS.caption, color: COLORS.textLight },
  statRowValue: { fontSize: FONTS.caption, fontWeight: '700', color: COLORS.text },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: COLORS.white, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, maxHeight: '70%' },
  modalTitle: { fontSize: FONTS.subtitle, fontWeight: '800', color: COLORS.text, textAlign: 'center', marginBottom: 16 },
  charGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, justifyContent: 'center' },
  charItem: { width: (width - 48 - 36) / 4, alignItems: 'center', padding: 10, borderRadius: 16, backgroundColor: '#F9FAFB' },
  charSelected: { backgroundColor: '#FEF3C7', borderWidth: 2, borderColor: COLORS.accent },
  charItemEmoji: { fontSize: 36 },
  charName: { fontSize: 12, fontWeight: '600', color: COLORS.text, marginTop: 4 },
  charCost: { fontSize: 10, color: COLORS.coin, marginTop: 2 },
  charUsing: { fontSize: 10, color: COLORS.primary, fontWeight: '700', marginTop: 2 },
  closeBtn: { marginTop: 16, backgroundColor: COLORS.primary, paddingVertical: 14, borderRadius: 16, alignItems: 'center' },
  closeBtnText: { fontSize: FONTS.body, fontWeight: '700', color: '#fff' },
});
