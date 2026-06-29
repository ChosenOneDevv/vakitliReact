import React, { useState, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  Modal,
  ScrollView,
  Share,
  StyleSheet,
} from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { useFocusEffect } from '@react-navigation/native';
import { useTheme } from '@/theme/ThemeContext';
import {
  getLessons,
  getCategories,
  isRead,
  toggleRead,
  isFavorite,
  toggleFavorite,
  getReadIds,
  getFavoriteIds,
  type SunnahLesson,
} from '@/services/sunnah/sunnahService';

function LessonDetailModal({
  lesson,
  onClose,
}: {
  lesson: SunnahLesson | null;
  onClose: () => void;
}) {
  const { colors } = useTheme();
  const [read, setRead] = useState(lesson ? isRead(lesson.id) : false);
  const [fav, setFav] = useState(lesson ? isFavorite(lesson.id) : false);

  if (!lesson) return null;

  const handleRead = () => setRead(toggleRead(lesson.id));
  const handleFav = () => setFav(toggleFavorite(lesson.id));
  const handleShare = () => {
    Share.share({ message: `${lesson.titleTr}\n\n${lesson.contentTr}\n\nKaynak: ${lesson.source}\n\nVakitli uygulamasından` });
  };

  return (
    <Modal visible animationType="slide" onRequestClose={onClose}>
      <View style={[styles.detailRoot, { backgroundColor: colors.background }]}>
        {/* Header */}
        <View style={[styles.detailHeader, { borderBottomColor: colors.border, backgroundColor: colors.surface }]}>
          <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
            <Text style={[styles.closeBtnText, { color: colors.primary }]}>‹ Geri</Text>
          </TouchableOpacity>
          <View style={styles.detailActions}>
            <TouchableOpacity onPress={handleFav} style={styles.actionBtn}>
              <Text style={styles.actionIcon}>{fav ? '❤️' : '🤍'}</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={handleRead} style={styles.actionBtn}>
              <Text style={[styles.readBadge, { backgroundColor: read ? colors.primary : colors.border, color: read ? '#fff' : colors.textSecondary }]}>
                {read ? '✓ Okundu' : 'Okundu İşaretle'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={handleShare} style={styles.actionBtn}>
              <Text style={styles.actionIcon}>📤</Text>
            </TouchableOpacity>
          </View>
        </View>

        <ScrollView contentContainerStyle={styles.detailContent} showsVerticalScrollIndicator={false}>
          <View style={[styles.categoryChip, { backgroundColor: colors.primary + '22' }]}>
            <Text style={[styles.categoryChipText, { color: colors.primary }]}>{lesson.categoryTr}</Text>
          </View>
          <Text style={[styles.detailTitle, { color: colors.text }]}>{lesson.titleTr}</Text>
          <Text style={[styles.detailSummary, { color: colors.textSecondary }]}>{lesson.summaryTr}</Text>
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <Text style={[styles.detailBody, { color: colors.text }]}>{lesson.contentTr}</Text>
          <View style={[styles.sourceBox, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Text style={[styles.sourceText, { color: colors.textSecondary }]}>Kaynak: {lesson.source}</Text>
          </View>
        </ScrollView>
      </View>
    </Modal>
  );
}

export default function SunnahLessonsScreen() {
  const { colors } = useTheme();
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [showFavsOnly, setShowFavsOnly] = useState(false);
  const [selected, setSelected] = useState<SunnahLesson | null>(null);
  const [readIds, setReadIds] = useState<Set<string>>(new Set());
  const [favIds, setFavIds] = useState<Set<string>>(new Set());

  const reload = useCallback(() => {
    setReadIds(new Set(getReadIds()));
    setFavIds(new Set(getFavoriteIds()));
  }, []);

  useFocusEffect(useCallback(() => { reload(); }, [reload]));

  const categories = useMemo(() => getCategories(), []);
  const allLessons = useMemo(() => getLessons(), []);

  const filtered = useMemo(() => {
    let list = allLessons;
    if (activeCategory) list = list.filter(l => l.categoryTr === activeCategory);
    if (showFavsOnly) list = list.filter(l => favIds.has(l.id));
    if (query.trim()) {
      const q = query.toLowerCase();
      list = list.filter(l =>
        l.titleTr.toLowerCase().includes(q) ||
        l.summaryTr.toLowerCase().includes(q) ||
        l.contentTr.toLowerCase().includes(q)
      );
    }
    return list;
  }, [allLessons, activeCategory, showFavsOnly, query, favIds]);

  const readCount = readIds.size;
  const total = allLessons.length;

  const handleClose = () => { setSelected(null); reload(); };

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      {/* Progress bar */}
      <View style={[styles.progressRow, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
        <Text style={[styles.progressText, { color: colors.textSecondary }]}>
          {readCount}/{total} ders tamamlandı
        </Text>
        <View style={[styles.progressTrack, { backgroundColor: colors.border }]}>
          <View style={[styles.progressFill, { width: `${(readCount / total) * 100}%` as any, backgroundColor: colors.primary }]} />
        </View>
      </View>

      {/* Search */}
      <View style={[styles.searchWrap, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Text style={{ color: colors.textSecondary, marginRight: 8 }}>🔍</Text>
        <TextInput
          style={[styles.searchInput, { color: colors.text }]}
          placeholder="Ders ara..."
          placeholderTextColor={colors.textSecondary}
          value={query}
          onChangeText={setQuery}
        />
        {query.length > 0 && (
          <TouchableOpacity onPress={() => setQuery('')}>
            <Text style={{ color: colors.textSecondary }}>✕</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Category chips */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipsWrap} contentContainerStyle={{ paddingHorizontal: 16, gap: 8 }}>
        <TouchableOpacity
          style={[styles.chip, { backgroundColor: !activeCategory && !showFavsOnly ? colors.primary : colors.surface, borderColor: colors.border }]}
          onPress={() => { setActiveCategory(null); setShowFavsOnly(false); }}
        >
          <Text style={[styles.chipText, { color: !activeCategory && !showFavsOnly ? '#fff' : colors.textSecondary }]}>Tümü</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.chip, { backgroundColor: showFavsOnly ? colors.primary : colors.surface, borderColor: colors.border }]}
          onPress={() => { setShowFavsOnly(v => !v); setActiveCategory(null); }}
        >
          <Text style={[styles.chipText, { color: showFavsOnly ? '#fff' : colors.textSecondary }]}>❤️ Favoriler</Text>
        </TouchableOpacity>
        {categories.map(cat => (
          <TouchableOpacity
            key={cat}
            style={[styles.chip, { backgroundColor: activeCategory === cat ? colors.primary : colors.surface, borderColor: colors.border }]}
            onPress={() => { setActiveCategory(activeCategory === cat ? null : cat); setShowFavsOnly(false); }}
          >
            <Text style={[styles.chipText, { color: activeCategory === cat ? '#fff' : colors.textSecondary }]}>{cat}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Lesson list */}
      <FlashList
        data={filtered}
        estimatedItemSize={100}
        keyExtractor={item => item.id}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 32, paddingTop: 8 }}
        ListEmptyComponent={
          <Text style={[styles.emptyText, { color: colors.textSecondary }]}>Sonuç bulunamadı.</Text>
        }
        renderItem={({ item }) => {
          const read = readIds.has(item.id);
          const fav = favIds.has(item.id);
          return (
            <TouchableOpacity
              style={[styles.card, { backgroundColor: colors.surface, borderColor: read ? colors.primary + '55' : colors.border }]}
              onPress={() => setSelected(item)}
              activeOpacity={0.8}
            >
              <View style={styles.cardTop}>
                <View style={[styles.categoryChipSmall, { backgroundColor: colors.primary + '22' }]}>
                  <Text style={[styles.categoryChipSmallText, { color: colors.primary }]}>{item.categoryTr}</Text>
                </View>
                <View style={styles.cardBadges}>
                  {fav && <Text style={styles.favIcon}>❤️</Text>}
                  {read && (
                    <View style={[styles.readPill, { backgroundColor: colors.primary }]}>
                      <Text style={styles.readPillText}>✓</Text>
                    </View>
                  )}
                </View>
              </View>
              <Text style={[styles.cardTitle, { color: colors.text }]}>{item.titleTr}</Text>
              <Text style={[styles.cardSummary, { color: colors.textSecondary }]} numberOfLines={2}>{item.summaryTr}</Text>
              <Text style={[styles.cardSource, { color: colors.textSecondary }]}>{item.source}</Text>
            </TouchableOpacity>
          );
        }}
      />

      {selected && <LessonDetailModal lesson={selected} onClose={handleClose} />}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  progressRow: { paddingHorizontal: 16, paddingVertical: 10, borderBottomWidth: 1, gap: 6 },
  progressText: { fontSize: 12 },
  progressTrack: { height: 4, borderRadius: 2, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 2 },
  searchWrap: {
    flexDirection: 'row', alignItems: 'center',
    margin: 12, borderRadius: 12, borderWidth: 1,
    paddingHorizontal: 12, paddingVertical: 8,
  },
  searchInput: { flex: 1, fontSize: 14 },
  chipsWrap: { maxHeight: 44, marginBottom: 4 },
  chip: { borderRadius: 20, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 6, height: 34, justifyContent: 'center' },
  chipText: { fontSize: 13, fontWeight: '600' },
  card: {
    borderRadius: 14, borderWidth: 1, padding: 14, marginBottom: 10,
  },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  categoryChipSmall: { borderRadius: 8, paddingHorizontal: 8, paddingVertical: 2 },
  categoryChipSmallText: { fontSize: 11, fontWeight: '700' },
  cardBadges: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  favIcon: { fontSize: 14 },
  readPill: { borderRadius: 10, width: 20, height: 20, alignItems: 'center', justifyContent: 'center' },
  readPillText: { color: '#fff', fontSize: 11, fontWeight: '700' },
  cardTitle: { fontSize: 16, fontWeight: '700', marginBottom: 4 },
  cardSummary: { fontSize: 13, lineHeight: 18, marginBottom: 6 },
  cardSource: { fontSize: 11 },
  emptyText: { textAlign: 'center', marginTop: 40 },
  // Detail modal styles
  detailRoot: { flex: 1 },
  detailHeader: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingTop: 52, paddingBottom: 12, paddingHorizontal: 16, borderBottomWidth: 1,
  },
  closeBtn: { paddingVertical: 4 },
  closeBtnText: { fontSize: 18, fontWeight: '600' },
  detailActions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  actionBtn: { padding: 4 },
  actionIcon: { fontSize: 20 },
  readBadge: { borderRadius: 10, paddingHorizontal: 10, paddingVertical: 4, fontSize: 12, fontWeight: '600', overflow: 'hidden' },
  detailContent: { padding: 20, paddingBottom: 48 },
  categoryChip: { alignSelf: 'flex-start', borderRadius: 10, paddingHorizontal: 10, paddingVertical: 4, marginBottom: 10 },
  categoryChipText: { fontSize: 12, fontWeight: '700' },
  detailTitle: { fontSize: 22, fontWeight: '800', marginBottom: 8, lineHeight: 30 },
  detailSummary: { fontSize: 14, lineHeight: 22, marginBottom: 16, fontStyle: 'italic' },
  divider: { height: 1, marginBottom: 16 },
  detailBody: { fontSize: 15, lineHeight: 26, marginBottom: 20 },
  sourceBox: { borderRadius: 10, borderWidth: 1, padding: 12 },
  sourceText: { fontSize: 12 },
});
