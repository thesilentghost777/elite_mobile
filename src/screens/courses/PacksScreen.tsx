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
import { PackCard, Card } from '../../components';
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

interface PacksScreenProps {
  navigation: any;
}

export const PacksScreen: React.FC<PacksScreenProps> = ({ navigation }) => {
  const {
    categories, packs, recommendedPacks, isLoading,
    fetchCategories, fetchPacks, fetchRecommendedPacks, fetchMyPacks,
  } = useCourseStore();

  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [showRecommended, setShowRecommended] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    try {
      await fetchMyPacks();
      await Promise.all([fetchCategories(), fetchPacks(), fetchRecommendedPacks()]);
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const handleCategorySelect = async (categoryId: number | null) => {
    setSelectedCategory(categoryId);
    setShowRecommended(categoryId === null);
    try {
      if (categoryId) {
        await fetchPacks({ category_id: categoryId });
      } else {
        await fetchPacks();
      }
    } catch (error) {
      console.error('Error fetching packs:', error);
    }
  };

  const displayedPacks =
    showRecommended && recommendedPacks.length > 0 ? recommendedPacks : packs;

  return (
    <SafeAreaProvider>
      <StatusBar barStyle="light-content" />
      <SafeAreaView style={s.root} edges={['left', 'right']}>
        <ScrollView
          style={s.scrollView}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#4A90D9" />
          }
        >
          {/* ── HEADER ── */}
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

            <TouchableOpacity style={s.backButton} onPress={() => navigation.goBack()} activeOpacity={0.7}>
              <View style={s.backCircle}>
                <Ionicons name="arrow-back" size={18} color="#FFFFFF" />
              </View>
            </TouchableOpacity>

            <Text style={s.headerSuper}>Catalogue</Text>
            <Text style={s.headerTitle}>Formations</Text>
            <Text style={s.headerSub}>
              Découvrez nos packs de formation professionnelle
            </Text>

            <View style={s.headerStats}>
              <View style={s.headerStatPill}>
                <Ionicons name="school-outline" size={12} color="rgba(255,255,255,0.7)" />
                <Text style={s.headerStatText}>{displayedPacks.length} formation(s)</Text>
              </View>
            </View>
          </LinearGradient>

          {/* Liseré */}
          <View style={s.cardLine} />

          {/* ── WHITE CARD ── */}
          <View style={s.whiteCard}>

            {/* Toggle */}
            {recommendedPacks.length > 0 && (
              <View style={s.toggleWrap}>
                <TouchableOpacity
                  style={[s.toggleBtn, showRecommended && s.toggleBtnActive]}
                  onPress={() => { setShowRecommended(true); setSelectedCategory(null); }}
                  activeOpacity={0.8}
                >
                  {showRecommended
                    ? <LinearGradient colors={['#1A3A8F', '#2E6CB8']} style={s.toggleGradient}>
                        <Ionicons name="star" size={14} color="#FFFFFF" />
                        <Text style={s.toggleTextActive}>Recommandés</Text>
                      </LinearGradient>
                    : <>
                        <Ionicons name="star-outline" size={14} color="#4A90D9" />
                        <Text style={s.toggleText}>Recommandés</Text>
                      </>
                  }
                </TouchableOpacity>

                <TouchableOpacity
                  style={[s.toggleBtn, !showRecommended && s.toggleBtnActive]}
                  onPress={() => { setShowRecommended(false); setSelectedCategory(null); }}
                  activeOpacity={0.8}
                >
                  {!showRecommended
                    ? <LinearGradient colors={['#1A3A8F', '#2E6CB8']} style={s.toggleGradient}>
                        <Ionicons name="grid" size={14} color="#FFFFFF" />
                        <Text style={s.toggleTextActive}>Tous les packs</Text>
                      </LinearGradient>
                    : <>
                        <Ionicons name="grid-outline" size={14} color="#4A90D9" />
                        <Text style={s.toggleText}>Tous les packs</Text>
                      </>
                  }
                </TouchableOpacity>
              </View>
            )}

            {/* Categories */}
            {!showRecommended && (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={s.catsScroll}
                contentContainerStyle={s.catsContent}
              >
                <TouchableOpacity
                  style={[s.catChip, selectedCategory === null && s.catChipActive]}
                  onPress={() => handleCategorySelect(null)}
                  activeOpacity={0.7}
                >
                  {selectedCategory === null
                    ? <LinearGradient colors={['#1A3A8F', '#2E6CB8']} style={s.catGradient}>
                        <Text style={s.catTextActive}>Tous</Text>
                      </LinearGradient>
                    : <Text style={s.catText}>Tous</Text>
                  }
                </TouchableOpacity>

                {Array.isArray(categories) && categories.map((category: any) => {
                  const name = category?.nom || 'Catégorie';
                  const id = category?.id ?? 0;
                  const isActive = selectedCategory === id;
                  return (
                    <TouchableOpacity
                      key={id}
                      style={[s.catChip, isActive && s.catChipActive]}
                      onPress={() => handleCategorySelect(id)}
                      activeOpacity={0.7}
                    >
                      {isActive
                        ? <LinearGradient colors={['#1A3A8F', '#2E6CB8']} style={s.catGradient}>
                            <Text style={s.catTextActive}>{name}</Text>
                          </LinearGradient>
                        : <Text style={s.catText}>{name}</Text>
                      }
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            )}

            {/* Loading */}
            {isLoading && !refreshing && (
              <View style={s.loadingWrap}>
                <ActivityIndicator size="large" color="#1A3A8F" />
                <Text style={s.loadingText}>Chargement des formations...</Text>
              </View>
            )}

            {/* Section title */}
            {!isLoading && displayedPacks.length > 0 && (
              <View style={s.sectionHeader}>
                <View style={s.sectionTitleRow}>
                  {showRecommended && (
                    <View style={s.sectionIconBox}>
                      <Ionicons name="star" size={14} color="#F5A623" />
                    </View>
                  )}
                  <Text style={s.sectionTitle}>
                    {showRecommended
                      ? 'Pour vous'
                      : selectedCategory ? 'Catégorie sélectionnée' : 'Toutes les formations'}
                  </Text>
                </View>
                <View style={s.countBadge}>
                  <Text style={s.countText}>{displayedPacks.length}</Text>
                </View>
              </View>
            )}

            {/* Packs */}
            {!isLoading && displayedPacks.length > 0 && (
              <View style={s.packsList}>
                {displayedPacks.map((pack: any) => (
                  <PackCard
                    key={pack?.id ?? Math.random()}
                    pack={pack}
                    onPress={() => navigation.navigate('PackDetails', { packId: pack.id })}
                    recommended={showRecommended}
                  />
                ))}
              </View>
            )}

            {/* Empty */}
            {!isLoading && displayedPacks.length === 0 && (
              <View style={s.empty}>
                <View style={s.emptyIconBox}>
                  <Ionicons name="school-outline" size={40} color="#4A90D9" />
                </View>
                <Text style={s.emptyTitle}>
                  {showRecommended ? 'Aucune recommandation' : 'Aucune formation'}
                </Text>
                <Text style={s.emptyText}>
                  {showRecommended
                    ? 'Aucune formation recommandée pour le moment'
                    : 'Aucune formation disponible dans cette catégorie'}
                </Text>
                {showRecommended && (
                  <TouchableOpacity
                    style={s.exploreBtn}
                    onPress={() => setShowRecommended(false)}
                    activeOpacity={0.8}
                  >
                    <LinearGradient colors={['#1A3A8F', '#2E6CB8']} style={s.exploreBtnGradient}>
                      <Ionicons name="grid-outline" size={16} color="#FFFFFF" />
                      <Text style={s.exploreBtnText}>Explorer toutes les formations</Text>
                    </LinearGradient>
                  </TouchableOpacity>
                )}
              </View>
            )}

            <View style={{ height: 32 }} />
          </View>
        </ScrollView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
};

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#040D24' },
  scrollView: { flex: 1 },

  /* Header */
  header: {
    paddingTop: 10, paddingBottom: 28,
    paddingHorizontal: 22,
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
    position: 'absolute', top: 52, right: 24,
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
    letterSpacing: 0.3, marginBottom: 6, zIndex: 1,
  },
  headerSub: {
    fontSize: 13, color: 'rgba(255,255,255,0.50)',
    marginBottom: 16, zIndex: 1,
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

  /* White card */
  whiteCard: { flex: 1, backgroundColor: '#F4F8FF', paddingTop: 20 },

  /* Toggle */
  toggleWrap: {
    flexDirection: 'row', marginHorizontal: 20,
    marginBottom: 16, backgroundColor: '#FFFFFF',
    borderRadius: 14, padding: 4,
    shadowColor: '#1A3A8F', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08, shadowRadius: 8, elevation: 3,
  },
  toggleBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center',
    justifyContent: 'center', gap: 6,
    paddingVertical: 10, borderRadius: 10,
  },
  toggleBtnActive: {},
  toggleGradient: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'center', gap: 6,
    paddingVertical: 10, paddingHorizontal: 16, borderRadius: 10,
    width: '100%',
  },
  toggleText: { fontSize: 13, fontWeight: '600', color: '#4A90D9' },
  toggleTextActive: { fontSize: 13, fontWeight: '700', color: '#FFFFFF' },

  /* Categories */
  catsScroll: { maxHeight: 56, marginBottom: 8 },
  catsContent: {
    paddingHorizontal: 20, paddingVertical: 8, gap: 8, alignItems: 'center',
  },
  catChip: {
    borderRadius: 20, overflow: 'hidden',
    backgroundColor: '#FFFFFF',
    shadowColor: '#1A3A8F', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06, shadowRadius: 4, elevation: 2,
  },
  catChipActive: {},
  catGradient: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20 },
  catText: {
    fontSize: 13, fontWeight: '600', color: '#4A6FA8',
    paddingHorizontal: 16, paddingVertical: 8,
  },
  catTextActive: { fontSize: 13, fontWeight: '700', color: '#FFFFFF' },

  /* Loading */
  loadingWrap: {
    paddingVertical: 48, alignItems: 'center', justifyContent: 'center',
  },
  loadingText: { marginTop: 12, fontSize: 14, color: '#7FA5D0', fontWeight: '500' },

  /* Section header */
  sectionHeader: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 20, marginBottom: 12,
  },
  sectionTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  sectionIconBox: {
    width: 28, height: 28, borderRadius: 8,
    backgroundColor: 'rgba(245,166,35,0.15)',
    alignItems: 'center', justifyContent: 'center',
  },
  sectionTitle: { fontSize: 18, fontWeight: '800', color: '#0A1535' },
  countBadge: {
    backgroundColor: '#1A3A8F', borderRadius: 10,
    paddingHorizontal: 10, paddingVertical: 3,
  },
  countText: { fontSize: 12, fontWeight: '700', color: '#FFFFFF' },

  /* Packs */
  packsList: { paddingHorizontal: 20 },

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
  emptyText: {
    fontSize: 14, color: '#7FA5D0', textAlign: 'center', lineHeight: 20, marginBottom: 24,
  },
  exploreBtn: { borderRadius: 14, overflow: 'hidden' },
  exploreBtnGradient: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    paddingHorizontal: 24, paddingVertical: 14, borderRadius: 14,
  },
  exploreBtnText: { fontSize: 14, fontWeight: '700', color: '#FFFFFF' },
});