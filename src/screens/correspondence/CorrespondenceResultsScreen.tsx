import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONTS, SPACING, RADIUS } from '../../constants/theme';
import { Button, Card, AlertModal } from '../../components';
import { useCorrespondenceStore } from '../../store/correspondenceStore';
import { useAuthStore } from '../../store/authStore';

interface ResultsScreenProps {
  navigation: any;
}

export const CorrespondenceResultsScreen: React.FC<ResultsScreenProps> = ({ navigation }) => {
  const {
    results,
    allProfiles,
    isLoading,
    fetchResults,
    chooseProfile,
  } = useCorrespondenceStore();
  const { refreshProfile } = useAuthStore();
  const [selectedProfileId, setSelectedProfileId] = useState<number | null>(null);
  const [showAllProfiles, setShowAllProfiles] = useState(false);
  const [alert, setAlert] = useState<{
    visible: boolean;
    type: 'success' | 'error';
    title: string;
    message: string;
  }>({ visible: false, type: 'error', title: '', message: '' });

  useEffect(() => {
    fetchResults();
  }, []);

  const handleSelectProfile = async () => {
    if (!selectedProfileId) {
      setAlert({
        visible: true,
        type: 'error',
        title: 'Sélection requise',
        message: 'Veuillez sélectionner un profil.',
      });
      return;
    }

    try {
      await chooseProfile(selectedProfileId);
      await refreshProfile();
      navigation.replace('PathChoice'); // ✅ CORRECTION ICI - changé de 'PathChoiceScreen' à 'PathChoice'
    } catch (error: any) {
      setAlert({
        visible: true,
        type: 'error',
        title: 'Erreur',
        message: error.message || 'Erreur lors de la sélection.',
      });
    }
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>Analyse de vos réponses...</Text>
      </View>
    );
  }

  // Gestion correcte des profils affichés
  const displayProfiles = showAllProfiles ? allProfiles : results;

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={[COLORS.primary, COLORS.primaryLight, COLORS.secondary]}
        style={styles.header}
      >
        <View style={styles.headerIcon}>
          <Ionicons name="analytics" size={40} color={COLORS.white} />
        </View>
        <Text style={styles.title}>Vos Profils Idéaux</Text>
        <Text style={styles.subtitle}>
          Basé sur vos réponses, voici les métiers qui vous correspondent le mieux
        </Text>
      </LinearGradient>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Toggle */}
        <View style={styles.toggleContainer}>
          <TouchableOpacity
            style={[
              styles.toggleButton,
              !showAllProfiles && styles.toggleButtonActive,
            ]}
            onPress={() => setShowAllProfiles(false)}
          >
            <Ionicons
              name="star"
              size={18}
              color={!showAllProfiles ? COLORS.white : COLORS.primary}
            />
            <Text
              style={[
                styles.toggleText,
                !showAllProfiles && styles.toggleTextActive,
              ]}
            >
              Recommandés ({results.length})
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.toggleButton,
              showAllProfiles && styles.toggleButtonActive,
            ]}
            onPress={() => setShowAllProfiles(true)}
          >
            <Ionicons
              name="list"
              size={18}
              color={showAllProfiles ? COLORS.white : COLORS.primary}
            />
            <Text
              style={[
                styles.toggleText,
                showAllProfiles && styles.toggleTextActive,
              ]}
            >
              Tous les profils ({allProfiles.length})
            </Text>
          </TouchableOpacity>
        </View>

        {/* Profiles */}
        {displayProfiles.map((item, index) => {
          // Vérifier si c'est un ProfileResult ou un CareerProfile
          const profile = 'profile' in item ? item.profile : item;
          const score = 'score' in item && typeof item.score === 'number' ? item.score : null;
          const rank = 'rank' in item && typeof item.rank === 'number' ? item.rank : null;
          const isSelected = selectedProfileId === profile.id;

          return (
            <TouchableOpacity
              key={profile.id}
              onPress={() => setSelectedProfileId(profile.id)}
            >
              <Card
                style={[
                  styles.profileCard,
                  isSelected && styles.profileCardSelected,
                ]}
              >
                <View style={styles.profileHeader}>
                  {!showAllProfiles && rank !== null && (
                    <View style={styles.rankBadge}>
                      <Text style={styles.rankText}>#{rank}</Text>
                    </View>
                  )}
                  {score !== null && (
                    <View style={styles.scoreBadge}>
                      <Ionicons name="trending-up" size={14} color={COLORS.secondary} />
                      <Text style={styles.scoreText}>{score.toFixed(0)}%</Text>
                    </View>
                  )}
                  <View
                    style={[
                      styles.selectIndicator,
                      isSelected && styles.selectIndicatorSelected,
                    ]}
                  >
                    {isSelected && (
                      <Ionicons name="checkmark" size={16} color={COLORS.white} />
                    )}
                  </View>
                </View>

                <Text style={styles.profileName}>{profile.nom}</Text>
                <View style={styles.profileMeta}>
                  <View style={styles.metaItem}>
                    <Ionicons name="folder" size={14} color={COLORS.gray400} />
                    <Text style={styles.metaText}>{profile.secteur}</Text>
                  </View>
                  <View style={styles.metaItem}>
                    <Ionicons name="school" size={14} color={COLORS.gray400} />
                    <Text style={styles.metaText}>{profile.niveau_minimum}</Text>
                  </View>
                  {profile.is_cfpam && (
                    <View style={[styles.metaItem, styles.cfpamBadge]}>
                      <Ionicons name="shield-checkmark" size={14} color={COLORS.success} />
                      <Text style={[styles.metaText, { color: COLORS.success }]}>CFPAM</Text>
                    </View>
                  )}
                </View>

                {profile.description && (
                  <Text style={styles.profileDescription} numberOfLines={3}>
                    {profile.description}
                  </Text>
                )}

                {profile.debouches && profile.debouches.length > 0 && (
                  <View style={styles.debouchesContainer}>
                    <Text style={styles.debouchesTitle}>Débouchés:</Text>
                    {profile.debouches.slice(0, 3).map((debouche: string, i: number) => (
                      <View key={`${profile.id}-debouche-${i}-${debouche}`} style={styles.deboucheBadge}>
                        <Text style={styles.deboucheText}>{debouche}</Text>
                      </View>
                    ))}
                    {profile.debouches.length > 3 && (
                      <Text style={styles.moreText}>
                        +{profile.debouches.length - 3} autres
                      </Text>
                    )}
                  </View>
                )}
              </Card>
            </TouchableOpacity>
          );
        })}

        {displayProfiles.length === 0 && (
          <View style={styles.emptyContainer}>
            <Ionicons name="search-outline" size={60} color={COLORS.gray300} />
            <Text style={styles.emptyText}>Aucun profil disponible</Text>
          </View>
        )}

        {/* Action Button */}
        <View style={styles.actionContainer}>
          <Button
            title="Choisir ce profil"
            onPress={handleSelectProfile}
            loading={isLoading}
            gradient
            disabled={!selectedProfileId}
            style={styles.actionButton}
          />
          <Text style={styles.hint}>
            Vous pourrez consulter la roadmap de ce profil
          </Text>
        </View>
      </ScrollView>

      <AlertModal
        visible={alert.visible}
        type={alert.type}
        title={alert.title}
        message={alert.message}
        onClose={() => setAlert({ ...alert, visible: false })}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.background,
  },
  loadingText: {
    marginTop: SPACING.lg,
    fontSize: FONTS.sizes.lg,
    color: COLORS.gray500,
  },
  header: {
    paddingTop: 60,
    paddingBottom: SPACING.xl,
    paddingHorizontal: SPACING.lg,
    alignItems: 'center',
    borderBottomLeftRadius: RADIUS.xxl,
    borderBottomRightRadius: RADIUS.xxl,
  },
  headerIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.lg,
  },
  title: {
    fontSize: FONTS.sizes.xxl,
    fontWeight: 'bold',
    color: COLORS.white,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: FONTS.sizes.md,
    color: 'rgba(255,255,255,0.8)',
    textAlign: 'center',
    marginTop: SPACING.sm,
  },
  content: {
    flex: 1,
    padding: SPACING.lg,
  },
  toggleContainer: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    padding: SPACING.xs,
    marginBottom: SPACING.lg,
  },
  toggleButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.md,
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
  profileCard: {
    marginBottom: SPACING.md,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  profileCardSelected: {
    borderColor: COLORS.primary,
    backgroundColor: `${COLORS.primary}05`,
  },
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  rankBadge: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.full,
    marginRight: SPACING.sm,
  },
  rankText: {
    fontSize: FONTS.sizes.sm,
    fontWeight: 'bold',
    color: COLORS.white,
  },
  scoreBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: `${COLORS.secondary}15`,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.full,
    gap: SPACING.xs,
  },
  scoreText: {
    fontSize: FONTS.sizes.sm,
    fontWeight: 'bold',
    color: COLORS.secondary,
  },
  selectIndicator: {
    marginLeft: 'auto',
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: COLORS.gray300,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectIndicatorSelected: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  profileName: {
    fontSize: FONTS.sizes.xl,
    fontWeight: 'bold',
    color: COLORS.black,
    marginBottom: SPACING.sm,
  },
  profileMeta: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.md,
    marginBottom: SPACING.sm,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  cfpamBadge: {
    backgroundColor: `${COLORS.success}10`,
    paddingHorizontal: SPACING.xs,
    paddingVertical: 2,
    borderRadius: RADIUS.sm,
  },
  metaText: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.gray500,
  },
  profileDescription: {
    fontSize: FONTS.sizes.md,
    color: COLORS.gray600,
    lineHeight: 20,
    marginBottom: SPACING.sm,
  },
  debouchesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.xs,
    marginTop: SPACING.sm,
    alignItems: 'center',
  },
  debouchesTitle: {
    fontSize: FONTS.sizes.sm,
    fontWeight: '600',
    color: COLORS.gray700,
    marginRight: SPACING.xs,
  },
  deboucheBadge: {
    backgroundColor: COLORS.gray100,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.full,
  },
  deboucheText: {
    fontSize: FONTS.sizes.xs,
    color: COLORS.gray600,
  },
  moreText: {
    fontSize: FONTS.sizes.xs,
    color: COLORS.gray400,
    fontStyle: 'italic',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.xxl * 2,
  },
  emptyText: {
    fontSize: FONTS.sizes.lg,
    color: COLORS.gray400,
    marginTop: SPACING.md,
  },
  actionContainer: {
    marginTop: SPACING.lg,
    marginBottom: SPACING.xxl,
    alignItems: 'center',
  },
  actionButton: {
    width: '100%',
  },
  hint: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.gray400,
    marginTop: SPACING.sm,
    textAlign: 'center',
  },
});