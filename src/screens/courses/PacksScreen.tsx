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
import { PackCard, Card } from '../../components';
import { useCourseStore } from '../../store/courseStore';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

interface PacksScreenProps {
  navigation: any;
}

export const PacksScreen: React.FC<PacksScreenProps> = ({ navigation }) => {
  const {
    categories,
    packs,
    recommendedPacks,
    isLoading,
    fetchCategories,
    fetchPacks,
    fetchRecommendedPacks,
    fetchMyPacks,
  } = useCourseStore();

  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [showRecommended, setShowRecommended] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      await fetchMyPacks();
      await Promise.all([
        fetchCategories(),
        fetchPacks(),
        fetchRecommendedPacks(),
      ]);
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

  const displayedPacks = showRecommended && recommendedPacks.length > 0 
    ? recommendedPacks 
    : packs;

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.container} edges={['left', 'right']}>
        <ScrollView
          style={styles.scrollView}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
        >
          {/* Header scrollable */}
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
            <Text style={styles.title}>Formations</Text>
            <Text style={styles.subtitle}>
              Découvrez nos packs de formation professionnelle
            </Text>
          </LinearGradient>

          {/* Toggle Recommandés / Tous */}
          {recommendedPacks.length > 0 && (
            <View style={styles.toggleContainer}>
              <TouchableOpacity
                style={[
                  styles.toggleButton,
                  showRecommended && styles.toggleButtonActive,
                ]}
                onPress={() => {
                  setShowRecommended(true);
                  setSelectedCategory(null);
                }}
              >
                <Ionicons 
                  name="star" 
                  size={18} 
                  color={showRecommended ? COLORS.white : COLORS.primary} 
                />
                <Text
                  style={[
                    styles.toggleText,
                    showRecommended && styles.toggleTextActive,
                  ]}
                >
                  Recommandés
                </Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[
                  styles.toggleButton,
                  !showRecommended && styles.toggleButtonActive,
                ]}
                onPress={() => {
                  setShowRecommended(false);
                  setSelectedCategory(null);
                }}
              >
                <Ionicons 
                  name="grid" 
                  size={18} 
                  color={!showRecommended ? COLORS.white : COLORS.primary} 
                />
                <Text
                  style={[
                    styles.toggleText,
                    !showRecommended && styles.toggleTextActive,
                  ]}
                >
                  Tous les packs
                </Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Categories - visible seulement si "Tous les packs" est sélectionné */}
          {!showRecommended && (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.categoriesContainer}
              contentContainerStyle={styles.categoriesContent}
            >
              <TouchableOpacity
                style={[
                  styles.categoryChip,
                  selectedCategory === null && styles.categoryChipActive,
                ]}
                onPress={() => handleCategorySelect(null)}
              >
                <Text
                  style={[
                    styles.categoryText,
                    selectedCategory === null && styles.categoryTextActive,
                  ]}
                >
                  Tous
                </Text>
              </TouchableOpacity>
              
              {Array.isArray(categories) && categories.map((category: any) => {
                const categoryName = category?.nom || 'Catégorie';
                const categoryId = category?.id ?? 0;

                return (
                  <TouchableOpacity
                    key={categoryId}
                    style={[
                      styles.categoryChip,
                      selectedCategory === categoryId && styles.categoryChipActive,
                    ]}
                    onPress={() => handleCategorySelect(categoryId)}
                  >
                    <Text
                      style={[
                        styles.categoryText,
                        selectedCategory === categoryId && styles.categoryTextActive,
                      ]}
                    >
                      {categoryName}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          )}

          {/* Loading Indicator */}
          {isLoading && !refreshing && (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color={COLORS.primary} />
            </View>
          )}

          {/* Section Title */}
          {!isLoading && displayedPacks.length > 0 && (
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                {showRecommended && (
                  <View style={styles.sectionTitleContainer}>
                    <Ionicons name="star" size={20} color={COLORS.secondary} />
                    <Text style={styles.sectionTitle}>Pour vous</Text>
                  </View>
                )}
                {!showRecommended && (
                  <Text style={styles.sectionTitle}>
                    {selectedCategory ? 'Formations de cette catégorie' : 'Toutes les formations'}
                  </Text>
                )}
                <Text style={styles.packCount}>{displayedPacks.length} formation(s)</Text>
              </View>

              {/* Packs List */}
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

          {/* Empty State */}
          {!isLoading && displayedPacks.length === 0 && (
            <Card style={styles.emptyCard}>
              <Ionicons name="school-outline" size={48} color={COLORS.gray300} />
              <Text style={styles.emptyText}>
                {showRecommended 
                  ? 'Aucune formation recommandée pour le moment' 
                  : 'Aucune formation disponible'}
              </Text>
              {showRecommended && (
                <TouchableOpacity
                  style={styles.exploreButton}
                  onPress={() => setShowRecommended(false)}
                >
                  <Text style={styles.exploreButtonText}>Explorer toutes les formations</Text>
                </TouchableOpacity>
              )}
            </Card>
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
  scrollView: {
    flex: 1,
  },
  header: {
    paddingTop: 50,
    paddingBottom: SPACING.xl,
    paddingHorizontal: SPACING.lg,
    borderBottomLeftRadius: RADIUS.xxl,
    borderBottomRightRadius: RADIUS.xxl,
  },
  backButton: {
    marginBottom: SPACING.md,
  },
  title: {
    fontSize: FONTS.sizes.xxl,
    fontWeight: 'bold',
    color: COLORS.white,
  },
  subtitle: {
    fontSize: FONTS.sizes.md,
    color: 'rgba(255,255,255,0.8)',
    marginTop: SPACING.xs,
  },
  toggleContainer: {
    flexDirection: 'row',
    marginHorizontal: SPACING.lg,
    marginTop: SPACING.lg,
    marginBottom: SPACING.md,
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.xl,
    padding: SPACING.xs,
    ...SHADOWS.small,
  },
  toggleButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    borderRadius: RADIUS.lg,
    gap: SPACING.xs,
  },
  toggleButtonActive: {
    backgroundColor: COLORS.primary,
  },
  toggleText: {
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
    color: COLORS.primary,
  },
  toggleTextActive: {
    color: COLORS.white,
  },
  loadingContainer: {
    padding: SPACING.xxl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoriesContainer: {
    maxHeight: 60,
  },
  categoriesContent: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    gap: SPACING.sm,
  },
  categoryChip: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.white,
    marginRight: SPACING.sm,
    ...SHADOWS.small,
  },
  categoryChipActive: {
    backgroundColor: COLORS.primary,
  },
  categoryText: {
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
    color: COLORS.gray600,
  },
  categoryTextActive: {
    color: COLORS.white,
  },
  section: {
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.xl,
  },
  sectionHeader: {
    marginBottom: SPACING.md,
  },
  sectionTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginBottom: SPACING.xs,
  },
  sectionTitle: {
    fontSize: FONTS.sizes.xl,
    fontWeight: 'bold',
    color: COLORS.black,
  },
  packCount: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.gray500,
    marginTop: SPACING.xs,
  },
  emptyCard: {
    alignItems: 'center',
    marginHorizontal: SPACING.lg,
    paddingVertical: SPACING.xxl,
  },
  emptyText: {
    fontSize: FONTS.sizes.lg,
    color: COLORS.gray400,
    marginTop: SPACING.md,
    textAlign: 'center',
  },
  exploreButton: {
    marginTop: SPACING.lg,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.lg,
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.lg,
  },
  exploreButtonText: {
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
    color: COLORS.white,
  },
});