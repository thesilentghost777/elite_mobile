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
import { useCourseStore } from '../../store/courseStore';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

const { width: W } = Dimensions.get('window');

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

interface ChapterLessonsScreenProps {
  navigation: any;
  route: any;
}

interface QuizInfo {
  id: number;
  titre: string;
  best_score: number | null;
  passed: boolean;
  attempts: number;
}

export const ChapterLessonsScreen: React.FC<ChapterLessonsScreenProps> = ({ navigation, route }) => {
  const targetId = route.params?.moduleId || route.params?.chapterId;
  const initialName = route.params?.moduleName || route.params?.chapterName || 'Module';
  const initialHasQuiz = route.params?.hasQuiz;

  const { currentModule, currentLessons, fetchModuleLessons, fetchModuleQuizInfo, isLoading } = useCourseStore();
  const [refreshing, setRefreshing] = useState(false);
  const [quizInfo, setQuizInfo] = useState<QuizInfo | null>(null);

  const moduleName = currentModule?.nom || initialName;
  const packName = currentModule?.pack_nom || '';
  const hasQuiz = currentModule?.has_quiz ?? initialHasQuiz ?? false;

  useEffect(() => { loadLessons(); }, [targetId]);

  const loadLessons = async () => {
    if (!targetId) return;
    try {
      const data = await fetchModuleLessons(targetId);
      if (data?.has_quiz) {
        try {
          const info = await fetchModuleQuizInfo(targetId);
          setQuizInfo(info || (data.quiz ? {
            id: data.quiz.id,
            titre: data.quiz.titre,
            best_score: data.quiz.best_score,
            passed: data.quiz.passed,
            attempts: data.quiz.attempts || 0,
          } : null));
        } catch { 
          setQuizInfo(data.quiz || null); 
        }
      } else {
        setQuizInfo(null);
      }
    } catch (e) {
      console.error('Erreur chargement module:', e);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadLessons();
    setRefreshing(false);
  };

  const completedLessons = currentLessons.filter(l => l.is_completed).length;
  const totalLessons = currentLessons.length;
  const allDone = completedLessons >= totalLessons && totalLessons > 0;
  const quizPassed = Boolean(quizInfo?.passed || currentModule?.quiz_passed);
  const fullyValidated = !hasQuiz ? allDone : (allDone && quizPassed);
  const progress = totalLessons > 0 ? (completedLessons / totalLessons) * 100 : 0;

  const lessonTypeIcon = (lesson: any) =>
    lesson.url_video || lesson.url_video_explication ? 'videocam' : lesson.url_web ? 'globe' : 'document-text';

  const lessonTypeColor = (lesson: any) =>
    lesson.url_video || lesson.url_video_explication ? '#2E6CB8' : lesson.url_web ? '#764ba2' : '#1A3A8F';

  const lessonTypeLabel = (lesson: any) =>
    lesson.url_video || lesson.url_video_explication ? '3 Parties (Théorie/Vidéo/Pratique)' : lesson.url_web ? 'Cours web' : 'Texte';

  /* ── Section Quiz ou Validation sans Quiz ── */
  const ModuleValidationSection = () => {
    // Cas 1 : Le module n'a PAS de quiz
    if (!hasQuiz) {
      if (allDone) {
        return (
          <View style={[s.quizCard, s.quizCardSuccess]}>
            <View style={[s.quizIconBox, { backgroundColor: 'rgba(34,197,94,0.15)' }]}>
              <Ionicons name="checkmark-done-circle" size={32} color="#22C55E" />
            </View>
            <View style={s.quizBody}>
              <Text style={s.quizTitle}>Module validé ✓</Text>
              <Text style={s.quizSub}>
                Toutes les leçons sont terminées. Ce module ne comporte pas de quiz, il est donc automatiquement validé et la suite est débloquée.
              </Text>
            </View>
          </View>
        );
      }

      return (
        <View style={[s.quizCard, { backgroundColor: 'rgba(59,130,246,0.06)', borderColor: 'rgba(59,130,246,0.25)' }]}>
          <View style={[s.quizIconBox, { backgroundColor: 'rgba(59,130,246,0.15)' }]}>
            <Ionicons name="information-circle" size={28} color="#2563EB" />
          </View>
          <View style={s.quizBody}>
            <Text style={[s.quizTitle, { color: '#1E40AF' }]}>Validation sans quiz</Text>
            <Text style={[s.quizSub, { color: '#3B82F6' }]}>
              Complétez les leçons restantes ({completedLessons}/{totalLessons}) pour valider automatiquement ce module.
            </Text>
          </View>
        </View>
      );
    }

    // Cas 2 : Le module A un quiz
    if (quizPassed) {
      return (
        <View style={[s.quizCard, s.quizCardSuccess]}>
          <View style={[s.quizIconBox, { backgroundColor: 'rgba(34,197,94,0.15)' }]}>
            <Ionicons name="trophy" size={28} color="#22C55E" />
          </View>
          <View style={s.quizBody}>
            <Text style={s.quizTitle}>Module validé avec Quiz ✓</Text>
            <Text style={s.quizSub}>
              {quizInfo?.best_score != null ? (
                <>Meilleure note : <Text style={{ fontWeight: '800', color: '#22C55E' }}>{quizInfo.best_score}/20</Text>{'  '}·{'  '}</>
              ) : null}
              {quizInfo?.attempts ? `${quizInfo.attempts} tentative(s)` : 'Quiz réussi'}
            </Text>
          </View>
          <TouchableOpacity
            style={[s.quizBtn, { backgroundColor: 'rgba(34,197,94,0.12)', borderColor: 'rgba(34,197,94,0.30)' }]}
            onPress={() => navigation.navigate('Quiz', { moduleId: targetId, chapterId: targetId })}
          >
            <Text style={[s.quizBtnText, { color: '#16A34A' }]}>Refaire</Text>
          </TouchableOpacity>
        </View>
      );
    }

    if (quizInfo && !quizInfo.passed && (quizInfo.attempts ?? 0) > 0) {
      return (
        <View style={[s.quizCard, s.quizCardWarning]}>
          <View style={[s.quizIconBox, { backgroundColor: 'rgba(239,68,68,0.12)' }]}>
            <Ionicons name="alert-circle" size={28} color="#EF4444" />
          </View>
          <View style={s.quizBody}>
            <Text style={s.quizTitle}>Quiz non validé</Text>
            <Text style={s.quizSub}>
              Meilleure note : <Text style={{ fontWeight: '800', color: '#EF4444' }}>{quizInfo.best_score}/20</Text>
              {'  '}·{'  '}{quizInfo.attempts} tentative{quizInfo.attempts > 1 ? 's' : ''}
            </Text>
          </View>
          <TouchableOpacity
            style={[s.quizBtn, { backgroundColor: '#1A3A8F' }]}
            onPress={() => navigation.navigate('Quiz', { moduleId: targetId, chapterId: targetId })}
          >
            <Text style={[s.quizBtnText, { color: '#fff' }]}>Retenter</Text>
          </TouchableOpacity>
        </View>
      );
    }

    if (!allDone) {
      return (
        <View style={[s.quizCard, s.quizCardLocked]}>
          <View style={[s.quizIconBox, { backgroundColor: '#EBF2FF' }]}>
            <Ionicons name="lock-closed" size={24} color="#94A3B8" />
          </View>
          <View style={s.quizBody}>
            <Text style={[s.quizTitle, { color: '#94A3B8' }]}>Quiz de fin de module</Text>
            <Text style={[s.quizSub, { color: '#CBD5E0' }]}>
              Terminez toutes les leçons · {completedLessons}/{totalLessons} complétées
            </Text>
          </View>
        </View>
      );
    }

    return (
      <View style={[s.quizCard, s.quizCardReady]}>
        <View style={[s.quizIconBox, { backgroundColor: 'rgba(245,166,35,0.15)' }]}>
          <Ionicons name="help-circle" size={28} color="#F5A623" />
        </View>
        <View style={s.quizBody}>
          <Text style={s.quizTitle}>Quiz de fin de module</Text>
          <Text style={s.quizSub}>Toutes les leçons sont terminées ! Passez le quiz pour valider le module.</Text>
        </View>
        <TouchableOpacity
          style={[s.quizBtn, { backgroundColor: '#F5A623' }]}
          onPress={() => navigation.navigate('Quiz', { moduleId: targetId, chapterId: targetId })}
        >
          <Text style={[s.quizBtnText, { color: '#fff' }]}>Commencer</Text>
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <SafeAreaProvider>
      <StatusBar barStyle="light-content" />
      <SafeAreaView style={s.root}>

        {/* ── Header ── */}
        <LinearGradient
          colors={['#040D24', '#0A1535', '#0D2060', '#1A3A8F']}
          start={{ x: 0.5, y: 1 }}
          end={{ x: 0.5, y: 0 }}
          style={s.header}
        >
          <View style={s.diagLeft} />
          <View style={s.diagRight} />
          <View style={s.centerGlow} />

          <View style={s.africaWrap} pointerEvents="none">
            {AFRICA_DOTS.map(([col, row], i) => (
              <View key={i} style={[s.africaDot, { left: col * 10 + 10, top: row * 9 }]} />
            ))}
          </View>

          <TouchableOpacity style={s.backButton} onPress={() => navigation.goBack()}>
            <View style={s.backCircle}>
              <Ionicons name="arrow-back" size={18} color="#FFFFFF" />
            </View>
          </TouchableOpacity>

          <Text style={s.headerLabel}>{packName ? `${packName} • ` : ''}Module</Text>
          <Text style={s.headerTitle} numberOfLines={2}>{moduleName}</Text>

          {/* Pills */}
          <View style={s.statRow}>
            <View style={s.statPill}>
              <Ionicons name="book-outline" size={12} color="rgba(255,255,255,0.8)" />
              <Text style={s.statPillText}>{totalLessons} cours / leçon{totalLessons > 1 ? 's' : ''}</Text>
            </View>
            {fullyValidated && (
              <View style={[s.statPill, { borderColor: 'rgba(74,222,128,0.35)', backgroundColor: 'rgba(74,222,128,0.1)' }]}>
                <Ionicons name="checkmark-circle" size={12} color="#4ADE80" />
                <Text style={[s.statPillText, { color: '#4ADE80' }]}>Module validé</Text>
              </View>
            )}
          </View>

          {/* Barre de progression */}
          <View style={s.progressWrap}>
            <View style={s.progressRow}>
              <Text style={s.progressLabel}>{completedLessons}/{totalLessons} leçons complétées</Text>
              <Text style={s.progressPct}>{Math.round(progress)}%</Text>
            </View>
            <View style={s.progressBg}>
              <View style={[
                s.progressFill,
                { width: `${progress}%`, backgroundColor: fullyValidated ? '#4ADE80' : '#2E6CB8' },
              ]} />
            </View>
          </View>
        </LinearGradient>

        {/* Liseré */}
        <View style={s.cardLine} />

        {/* ── Liste des leçons ── */}
        <ScrollView
          style={s.listContainer}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#1A3A8F" />}
          contentContainerStyle={s.listContent}
        >
          {currentLessons.map((lesson, index) => {
            const isUnlocked = lesson.is_unlocked ?? (index === 0 || currentLessons[index - 1]?.is_completed);
            return (
              <TouchableOpacity
                key={lesson.id}
                onPress={() => {
                  if (isUnlocked) {
                    navigation.navigate('Lesson', { lessonId: lesson.id });
                  }
                }}
                disabled={!isUnlocked}
                activeOpacity={0.75}
              >
                <View style={[s.lessonCard, !isUnlocked && { opacity: 0.5 }]}>
                  {/* Numéro */}
                  <View style={[s.lessonNumBox, lesson.is_completed && { backgroundColor: 'rgba(34,197,94,0.12)' }]}>
                    {lesson.is_completed ? (
                      <Ionicons name="checkmark" size={14} color="#22C55E" />
                    ) : (
                      <Text style={s.lessonNum}>{index + 1}</Text>
                    )}
                  </View>

                  {/* Type icon */}
                  <View style={[
                    s.lessonIconBox,
                    lesson.is_completed
                      ? { backgroundColor: 'rgba(34,197,94,0.12)' }
                      : { backgroundColor: `${lessonTypeColor(lesson)}12` },
                  ]}>
                    <Ionicons 
                      name={!isUnlocked ? 'lock-closed' : lessonTypeIcon(lesson)} 
                      size={16} 
                      color={!isUnlocked ? '#94A3B8' : (lesson.is_completed ? '#22C55E' : lessonTypeColor(lesson))} 
                    />
                  </View>

                  <View style={s.lessonBody}>
                    <Text style={[s.lessonTitle, !isUnlocked && { color: '#94A3B8' }]}>{lesson.titre}</Text>
                    <View style={s.lessonMeta}>
                      {lesson.duree_minutes > 0 && (
                        <View style={s.metaItem}>
                          <Ionicons name="time-outline" size={11} color="#7FA5D0" />
                          <Text style={s.metaText}>{lesson.duree_minutes} min</Text>
                        </View>
                      )}
                      <View style={s.metaItem}>
                        <View style={[s.typeDot, { backgroundColor: lessonTypeColor(lesson) }]} />
                        <Text style={[s.metaText, { color: lessonTypeColor(lesson) }]}>
                          {lessonTypeLabel(lesson)}
                        </Text>
                      </View>
                    </View>
                  </View>

                  {lesson.is_completed ? (
                    <Ionicons name="checkmark-circle" size={20} color="#22C55E" />
                  ) : isUnlocked ? (
                    <Ionicons name="chevron-forward" size={18} color="#7FA5D0" />
                  ) : (
                    <Ionicons name="lock-closed" size={16} color="#CBD5E1" />
                  )}
                </View>
              </TouchableOpacity>
            );
          })}

          {/* Validation & Quiz Section at the end of the module */}
          <ModuleValidationSection />

          {/* Vide */}
          {currentLessons.length === 0 && !isLoading && (
            <View style={s.empty}>
              <View style={s.emptyIconBox}>
                <Ionicons name="document-text-outline" size={40} color="#7FA5D0" />
              </View>
              <Text style={s.emptyTitle}>Aucune leçon disponible</Text>
              <Text style={s.emptySub}>Le contenu sera disponible prochainement.</Text>
            </View>
          )}
        </ScrollView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
};

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#040D24' },

  /* Header */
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
    textTransform: 'uppercase', letterSpacing: 1.5, marginBottom: 4, zIndex: 1,
  },
  headerTitle: {
    fontSize: 22, fontWeight: '800', color: '#FFFFFF',
    letterSpacing: 0.2, marginBottom: 14, zIndex: 1,
  },
  statRow: { flexDirection: 'row', gap: 8, marginBottom: 16, zIndex: 1 },
  statPill: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    backgroundColor: 'rgba(255,255,255,0.09)',
    paddingHorizontal: 12, paddingVertical: 5,
    borderRadius: 20, borderWidth: 1, borderColor: 'rgba(255,255,255,0.14)',
  },
  statPillText: { fontSize: 12, fontWeight: '600', color: 'rgba(255,255,255,0.80)' },
  progressWrap: { zIndex: 1 },
  progressRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  progressLabel: { fontSize: 11, color: 'rgba(255,255,255,0.50)', fontWeight: '600' },
  progressPct: { fontSize: 11, color: '#F5A623', fontWeight: '800' },
  progressBg: {
    height: 5, backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: 3, overflow: 'hidden',
  },
  progressFill: { height: '100%', borderRadius: 3 },

  /* Liseré */
  cardLine: { height: 3, backgroundColor: '#2E6CB8' },

  /* Liste */
  listContainer: { flex: 1, backgroundColor: '#F4F8FF' },
  listContent: { padding: 16, paddingBottom: 40 },

  lessonCard: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#FFFFFF', borderRadius: 14,
    padding: 12, marginBottom: 8,
    shadowColor: '#1A3A8F',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07, shadowRadius: 6, elevation: 2,
  },
  lessonNumBox: {
    width: 24, height: 24, borderRadius: 8,
    backgroundColor: '#F0F5FF',
    alignItems: 'center', justifyContent: 'center',
    marginRight: 10,
  },
  lessonNum: { fontSize: 11, fontWeight: '800', color: '#1A3A8F' },
  lessonIconBox: {
    width: 36, height: 36, borderRadius: 10,
    alignItems: 'center', justifyContent: 'center',
    marginRight: 10,
  },
  lessonBody: { flex: 1 },
  lessonTitle: { fontSize: 13, fontWeight: '700', color: '#0A1535', marginBottom: 4 },
  lessonMeta: { flexDirection: 'row', gap: 10 },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaText: { fontSize: 11, color: '#7FA5D0', fontWeight: '500' },
  typeDot: { width: 5, height: 5, borderRadius: 3 },

  /* Quiz cards */
  quizCard: {
    flexDirection: 'row', alignItems: 'center',
    borderRadius: 16, padding: 14, marginTop: 16,
    borderWidth: 1,
  },
  quizCardSuccess: {
    backgroundColor: 'rgba(34,197,94,0.06)',
    borderColor: 'rgba(34,197,94,0.25)',
  },
  quizCardWarning: {
    backgroundColor: 'rgba(239,68,68,0.05)',
    borderColor: 'rgba(239,68,68,0.20)',
  },
  quizCardLocked: {
    backgroundColor: '#F8FAFF',
    borderColor: '#E2EBF8',
  },
  quizCardReady: {
    backgroundColor: 'rgba(245,166,35,0.07)',
    borderColor: 'rgba(245,166,35,0.25)',
  },
  quizIconBox: {
    width: 48, height: 48, borderRadius: 14,
    alignItems: 'center', justifyContent: 'center',
    marginRight: 12,
  },
  quizBody: { flex: 1 },
  quizTitle: { fontSize: 14, fontWeight: '800', color: '#0A1535', marginBottom: 3 },
  quizSub: { fontSize: 12, color: '#7FA5D0', lineHeight: 16 },
  quizBtn: {
    borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8,
    borderWidth: 1, borderColor: 'transparent',
  },
  quizBtnText: { fontSize: 12, fontWeight: '800' },

  /* Vide */
  empty: { alignItems: 'center', paddingVertical: 60 },
  emptyIconBox: {
    width: 80, height: 80, borderRadius: 24,
    backgroundColor: '#EBF2FF',
    alignItems: 'center', justifyContent: 'center', marginBottom: 16,
  },
  emptyTitle: { fontSize: 16, fontWeight: '700', color: '#1A3A8F', marginBottom: 6 },
  emptySub: { fontSize: 13, color: '#7FA5D0', textAlign: 'center' },
});