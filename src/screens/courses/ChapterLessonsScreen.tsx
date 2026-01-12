import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../../constants/theme';
import { Card, Button } from '../../components';
import { useCourseStore } from '../../store/courseStore';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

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
  const { chapterId, chapterName, hasQuiz } = route.params;
  const { currentLessons, fetchChapterLessons, fetchChapterQuizInfo, isLoading } = useCourseStore();
  const [refreshing, setRefreshing] = useState(false);
  const [quizInfo, setQuizInfo] = useState<QuizInfo | null>(null);
  const [loadingQuiz, setLoadingQuiz] = useState(false);

  useEffect(() => {
    loadLessons();
  }, [chapterId]);

  const loadLessons = async () => {
    await fetchChapterLessons(chapterId);
    
    // Charger les infos du quiz si disponible
    if (hasQuiz) {
      await loadQuizInfo();
    }
  };

  const loadQuizInfo = async () => {
    try {
      setLoadingQuiz(true);
      const info = await fetchChapterQuizInfo(chapterId);
      setQuizInfo(info);
    } catch (error) {
      console.log('Erreur chargement quiz info:', error);
      setQuizInfo(null);
    } finally {
      setLoadingQuiz(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadLessons();
    setRefreshing(false);
  };

  const completedLessons = currentLessons.filter(l => l.is_completed).length;
  const totalLessons = currentLessons.length;
  const allLessonsCompleted = completedLessons === totalLessons && totalLessons > 0;

  // Déterminer l'état du chapitre
  const isChapterFullyCompleted = allLessonsCompleted && quizInfo?.passed;

  const renderQuizSection = () => {
    if (!hasQuiz) return null;

    // Quiz validé ✅
    if (quizInfo?.passed) {
      return (
        <Card style={styles.quizCardSuccess}>
          <View style={styles.quizIconSuccess}>
            <Ionicons name="checkmark-circle" size={32} color={COLORS.success} />
          </View>
          <View style={styles.quizContent}>
            <Text style={styles.quizTitle}>✓ Chapitre validé</Text>
            <Text style={styles.quizDescription}>
              Quiz réussi avec {quizInfo.best_score}/20
            </Text>
            <Text style={styles.quizAttempts}>
              {quizInfo.attempts} tentative{quizInfo.attempts > 1 ? 's' : ''}
            </Text>
          </View>
          <Button
            title="Refaire le quiz"
            onPress={() => navigation.navigate('Quiz', { chapterId })}
            style={styles.quizButtonSecondary}
          />
        </Card>
      );
    }

    // Quiz échoué ⚠️
    if (quizInfo && !quizInfo.passed) {
      return (
        <Card style={styles.quizCardWarning}>
          <View style={styles.quizIconWarning}>
            <Ionicons name="alert-circle" size={32} color={COLORS.error} />
          </View>
          <View style={styles.quizContent}>
            <Text style={styles.quizTitle}>Quiz non validé</Text>
            <Text style={styles.quizDescription}>
              Meilleure note : {quizInfo.best_score}/20
            </Text>
            <Text style={styles.quizAttempts}>
              {quizInfo.attempts} tentative{quizInfo.attempts > 1 ? 's' : ''}
            </Text>
          </View>
          <Button
            title="Retenter le quiz"
            onPress={() => navigation.navigate('Quiz', { chapterId })}
            style={styles.quizButton}
          />
        </Card>
      );
    }

    // Leçons pas terminées 🔒
    if (!allLessonsCompleted) {
      return (
        <Card style={styles.quizCardLocked}>
          <View style={styles.quizIconLocked}>
            <Ionicons name="lock-closed" size={32} color={COLORS.gray400} />
          </View>
          <View style={styles.quizContent}>
            <Text style={styles.quizTitleLocked}>Quiz verrouillé</Text>
            <Text style={styles.quizDescriptionLocked}>
              Terminez toutes les leçons pour débloquer le quiz
            </Text>
            <Text style={styles.quizProgress}>
              {completedLessons}/{totalLessons} leçons complétées
            </Text>
          </View>
        </Card>
      );
    }

    // Prêt pour le quiz 🎯
    return (
      <Card style={styles.quizCard}>
        <View style={styles.quizIcon}>
          <Ionicons name="help-circle" size={32} color={COLORS.warning} />
        </View>
        <View style={styles.quizContent}>
          <Text style={styles.quizTitle}>Quiz de validation</Text>
          <Text style={styles.quizDescription}>
            Vous avez terminé toutes les leçons. Passez le quiz pour valider ce chapitre.
          </Text>
        </View>
        <Button
          title="Commencer le quiz"
          onPress={() => navigation.navigate('Quiz', { chapterId })}
          style={styles.quizButton}
        />
      </Card>
    );
  };

  return (
    <SafeAreaProvider>
        <SafeAreaView style={styles.container}>
      <LinearGradient
        colors={[COLORS.primary, COLORS.primaryLight]}
        style={styles.header}
      >
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color={COLORS.white} />
        </TouchableOpacity>
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle} numberOfLines={1}>{chapterName}</Text>
          <Text style={styles.headerSubtitle}>
            {completedLessons}/{totalLessons} leçons complétées
            {isChapterFullyCompleted && ' • ✓ Validé'}
          </Text>
        </View>
        <View style={{ width: 24 }} />
      </LinearGradient>

      {/* Progress Bar */}
      <View style={styles.progressContainer}>
        <View style={styles.progressBar}>
          <View 
            style={[
              styles.progressFill, 
              { 
                width: `${totalLessons > 0 ? (completedLessons / totalLessons) * 100 : 0}%`,
                backgroundColor: isChapterFullyCompleted ? COLORS.success : COLORS.primary
              }
            ]} 
          />
        </View>
      </View>

      <ScrollView
        style={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Liste des leçons */}
        {currentLessons.map((lesson, index) => (
          <TouchableOpacity
            key={lesson.id}
            onPress={() => navigation.navigate('Lesson', { lessonId: lesson.id })}
          >
            <Card style={styles.lessonCard}>
              <View style={[
                styles.lessonIcon,
                lesson.is_completed ? styles.lessonIconCompleted : styles.lessonIconPending
              ]}>
                {lesson.is_completed ? (
                  <Ionicons name="checkmark" size={18} color={COLORS.white} />
                ) : lesson.url_video ? (
                  <Ionicons name="play" size={18} color={COLORS.primary} />
                ) : lesson.url_web ? (
                  <Ionicons name="globe" size={18} color={COLORS.primary} />
                ) : (
                  <Ionicons name="document-text" size={18} color={COLORS.primary} />
                )}
              </View>
              
              <View style={styles.lessonContent}>
                <Text style={styles.lessonTitle}>{lesson.titre}</Text>
                <View style={styles.lessonMeta}>
                  {lesson.duree_minutes > 0 && (
                    <View style={styles.metaItem}>
                      <Ionicons name="time-outline" size={12} color={COLORS.gray500} />
                      <Text style={styles.metaText}>{lesson.duree_minutes} min</Text>
                    </View>
                  )}
                  {lesson.url_video && (
                    <View style={styles.metaItem}>
                      <Ionicons name="videocam" size={12} color={COLORS.info} />
                      <Text style={[styles.metaText, { color: COLORS.info }]}>Vidéo</Text>
                    </View>
                  )}
                  {lesson.url_web && (
                    <View style={styles.metaItem}>
                      <Ionicons name="globe" size={12} color={COLORS.secondary} />
                      <Text style={[styles.metaText, { color: COLORS.secondary }]}>Cours web</Text>
                    </View>
                  )}
                </View>
              </View>
              
              <Ionicons name="chevron-forward" size={20} color={COLORS.gray400} />
            </Card>
          </TouchableOpacity>
        ))}

        {/* Section Quiz */}
        {renderQuizSection()}

        {/* Message si aucune leçon */}
        {currentLessons.length === 0 && !isLoading && (
          <View style={styles.empty}>
            <Ionicons name="document-text-outline" size={64} color={COLORS.gray300} />
            <Text style={styles.emptyText}>Aucune leçon disponible</Text>
          </View>
        )}
      </ScrollView>
     </SafeAreaView>
    </SafeAreaProvider>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: SPACING.lg,
  },
  backButton: {
    padding: SPACING.xs,
  },
  headerContent: {
    flex: 1,
    marginHorizontal: SPACING.md,
  },
  headerTitle: {
    fontSize: FONTS.sizes.lg,
    fontWeight: 'bold',
    color: COLORS.white,
  },
  headerSubtitle: {
    fontSize: FONTS.sizes.sm,
    color: 'rgba(255,255,255,0.8)',
  },
  progressContainer: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    backgroundColor: COLORS.white,
    ...SHADOWS.medium,
  },
  progressBar: {
    height: 6,
    backgroundColor: COLORS.gray200,
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
  },
  content: {
    flex: 1,
    padding: SPACING.lg,
  },
  lessonCard: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  lessonIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  lessonIconCompleted: {
    backgroundColor: COLORS.success,
  },
  lessonIconPending: {
    backgroundColor: `${COLORS.primary}15`,
  },
  lessonContent: {
    flex: 1,
  },
  lessonTitle: {
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
    color: COLORS.black,
  },
  lessonMeta: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginTop: SPACING.xs,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontSize: FONTS.sizes.xs,
    color: COLORS.gray500,
  },
  quizCard: {
    marginTop: SPACING.lg,
    alignItems: 'center',
    paddingVertical: SPACING.xl,
    backgroundColor: `${COLORS.warning}10`,
    borderWidth: 1,
    borderColor: `${COLORS.warning}30`,
  },
  quizIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: `${COLORS.warning}20`,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
  },
  quizContent: {
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  quizTitle: {
    fontSize: FONTS.sizes.lg,
    fontWeight: 'bold',
    color: COLORS.black,
    marginBottom: SPACING.xs,
  },
  quizDescription: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.gray600,
    textAlign: 'center',
  },
  quizButton: {
    paddingHorizontal: SPACING.xxl,
  },
  quizButtonSecondary: {
    paddingHorizontal: SPACING.xxl,
    backgroundColor: COLORS.gray200,
  },
  quizAttempts: {
    fontSize: FONTS.sizes.xs,
    color: COLORS.gray500,
    marginTop: SPACING.xs,
  },
  quizProgress: {
    fontSize: FONTS.sizes.xs,
    color: COLORS.gray500,
    marginTop: SPACING.xs,
    fontWeight: '600',
  },
  quizCardSuccess: {
    marginTop: SPACING.lg,
    alignItems: 'center',
    paddingVertical: SPACING.xl,
    backgroundColor: `${COLORS.success}10`,
    borderWidth: 1,
    borderColor: `${COLORS.success}30`,
  },
  quizIconSuccess: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: `${COLORS.success}20`,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
  },
  quizCardWarning: {
    marginTop: SPACING.lg,
    alignItems: 'center',
    paddingVertical: SPACING.xl,
    backgroundColor: `${COLORS.error}10`,
    borderWidth: 1,
    borderColor: `${COLORS.error}30`,
  },
  quizIconWarning: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: `${COLORS.error}20`,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
  },
  quizCardLocked: {
    marginTop: SPACING.lg,
    alignItems: 'center',
    paddingVertical: SPACING.xl,
    backgroundColor: COLORS.gray100,
    borderWidth: 1,
    borderColor: COLORS.gray200,
  },
  quizIconLocked: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: COLORS.gray200,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
  },
  quizTitleLocked: {
    fontSize: FONTS.sizes.lg,
    fontWeight: 'bold',
    color: COLORS.gray500,
    marginBottom: SPACING.xs,
  },
  quizDescriptionLocked: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.gray400,
    textAlign: 'center',
  },
  empty: {
    alignItems: 'center',
    paddingVertical: SPACING.xxl * 2,
  },
  emptyText: {
    fontSize: FONTS.sizes.lg,
    color: COLORS.gray400,
    marginTop: SPACING.md,
  },
});