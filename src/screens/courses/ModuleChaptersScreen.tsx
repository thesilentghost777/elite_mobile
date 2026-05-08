import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  StatusBar,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONTS, SPACING } from '../../constants/theme';
import { useCourseStore } from '../../store/courseStore';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

const { width: W } = Dimensions.get('window');

// ── Afrique filigrane (identique ProfileScreen) ────────────────────────────
const AFRICA_DOTS: [number, number][] = [
  [3,0],[4,0],[5,0],
  [2,1],[3,1],[4,1],[5,1],[6,1],
  [1,2],[2,2],[3,2],[4,2],[5,2],[6,2],[7,2],
  [1,3],[2,3],[3,3],[4,3],[5,3],[6,3],[7,3],
  [2,4],[3,4],[4,4],[5,4],[6,4],[7,4],
  [2,5],[3,5],[4,5],[5,5],[6,5],
  [3,6],[4,6],[5,6],
  [3,7],[4,7],[5,7],
  [4,8],[5,8],
  [4,9],
];

interface ModuleChaptersScreenProps {
  navigation: any;
  route: any;
}

export const ModuleChaptersScreen: React.FC<ModuleChaptersScreenProps> = ({ navigation, route }) => {
  const { moduleId, moduleName } = route.params;
  const { currentChapters, fetchModuleChapters, isLoading } = useCourseStore();
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchModuleChapters(moduleId);
  }, [moduleId]);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchModuleChapters(moduleId);
    setRefreshing(false);
  };

  const completedChapters = currentChapters.filter(c => c.is_completed).length;
  const totalChapters = currentChapters.length;
  const progressPercentage = totalChapters > 0 ? (completedChapters / totalChapters) * 100 : 0;

  return (
    <SafeAreaProvider>
      <StatusBar barStyle="light-content" />
      <SafeAreaView style={s.root}>

        {/* ── HEADER gradient bleu profond ── */}
        <LinearGradient
          colors={['#040D24', '#0A1535', '#0D2060', '#1A3A8F']}
          start={{ x: 0.5, y: 1 }}
          end={{ x: 0.5, y: 0 }}
          style={s.header}
        >
          {/* Panneaux diagonaux */}
          <View style={s.diagLeft} />
          <View style={s.diagRight} />
          <View style={s.centerGlow} />

          {/* Filigrane Afrique */}
          <View style={s.africaWrap} pointerEvents="none">
            {AFRICA_DOTS.map(([col, row], i) => (
              <View key={i} style={[s.africaDot, { left: col * 10 + 10, top: row * 9 }]} />
            ))}
          </View>

          {/* Bouton retour */}
          <TouchableOpacity style={s.backButton} onPress={() => navigation.goBack()}>
            <View style={s.backCircle}>
              <Ionicons name="arrow-back" size={18} color="#FFFFFF" />
            </View>
          </TouchableOpacity>

          {/* Titre + sous-titre */}
          <Text style={s.headerLabel}>Module</Text>
          <Text style={s.headerTitle} numberOfLines={2}>{moduleName}</Text>

          {/* Statistiques sous forme de pills */}
          <View style={s.statRow}>
            <View style={s.statPill}>
              <Ionicons name="layers-outline" size={13} color="rgba(255,255,255,0.8)" />
              <Text style={s.statPillText}>{totalChapters} chapitres</Text>
            </View>
            <View style={s.statPill}>
              <Ionicons name="checkmark-circle-outline" size={13} color="#4ADE80" />
              <Text style={[s.statPillText, { color: '#4ADE80' }]}>
                {completedChapters} validés
              </Text>
            </View>
          </View>

          {/* Barre de progression globale */}
          <View style={s.progressWrap}>
            <View style={s.progressRow}>
              <Text style={s.progressLabel}>Progression globale</Text>
              <Text style={s.progressPct}>{Math.round(progressPercentage)}%</Text>
            </View>
            <View style={s.progressBg}>
              <View style={[s.progressFill, { width: `${progressPercentage}%` }]} />
            </View>
          </View>
        </LinearGradient>

        {/* ── Liseré bleu vif ── */}
        <View style={s.cardLine} />

        {/* ── LISTE des chapitres ── */}
        <ScrollView
          style={s.listContainer}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#1A3A8F" />}
          contentContainerStyle={s.listContent}
        >
          {currentChapters.map((chapter, index) => {
            const lessonsProgress = chapter.completed_count && chapter.lessons_count
              ? `${chapter.completed_count}/${chapter.lessons_count} leçons`
              : `${chapter.lessons_count || 0} leçons`;

            const chapterProgress =
              chapter.lessons_count && chapter.lessons_count > 0
                ? ((chapter.completed_count || 0) / chapter.lessons_count) * 100
                : 0;

            return (
              <TouchableOpacity
                key={chapter.id}
                onPress={() => {
                  if (chapter.is_unlocked) {
                    navigation.navigate('ChapterLessons', {
                      chapterId: chapter.id,
                      chapterName: chapter.nom,
                      hasQuiz: chapter.has_quiz,
                    });
                  }
                }}
                disabled={!chapter.is_unlocked}
                activeOpacity={chapter.is_unlocked ? 0.75 : 1}
              >
                <View style={[s.chapterCard, !chapter.is_unlocked && s.chapterCardLocked]}>
                  {/* Numéro / statut */}
                  <View style={[
                    s.chapterBadge,
                    chapter.is_completed ? s.badgeCompleted :
                    chapter.is_unlocked ? s.badgeUnlocked : s.badgeLocked,
                  ]}>
                    {chapter.is_completed ? (
                      <Ionicons name="checkmark" size={18} color="#FFFFFF" />
                    ) : chapter.is_unlocked ? (
                      <Text style={s.badgeNumber}>{index + 1}</Text>
                    ) : (
                      <Ionicons name="lock-closed" size={14} color="#FFFFFF" />
                    )}
                  </View>

                  <View style={s.chapterBody}>
                    {/* Titre + badge validé */}
                    <View style={s.chapterTitleRow}>
                      <Text
                        style={[s.chapterName, !chapter.is_unlocked && s.chapterNameLocked]}
                        numberOfLines={1}
                      >
                        {chapter.nom}
                      </Text>
                      {chapter.is_completed && (
                        <View style={s.validatedBadge}>
                          <Text style={s.validatedText}>✓ Validé</Text>
                        </View>
                      )}
                    </View>

                    {/* Description */}
                    {chapter.description ? (
                      <Text
                        style={[s.chapterDesc, !chapter.is_unlocked && s.chapterDescLocked]}
                        numberOfLines={2}
                      >
                        {chapter.description}
                      </Text>
                    ) : null}

                    {/* Meta : leçons + quiz */}
                    <View style={s.metaRow}>
                      <View style={s.metaItem}>
                        <Ionicons
                          name="document-text-outline"
                          size={12}
                          color={chapter.is_unlocked ? '#7FA5D0' : '#b0b0b0'}
                        />
                        <Text style={[s.metaText, !chapter.is_unlocked && s.metaTextLocked]}>
                          {lessonsProgress}
                        </Text>
                      </View>

                      {chapter.has_quiz && (
                        <View style={s.metaItem}>
                          <Ionicons
                            name={chapter.is_completed ? 'checkmark-circle' : 'help-circle-outline'}
                            size={12}
                            color={chapter.is_completed ? '#4ADE80' : '#F5A623'}
                          />
                          <Text style={[s.metaText, {
                            color: chapter.is_completed ? '#4ADE80' : '#F5A623',
                          }]}>
                            Quiz {chapter.is_completed ? 'validé' : `(${chapter.note_passage}/20)`}
                          </Text>
                        </View>
                      )}
                    </View>

                    {/* Mini barre de progression du chapitre */}
                    {chapter.is_unlocked && chapter.lessons_count && chapter.lessons_count > 0 ? (
                      <View style={s.miniProgressBg}>
                        <View style={[
                          s.miniProgressFill,
                          {
                            width: `${chapterProgress}%`,
                            backgroundColor: chapter.is_completed ? '#4ADE80' : '#2E6CB8',
                          },
                        ]} />
                      </View>
                    ) : null}
                  </View>

                  {/* Chevron */}
                  {chapter.is_unlocked && (
                    <Ionicons name="chevron-forward" size={18} color="#7FA5D0" />
                  )}
                </View>
              </TouchableOpacity>
            );
          })}

          {/* État vide */}
          {currentChapters.length === 0 && !isLoading && (
            <View style={s.empty}>
              <View style={s.emptyIconBox}>
                <Ionicons name="layers-outline" size={40} color="#7FA5D0" />
              </View>
              <Text style={s.emptyTitle}>Aucun chapitre disponible</Text>
              <Text style={s.emptySub}>Ce module ne contient pas encore de contenu.</Text>
            </View>
          )}
        </ScrollView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
};

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#040D24' },

  /* ── Header ── */
  header: {
    paddingTop: 16, paddingBottom: 28,
    paddingHorizontal: 24,
    position: 'relative', overflow: 'hidden',
  },
  diagLeft: {
    position: 'absolute', top: 0, left: -80,
    width: W * 0.55, height: '100%',
    backgroundColor: 'rgba(46,108,184,0.12)',
    transform: [{ skewX: '18deg' }], zIndex: 0,
  },
  diagRight: {
    position: 'absolute', top: 0, right: -80,
    width: W * 0.55, height: '100%',
    backgroundColor: 'rgba(46,108,184,0.12)',
    transform: [{ skewX: '-18deg' }], zIndex: 0,
  },
  centerGlow: {
    position: 'absolute', top: 0, left: W / 2 - 100,
    width: 200, height: 200, borderRadius: 100,
    backgroundColor: 'rgba(74,144,217,0.07)', zIndex: 0,
  },
  africaWrap: {
    position: 'absolute', top: 20, right: 24,
    width: 100, height: 100, opacity: 0.07, zIndex: 0,
  },
  africaDot: {
    position: 'absolute', width: 4, height: 4,
    borderRadius: 2, backgroundColor: '#FFFFFF',
  },

  backButton: { marginBottom: 16, alignSelf: 'flex-start', zIndex: 1 },
  backCircle: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center', justifyContent: 'center',
  },
  headerLabel: {
    fontSize: 11, fontWeight: '600',
    color: 'rgba(255,255,255,0.45)',
    textTransform: 'uppercase', letterSpacing: 1.5,
    marginBottom: 4, zIndex: 1,
  },
  headerTitle: {
    fontSize: 22, fontWeight: '800', color: '#FFFFFF',
    letterSpacing: 0.2, marginBottom: 14, zIndex: 1,
  },

  statRow: {
    flexDirection: 'row', gap: 8,
    marginBottom: 16, zIndex: 1,
  },
  statPill: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    backgroundColor: 'rgba(255,255,255,0.09)',
    paddingHorizontal: 12, paddingVertical: 5,
    borderRadius: 20, borderWidth: 1, borderColor: 'rgba(255,255,255,0.14)',
  },
  statPillText: {
    fontSize: 12, fontWeight: '600', color: 'rgba(255,255,255,0.80)',
  },

  progressWrap: { zIndex: 1 },
  progressRow: {
    flexDirection: 'row', justifyContent: 'space-between',
    marginBottom: 6,
  },
  progressLabel: { fontSize: 11, color: 'rgba(255,255,255,0.50)', fontWeight: '600' },
  progressPct: { fontSize: 11, color: '#F5A623', fontWeight: '800' },
  progressBg: {
    height: 5, backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: 3, overflow: 'hidden',
  },
  progressFill: {
    height: '100%', backgroundColor: '#4ADE80', borderRadius: 3,
  },

  /* ── Liseré ── */
  cardLine: { height: 3, backgroundColor: '#2E6CB8' },

  /* ── Liste ── */
  listContainer: { flex: 1, backgroundColor: '#F4F8FF' },
  listContent: { padding: 16, paddingBottom: 32 },

  chapterCard: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16, padding: 14,
    marginBottom: 10,
    shadowColor: '#1A3A8F',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08, shadowRadius: 8, elevation: 3,
  },
  chapterCardLocked: { opacity: 0.55 },

  chapterBadge: {
    width: 44, height: 44, borderRadius: 14,
    alignItems: 'center', justifyContent: 'center',
    marginRight: 12,
  },
  badgeCompleted: { backgroundColor: '#22C55E' },
  badgeUnlocked: { backgroundColor: '#1A3A8F' },
  badgeLocked: { backgroundColor: '#CBD5E0' },
  badgeNumber: { fontSize: 16, fontWeight: '800', color: '#FFFFFF' },

  chapterBody: { flex: 1 },

  chapterTitleRow: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between', marginBottom: 4,
  },
  chapterName: {
    flex: 1, fontSize: 14, fontWeight: '700', color: '#0A1535',
  },
  chapterNameLocked: { color: '#94A3B8' },

  validatedBadge: {
    backgroundColor: '#DCFCE7', borderRadius: 8,
    paddingHorizontal: 8, paddingVertical: 2, marginLeft: 6,
  },
  validatedText: { fontSize: 10, fontWeight: '700', color: '#16A34A' },

  chapterDesc: {
    fontSize: 12, color: '#64748B', lineHeight: 17, marginBottom: 8,
  },
  chapterDescLocked: { color: '#CBD5E0' },

  metaRow: { flexDirection: 'row', gap: 12, marginBottom: 8 },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaText: { fontSize: 11, color: '#7FA5D0', fontWeight: '500' },
  metaTextLocked: { color: '#CBD5E0' },

  miniProgressBg: {
    height: 3, backgroundColor: '#EBF2FF',
    borderRadius: 2, overflow: 'hidden',
  },
  miniProgressFill: { height: '100%', borderRadius: 2 },

  /* ── Vide ── */
  empty: { alignItems: 'center', paddingVertical: 60 },
  emptyIconBox: {
    width: 80, height: 80, borderRadius: 24,
    backgroundColor: '#EBF2FF',
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 16,
  },
  emptyTitle: { fontSize: 16, fontWeight: '700', color: '#1A3A8F', marginBottom: 6 },
  emptySub: { fontSize: 13, color: '#7FA5D0', textAlign: 'center' },
});