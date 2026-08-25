import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
  StatusBar,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../../constants/theme';
import { Card } from '../../components';
import { useCourseStore } from '../../store/courseStore';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

const { width: W, height: H } = Dimensions.get('window');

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

  const getModuleColor = (type: string) => {
    switch (type) {
      case 'theorique': return '#4A90D9';
      case 'pratique': return '#F5A623';
      case 'projet': return '#7B68EE';
      default: return '#2E6CB8';
    }
  };

  return (
    <SafeAreaProvider>
      <StatusBar barStyle="light-content" />
      <SafeAreaView style={s.root}>
        {/* HEADER */}
        <LinearGradient
          colors={['#040D24', '#0A1535', '#0D2060', '#1A3A8F']}
          start={{ x: 0.5, y: 1 }}
          end={{ x: 0.5, y: 0 }}
          style={s.header}
        >
          <View style={s.diagLeft} />
          <View style={s.diagRight} />
          <View style={s.centerGlow} />

          {/* Africa watermark */}
          <View style={s.africaWrap} pointerEvents="none">
            {AFRICA_DOTS.map(([col, row], i) => (
              <View key={i} style={[s.africaDot, { left: col * 10 + 10, top: row * 9 }]} />
            ))}
          </View>

          <TouchableOpacity style={s.backButton} onPress={() => navigation.goBack()} activeOpacity={0.7}>
            <View style={s.backCircle}>
              <Ionicons name="arrow-back" size={18} color="#FFFFFF" />
            </View>
          </TouchableOpacity>

          <Text style={s.headerSuper}>Formation</Text>
          <Text style={s.headerTitle}>Modules</Text>

          <View style={s.headerStats}>
            <View style={s.headerStatPill}>
              <Ionicons name="layers-outline" size={12} color="rgba(255,255,255,0.7)" />
              <Text style={s.headerStatText}>{currentModules.length} modules</Text>
            </View>
          </View>
        </LinearGradient>

        {/* Liseré */}
        <View style={s.cardLine} />

        {isLoading && !refreshing ? (
          <View style={s.loadingContainer}>
            <ActivityIndicator size="large" color="#4A90D9" />
            <Text style={s.loadingText}>Chargement des modules...</Text>
          </View>
        ) : (
          <ScrollView
            style={s.content}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                tintColor="#4A90D9"
              />
            }
          >
            {currentModules.map((module, index) => {
              const color = getModuleColor(module.type);
              const totalLessons = module.lessons_count ?? 0;
              const completedLessons = module.completed_count ?? 0;
              const isCompleted = module.is_completed;
              const isUnlocked = module.is_unlocked;

              return (
                <View key={module.id}>
                  <TouchableOpacity
                    onPress={() => {
                      if (isUnlocked) {
                        navigation.navigate('ChapterLessons', {
                          chapterId: module.id,
                          chapterName: module.nom,
                          moduleId: module.id,
                          moduleName: module.nom,
                          hasQuiz: module.has_quiz,
                        });
                      }
                    }}
                    disabled={!isUnlocked}
                    activeOpacity={0.75}
                  >
                    <View style={[s.moduleCard, !isUnlocked && s.moduleCardLocked]}>
                      {/* Left accent bar */}
                      <View style={[s.moduleAccent, { backgroundColor: isCompleted ? '#22C55E' : color }]} />

                      {/* Number badge */}
                      <View style={[s.numberBadge, { backgroundColor: isCompleted ? 'rgba(34,197,94,0.15)' : `${color}20`, borderColor: isCompleted ? '#22C55E' : `${color}40` }]}>
                        {isCompleted ? (
                          <Ionicons name="checkmark" size={20} color="#22C55E" />
                        ) : (
                          <Text style={[s.numberText, { color }]}>{index + 1}</Text>
                        )}
                      </View>

                      <View style={s.moduleBody}>
                        <View style={s.moduleTop}>
                          <View style={[s.moduleIconBox, { backgroundColor: `${color}18` }]}>
                            <Ionicons name={getModuleIcon(module.type) as any} size={18} color={color} />
                          </View>
                          <View style={s.moduleInfo}>
                            <Text style={s.moduleName} numberOfLines={1}>{module.nom}</Text>
                            <View style={{ flexDirection: 'row', gap: 6, alignItems: 'center' }}>
                              <View style={[s.typeBadge, { backgroundColor: `${color}15` }]}>
                                <Text style={[s.typeText, { color }]}>{module.type}</Text>
                              </View>
                              {isCompleted && (
                                <View style={[s.typeBadge, { backgroundColor: 'rgba(34,197,94,0.15)' }]}>
                                  <Text style={[s.typeText, { color: '#16A34A', fontWeight: '800' }]}>Validé ✓</Text>
                                </View>
                              )}
                            </View>
                          </View>
                          {!isUnlocked ? (
                            <View style={s.lockBox}>
                              <Ionicons name="lock-closed" size={14} color="#7FA5D0" />
                            </View>
                          ) : (
                            <View style={s.chevronBox}>
                              <Ionicons name="chevron-forward" size={16} color="#4A90D9" />
                            </View>
                          )}
                        </View>

                        {module.description ? (
                          <Text style={s.moduleDescription} numberOfLines={2}>
                            {module.description}
                          </Text>
                        ) : null}

                        <View style={s.moduleFooter}>
                          <View style={s.footerItem}>
                            <Ionicons name="book-outline" size={12} color="#7FA5D0" />
                            <Text style={s.footerText}>
                              {totalLessons} cours / leçon{totalLessons > 1 ? 's' : ''}
                            </Text>
                          </View>

                          {module.has_quiz ? (
                            <View style={s.footerItem}>
                              <Ionicons
                                name={module.quiz_passed ? 'trophy' : 'help-circle-outline'}
                                size={12}
                                color={module.quiz_passed ? '#22C55E' : '#F5A623'}
                              />
                              <Text style={[s.footerText, { color: module.quiz_passed ? '#16A34A' : '#F5A623', fontWeight: '700' }]}>
                                {module.quiz_passed ? 'Quiz validé' : 'Quiz de fin'}
                              </Text>
                            </View>
                          ) : (
                            <View style={s.footerItem}>
                              <Ionicons name="flash-outline" size={12} color="#3B82F6" />
                              <Text style={[s.footerText, { color: '#2563EB', fontWeight: '600' }]}>
                                Validation sans quiz
                              </Text>
                            </View>
                          )}

                          {isUnlocked && (
                            <View style={[s.unlockedBadge, isCompleted && { backgroundColor: 'rgba(34,197,94,0.15)' }]}>
                              <Ionicons
                                name={isCompleted ? 'checkmark-circle' : 'time-outline'}
                                size={12}
                                color={isCompleted ? '#22C55E' : '#3B82F6'}
                              />
                              <Text style={[s.unlockedText, isCompleted && { color: '#16A34A' }]}>
                                {isCompleted ? 'Terminé' : `${completedLessons}/${totalLessons}`}
                              </Text>
                            </View>
                          )}
                        </View>
                      </View>
                    </View>
                  </TouchableOpacity>
                </View>
              );
            })}

            {currentModules.length === 0 && !isLoading && (
              <View style={s.empty}>
                <View style={s.emptyIconBox}>
                  <Ionicons name="folder-open-outline" size={40} color="#4A90D9" />
                </View>
                <Text style={s.emptyTitle}>Aucun module</Text>
                <Text style={s.emptyText}>Les modules de ce pack ne sont pas encore disponibles</Text>
              </View>
            )}

            <View style={{ height: 32 }} />
          </ScrollView>
        )}
      </SafeAreaView>
    </SafeAreaProvider>
  );
};

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#040D24' },

  /* Header */
  header: {
    paddingTop: 20, paddingBottom: 28,
    paddingHorizontal: 24,
    position: 'relative', overflow: 'hidden',
  },
  diagLeft: {
    position: 'absolute', top: 0, left: -80,
    width: W * 0.55, height: H * 0.35,
    backgroundColor: 'rgba(46,108,184,0.12)',
    transform: [{ skewX: '18deg' }], zIndex: 0,
  },
  diagRight: {
    position: 'absolute', top: 0, right: -80,
    width: W * 0.55, height: H * 0.35,
    backgroundColor: 'rgba(46,108,184,0.12)',
    transform: [{ skewX: '-18deg' }], zIndex: 0,
  },
  centerGlow: {
    position: 'absolute', top: 0, left: W / 2 - 100,
    width: 200, height: 200, borderRadius: 100,
    backgroundColor: 'rgba(74,144,217,0.07)', zIndex: 0,
  },
  africaWrap: {
    position: 'absolute', top: 16, right: 24,
    width: 100, height: 100, opacity: 0.07, zIndex: 0,
  },
  africaDot: {
    position: 'absolute', width: 4, height: 4,
    borderRadius: 2, backgroundColor: '#FFFFFF',
  },
  backButton: { alignSelf: 'flex-start', marginBottom: 16, zIndex: 2 },
  backCircle: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.10)',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center', justifyContent: 'center',
  },
  headerSuper: {
    fontSize: 11, fontWeight: '600', color: 'rgba(255,255,255,0.45)',
    letterSpacing: 1.5, textTransform: 'uppercase', marginBottom: 4, zIndex: 1,
  },
  headerTitle: {
    fontSize: 28, fontWeight: '800', color: '#FFFFFF',
    letterSpacing: 0.3, marginBottom: 12, zIndex: 1,
  },
  headerStats: { flexDirection: 'row', zIndex: 1 },
  headerStatPill: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    backgroundColor: 'rgba(255,255,255,0.09)',
    paddingHorizontal: 12, paddingVertical: 5,
    borderRadius: 20, borderWidth: 1, borderColor: 'rgba(255,255,255,0.14)',
  },
  headerStatText: { fontSize: 12, fontWeight: '600', color: 'rgba(255,255,255,0.80)' },

  /* Liseré */
  cardLine: { height: 3, backgroundColor: '#2E6CB8' },

  /* Loading */
  loadingContainer: {
    flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F4F8FF',
  },
  loadingText: { marginTop: 12, fontSize: 14, color: '#7FA5D0', fontWeight: '500' },

  /* Content */
  content: { flex: 1, backgroundColor: '#F4F8FF', paddingHorizontal: 16, paddingTop: 16 },

  /* Module card */
  moduleCard: {
    flexDirection: 'row', alignItems: 'stretch',
    backgroundColor: '#FFFFFF', borderRadius: 16,
    marginBottom: 12, overflow: 'hidden',
    shadowColor: '#1A3A8F', shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.10, shadowRadius: 8, elevation: 4,
  },
  moduleCardLocked: { opacity: 0.55 },
  moduleAccent: { width: 4, borderRadius: 0 },
  numberBadge: {
    width: 44, alignItems: 'center', justifyContent: 'center',
    borderRightWidth: 1,
  },
  numberText: { fontSize: 18, fontWeight: '800' },
  moduleBody: { flex: 1, padding: 14 },
  moduleTop: { flexDirection: 'row', alignItems: 'center' },
  moduleIconBox: {
    width: 38, height: 38, borderRadius: 10,
    alignItems: 'center', justifyContent: 'center', marginRight: 10,
  },
  moduleInfo: { flex: 1 },
  moduleName: { fontSize: 15, fontWeight: '700', color: '#0A1535', marginBottom: 4 },
  typeBadge: {
    alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6,
  },
  typeText: { fontSize: 10, fontWeight: '700', textTransform: 'capitalize' },
  lockBox: {
    width: 30, height: 30, borderRadius: 8,
    backgroundColor: '#F0F5FF', alignItems: 'center', justifyContent: 'center',
  },
  chevronBox: {
    width: 30, height: 30, borderRadius: 8,
    backgroundColor: 'rgba(74,144,217,0.10)', alignItems: 'center', justifyContent: 'center',
  },
  moduleDescription: {
    fontSize: 12, color: '#7FA5D0', marginTop: 8, lineHeight: 18,
  },
  moduleFooter: {
    flexDirection: 'row', alignItems: 'center', marginTop: 10,
    justifyContent: 'space-between',
  },
  footerItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  footerText: { fontSize: 12, color: '#7FA5D0', fontWeight: '500' },
  unlockedBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: 'rgba(52,211,153,0.12)',
    paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8,
  },
  unlockedText: { fontSize: 11, fontWeight: '700', color: '#34D399' },

  /* Chapters */
  chaptersWrap: {
    flexDirection: 'row', marginBottom: 14, paddingLeft: 14,
  },
  chaptersConnector: {
    width: 2, backgroundColor: '#D4E3F5', borderRadius: 1,
    marginRight: 14, marginTop: 0, marginBottom: 0,
  },
  chaptersInner: { flex: 1 },
  chaptersTitle: {
    fontSize: 11, fontWeight: '700', color: '#4A6FA8',
    textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8,
  },
  chapterRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#FFFFFF', borderRadius: 12,
    padding: 12, marginBottom: 6,
    shadowColor: '#1A3A8F', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06, shadowRadius: 4, elevation: 2,
  },
  chapterDot: {
    width: 8, height: 8, borderRadius: 4, marginRight: 10,
  },
  chapterDotOn: { backgroundColor: '#34D399' },
  chapterDotOff: { backgroundColor: '#CBD5E1' },
  chapterInfo: { flex: 1 },
  chapterName: { fontSize: 13, fontWeight: '600', color: '#0A1535' },
  chapterMeta: { flexDirection: 'row', marginTop: 2 },
  chapterMetaText: { fontSize: 11, color: '#7FA5D0' },
  chapterProgress: { fontSize: 11, color: '#34D399', marginLeft: 4 },

  /* Empty */
  empty: {
    alignItems: 'center', paddingVertical: 60, paddingHorizontal: 32,
  },
  emptyIconBox: {
    width: 80, height: 80, borderRadius: 24,
    backgroundColor: 'rgba(74,144,217,0.10)',
    alignItems: 'center', justifyContent: 'center', marginBottom: 20,
  },
  emptyTitle: { fontSize: 18, fontWeight: '800', color: '#1A3A8F', marginBottom: 8 },
  emptyText: { fontSize: 14, color: '#7FA5D0', textAlign: 'center', lineHeight: 20 },
});