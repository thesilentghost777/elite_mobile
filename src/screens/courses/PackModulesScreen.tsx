import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../../constants/theme';
import { Card } from '../../components';
import { useCourseStore } from '../../store/courseStore';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

interface PackModulesScreenProps {
  navigation: any;
  route: any;
}

export const PackModulesScreen: React.FC<PackModulesScreenProps> = ({ navigation, route }) => {
  const { packId } = route.params;
  const { currentModules, fetchPackModules, isLoading } = useCourseStore();
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchPackModules(packId);
  }, [packId]);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchPackModules(packId);
    setRefreshing(false);
  };

  const getModuleIcon = (type: string) => {
    switch (type) {
      case 'theorique': return 'book';
      case 'pratique': return 'hammer';
      case 'projet': return 'construct';
      default: return 'document-text';
    }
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
        <Text style={styles.headerTitle}>Modules</Text>
        <View style={{ width: 24 }} />
      </LinearGradient>

      {isLoading && !refreshing ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      ) : (
        <ScrollView
          style={styles.content}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
        >
          {currentModules.map((module, index) => (
            <View key={module.id}>
              {/* En-tête du module */}
              <TouchableOpacity
                onPress={() => {
                  if (module.is_unlocked) {
                    navigation.navigate('ModuleChapters', { 
                      moduleId: module.id, 
                      moduleName: module.nom 
                    });
                  }
                }}
                disabled={!module.is_unlocked}
              >
                <Card style={[styles.moduleCard, !module.is_unlocked && styles.moduleCardLocked]}>
                  <View style={styles.moduleNumber}>
                    <Text style={styles.moduleNumberText}>{index + 1}</Text>
                  </View>
                  <View style={styles.moduleContent}>
                    <View style={styles.moduleHeader}>
                      <View style={[styles.moduleIcon, { backgroundColor: `${COLORS.primary}15` }]}>
                        <Ionicons 
                          name={getModuleIcon(module.type) as any} 
                          size={20} 
                          color={COLORS.primary} 
                        />
                      </View>
                      <View style={styles.moduleInfo}>
                        <Text style={styles.moduleName}>{module.nom}</Text>
                        <Text style={styles.moduleType}>{module.type}</Text>
                      </View>
                      {!module.is_unlocked ? (
                        <Ionicons name="lock-closed" size={20} color={COLORS.gray400} />
                      ) : (
                        <Ionicons name="chevron-forward" size={20} color={COLORS.gray400} />
                      )}
                    </View>
                    {module.description && (
                      <Text style={styles.moduleDescription} numberOfLines={2}>
                        {module.description}
                      </Text>
                    )}
                    <View style={styles.moduleStats}>
                      <View style={styles.statItem}>
                        <Ionicons name="book-outline" size={14} color={COLORS.gray500} />
                        <Text style={styles.statText}>
                          {module.chapters_count || 0} chapitres
                        </Text>
                      </View>
                      {module.is_unlocked && (
                        <View style={styles.statItem}>
                          <Ionicons name="checkmark-circle" size={14} color={COLORS.success} />
                          <Text style={styles.statText}>Déverrouillé</Text>
                        </View>
                      )}
                    </View>
                  </View>
                </Card>
              </TouchableOpacity>

              {/* ✅ Afficher les chapitres du module s'il est déverrouillé */}
              {module.is_unlocked && module.chapters && module.chapters.length > 0 && (
                <View style={styles.chaptersPreview}>
                  <Text style={styles.chaptersTitle}>Chapitres disponibles :</Text>
                  {module.chapters.map((chapter: any, chapterIndex: number) => (
                    <Card key={chapter.id} style={styles.chapterPreviewCard}>
                      <View style={[
                        styles.chapterDot,
                        chapter.is_unlocked ? styles.chapterDotUnlocked : styles.chapterDotLocked
                      ]} />
                      <View style={styles.chapterPreviewContent}>
                        <Text style={styles.chapterPreviewName} numberOfLines={1}>
                          {chapter.nom}
                        </Text>
                        <View style={styles.chapterPreviewMeta}>
                          <Text style={styles.chapterPreviewText}>
                            {chapter.lessons_count} leçons
                          </Text>
                          {chapter.completed_count > 0 && (
                            <Text style={styles.chapterPreviewProgress}>
                              • {chapter.completed_count}/{chapter.lessons_count} complétées
                            </Text>
                          )}
                        </View>
                      </View>
                      {chapter.is_unlocked ? (
                        <Ionicons name="checkmark-circle" size={20} color={COLORS.success} />
                      ) : (
                        <Ionicons name="lock-closed" size={16} color={COLORS.gray400} />
                      )}
                    </Card>
                  ))}
                </View>
              )}
            </View>
          ))}

          {currentModules.length === 0 && !isLoading && (
            <View style={styles.empty}>
              <Ionicons name="folder-open-outline" size={64} color={COLORS.gray300} />
              <Text style={styles.emptyText}>Aucun module disponible</Text>
            </View>
          )}
        </ScrollView>
      )}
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
    justifyContent: 'space-between',
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: SPACING.lg,
  },
  backButton: {
    padding: SPACING.xs,
  },
  headerTitle: {
    fontSize: FONTS.sizes.xl,
    fontWeight: 'bold',
    color: COLORS.white,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    flex: 1,
    padding: SPACING.lg,
  },
  moduleCard: {
    flexDirection: 'row',
    marginBottom: SPACING.sm,
    padding: 0,
    overflow: 'hidden',
  },
  moduleCardLocked: {
    opacity: 0.6,
  },
  moduleNumber: {
    width: 50,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  moduleNumberText: {
    fontSize: FONTS.sizes.xl,
    fontWeight: 'bold',
    color: COLORS.white,
  },
  moduleContent: {
    flex: 1,
    padding: SPACING.lg,
  },
  moduleHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  moduleIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  moduleInfo: {
    flex: 1,
  },
  moduleName: {
    fontSize: FONTS.sizes.lg,
    fontWeight: 'bold',
    color: COLORS.black,
  },
  moduleType: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.gray500,
    textTransform: 'capitalize',
  },
  moduleDescription: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.gray600,
    marginTop: SPACING.sm,
    lineHeight: 18,
  },
  moduleStats: {
    flexDirection: 'row',
    marginTop: SPACING.md,
    gap: SPACING.lg,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  statText: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.gray500,
  },
  chaptersPreview: {
    marginBottom: SPACING.lg,
    paddingHorizontal: SPACING.xs,
  },
  chaptersTitle: {
    fontSize: FONTS.sizes.sm,
    fontWeight: '600',
    color: COLORS.gray600,
    marginBottom: SPACING.sm,
    marginLeft: SPACING.sm,
  },
  chapterPreviewCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
    marginBottom: SPACING.xs,
    backgroundColor: COLORS.gray50,
  },
  chapterDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: SPACING.sm,
  },
  chapterDotUnlocked: {
    backgroundColor: COLORS.success,
  },
  chapterDotLocked: {
    backgroundColor: COLORS.gray400,
  },
  chapterPreviewContent: {
    flex: 1,
  },
  chapterPreviewName: {
    fontSize: FONTS.sizes.sm,
    fontWeight: '500',
    color: COLORS.black,
  },
  chapterPreviewMeta: {
    flexDirection: 'row',
    marginTop: 2,
  },
  chapterPreviewText: {
    fontSize: FONTS.sizes.xs,
    color: COLORS.gray500,
  },
  chapterPreviewProgress: {
    fontSize: FONTS.sizes.xs,
    color: COLORS.success,
    marginLeft: SPACING.xs,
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