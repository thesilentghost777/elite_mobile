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
import { Card } from '../../components';
import { useCourseStore } from '../../store/courseStore';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { SafeAreaView } from 'react-native-safe-area-context';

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

  // Calculer les statistiques
  const completedChapters = currentChapters.filter(c => c.is_completed).length;
  const totalChapters = currentChapters.length;
  const progressPercentage = totalChapters > 0 ? (completedChapters / totalChapters) * 100 : 0;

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
          <Text style={styles.headerTitle} numberOfLines={1}>{moduleName}</Text>
          <Text style={styles.headerSubtitle}>
            {completedChapters}/{totalChapters} chapitres validés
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
              { width: `${progressPercentage}%` }
            ]} 
          />
        </View>
        <Text style={styles.progressText}>
          {Math.round(progressPercentage)}% complété
        </Text>
      </View>

      <ScrollView
        style={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {currentChapters.map((chapter, index) => {
          const lessonsProgress = chapter.completed_count && chapter.lessons_count 
            ? `${chapter.completed_count}/${chapter.lessons_count}`
            : `${chapter.lessons_count || 0} leçons`;

          return (
            <TouchableOpacity
              key={chapter.id}
              onPress={() => {
                if (chapter.is_unlocked) {
                  navigation.navigate('ChapterLessons', { 
                    chapterId: chapter.id, 
                    chapterName: chapter.nom,
                    hasQuiz: chapter.has_quiz 
                  });
                }
              }}
              disabled={!chapter.is_unlocked}
            >
              <Card style={[
                styles.chapterCard, 
                !chapter.is_unlocked && styles.chapterCardLocked
              ]}>
                {/* Icône de statut */}
                <View style={[
                  styles.chapterStatus,
                  chapter.is_completed ? styles.chapterCompleted : 
                  chapter.is_unlocked ? styles.chapterUnlocked : 
                  styles.chapterLocked
                ]}>
                  {chapter.is_completed ? (
                    <Ionicons name="checkmark-circle" size={24} color={COLORS.white} />
                  ) : chapter.is_unlocked ? (
                    <Text style={styles.chapterNumber}>{index + 1}</Text>
                  ) : (
                    <Ionicons name="lock-closed" size={16} color={COLORS.white} />
                  )}
                </View>
                
                <View style={styles.chapterContent}>
                  <View style={styles.chapterHeader}>
                    <Text style={[
                      styles.chapterName,
                      !chapter.is_unlocked && styles.chapterNameLocked
                    ]}>
                      {chapter.nom}
                    </Text>
                    {chapter.is_completed && (
                      <View style={styles.completedBadge}>
                        <Text style={styles.completedBadgeText}>✓ Validé</Text>
                      </View>
                    )}
                  </View>
                  
                  {chapter.description && (
                    <Text 
                      style={[
                        styles.chapterDescription,
                        !chapter.is_unlocked && styles.chapterDescriptionLocked
                      ]} 
                      numberOfLines={2}
                    >
                      {chapter.description}
                    </Text>
                  )}
                  
                  <View style={styles.chapterMeta}>
                    <View style={styles.metaItem}>
                      <Ionicons 
                        name="document-text-outline" 
                        size={14} 
                        color={chapter.is_unlocked ? COLORS.gray500 : COLORS.gray400} 
                      />
                      <Text style={[
                        styles.metaText,
                        !chapter.is_unlocked && styles.metaTextLocked
                      ]}>
                        {lessonsProgress}
                      </Text>
                    </View>
                    
                    {chapter.has_quiz && (
                      <View style={styles.metaItem}>
                        <Ionicons 
                          name={chapter.is_completed ? "checkmark-circle" : "help-circle-outline"}
                          size={14} 
                          color={chapter.is_completed ? COLORS.success : COLORS.warning} 
                        />
                        <Text style={[
                          styles.metaText, 
                          { color: chapter.is_completed ? COLORS.success : COLORS.warning }
                        ]}>
                          Quiz {chapter.is_completed ? 'validé' : `(${chapter.note_passage}/20)`}
                        </Text>
                      </View>
                    )}
                  </View>

                  {/* Barre de progression du chapitre */}
                  {chapter.is_unlocked && chapter.lessons_count && chapter.lessons_count > 0 && (
                    <View style={styles.chapterProgressContainer}>
                      <View style={styles.chapterProgressBar}>
                        <View 
                          style={[
                            styles.chapterProgressFill,
                            {
                              width: `${((chapter.completed_count || 0) / chapter.lessons_count) * 100}%`,
                              backgroundColor: chapter.is_completed ? COLORS.success : COLORS.primary
                            }
                          ]}
                        />
                      </View>
                    </View>
                  )}
                </View>
                
                {chapter.is_unlocked && (
                  <Ionicons name="chevron-forward" size={20} color={COLORS.gray400} />
                )}
              </Card>
            </TouchableOpacity>
          );
        })}

        {currentChapters.length === 0 && !isLoading && (
          <View style={styles.empty}>
            <Ionicons name="layers-outline" size={64} color={COLORS.gray300} />
            <Text style={styles.emptyText}>Aucun chapitre disponible</Text>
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
    backgroundColor: COLORS.success,
    borderRadius: 3,
  },
  progressText: {
    fontSize: FONTS.sizes.xs,
    color: COLORS.gray600,
    marginTop: SPACING.xs,
    textAlign: 'center',
  },
  content: {
    flex: 1,
    padding: SPACING.lg,
  },
  chapterCard: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  chapterCardLocked: {
    opacity: 0.6,
  },
  chapterStatus: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  chapterCompleted: {
    backgroundColor: COLORS.success,
  },
  chapterUnlocked: {
    backgroundColor: COLORS.primary,
  },
  chapterLocked: {
    backgroundColor: COLORS.gray400,
  },
  chapterNumber: {
    fontSize: FONTS.sizes.lg,
    fontWeight: 'bold',
    color: COLORS.white,
  },
  chapterContent: {
    flex: 1,
  },
  chapterHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.xs,
  },
  chapterName: {
    flex: 1,
    fontSize: FONTS.sizes.md,
    fontWeight: 'bold',
    color: COLORS.black,
  },
  chapterNameLocked: {
    color: COLORS.gray500,
  },
  completedBadge: {
    backgroundColor: COLORS.success,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 2,
    borderRadius: 12,
    marginLeft: SPACING.sm,
  },
  completedBadgeText: {
    fontSize: FONTS.sizes.xs,
    color: COLORS.white,
    fontWeight: '600',
  },
  chapterDescription: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.gray600,
    marginBottom: SPACING.sm,
    lineHeight: 18,
  },
  chapterDescriptionLocked: {
    color: COLORS.gray400,
  },
  chapterMeta: {
    flexDirection: 'row',
    gap: SPACING.md,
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
  metaTextLocked: {
    color: COLORS.gray400,
  },
  chapterProgressContainer: {
    marginTop: SPACING.sm,
  },
  chapterProgressBar: {
    height: 4,
    backgroundColor: COLORS.gray200,
    borderRadius: 2,
    overflow: 'hidden',
  },
  chapterProgressFill: {
    height: '100%',
    borderRadius: 2,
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