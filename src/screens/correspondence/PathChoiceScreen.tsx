import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONTS, SPACING, RADIUS } from '../../constants/theme';
import { Button, Card, AlertModal } from '../../components';
import { useCorrespondenceStore } from '../../store/correspondenceStore';
import { useAuthStore } from '../../store/authStore';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

interface PathChoiceScreenProps {
  navigation: any;
}

const PATH_OPTIONS = [
  {
    mode: 'bourse' as const,
    title: 'Obtenir une bourse',
    description:
      "Bénéficiez d'une aide financière pour votre formation. Vous pourrez soumettre votre demande de bourse depuis votre tableau de bord.",
    icon: 'gift-outline',
    features: [
      'Réduction sur les frais de formation',
      'Accompagnement personnalisé',
      'Formation présentielle & en ligne',
      'Demande de bourse depuis le Dashboard',
    ],
    badge: 'Aide financière',
    badgeIcon: 'star',
    badgeColor: '#F59E0B',
  },
  {
    mode: 'standard' as const,
    title: 'Parcours standard',
    description:
      'Accédez directement à la formation aux prix standard. Formation présentielle et en ligne incluse.',
    icon: 'rocket-outline',
    features: [
      'Accès immédiat à la formation',
      'Cours vidéo & présentiel',
      'Supports PDF & quiz interactifs',
      'Suivi de progression',
    ],
    badge: null,
    badgeIcon: null,
    badgeColor: null,
  },
];

export const PathChoiceScreen: React.FC<PathChoiceScreenProps> = ({ navigation }) => {
  const [selectedMode, setSelectedMode] = useState<'bourse' | 'standard' | null>(null);
  const { choosePath, isLoading } = useCorrespondenceStore();
  const { refreshProfile } = useAuthStore();

  const [alert, setAlert] = useState<{
    visible: boolean;
    type: 'success' | 'error';
    title: string;
    message: string;
  }>({ visible: false, type: 'error', title: '', message: '' });

  const navigateToRoadmap = () => {
    navigation.reset({
      index: 0,
      routes: [
        {
          name: 'MainTabs',
          state: {
            routes: [{ name: 'Roadmap' }],
            index: 0,
          },
        },
      ],
    });
  };

  const handleConfirm = async () => {
    if (!selectedMode) {
      setAlert({
        visible: true,
        type: 'error',
        title: 'Sélection requise',
        message: 'Veuillez choisir un mode de parcours.',
      });
      return;
    }

    try {
      // Les deux options enregistrent "presentiel" en backoffice (présentiel & en ligne)
      await choosePath('presentiel');
      await refreshProfile();

      setAlert({
        visible: true,
        type: 'success',
        title: 'Parcours configuré',
        message: 'Votre parcours a été enregistré avec succès !',
      });

      setTimeout(() => {
        navigateToRoadmap();
      }, 1500);
    } catch (error: any) {
      setAlert({
        visible: true,
        type: 'error',
        title: 'Erreur',
        message: error.message || 'Erreur lors du choix du parcours.',
      });
    }
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>Configuration en cours...</Text>
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.container}>
        <LinearGradient
          colors={[COLORS.primary, COLORS.primaryLight]}
          style={styles.header}
        >
          <View style={styles.headerIcon}>
            <Ionicons name="map-outline" size={40} color={COLORS.white} />
          </View>
          <Text style={styles.title}>Mode de Parcours</Text>
          <Text style={styles.subtitle}>
            Comment souhaitez-vous suivre votre formation ?
          </Text>
        </LinearGradient>

        <ScrollView
          style={styles.content}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {PATH_OPTIONS.map((option) => {
            const isSelected = selectedMode === option.mode;
            return (
              <TouchableOpacity
                key={option.mode}
                onPress={() => setSelectedMode(option.mode)}
                activeOpacity={0.7}
              >
                <Card
                  style={
                    isSelected
                      ? { ...styles.optionCard, ...styles.optionCardSelected }
                      : styles.optionCard
                  }
                >
                  <View style={styles.optionHeader}>
                    <View
                      style={[
                        styles.optionIcon,
                        isSelected && styles.optionIconSelected,
                      ]}
                    >
                      <Ionicons
                        name={option.icon as any}
                        size={28}
                        color={isSelected ? COLORS.white : COLORS.primary}
                      />
                    </View>
                    {option.badge && (
                      <View
                        style={[
                          styles.badgeContainer,
                          { backgroundColor: option.badgeColor! },
                        ]}
                      >
                        <Ionicons
                          name={option.badgeIcon as any}
                          size={12}
                          color={COLORS.white}
                        />
                        <Text style={styles.badgeText}>{option.badge}</Text>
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

                  <Text style={styles.optionTitle}>{option.title}</Text>
                  <Text style={styles.optionDescription}>{option.description}</Text>

                  <View style={styles.featuresContainer}>
                    {option.features.map((feature, i) => (
                      <View key={i} style={styles.featureItem}>
                        <Ionicons
                          name="checkmark-circle"
                          size={16}
                          color={isSelected ? COLORS.primary : COLORS.gray400}
                        />
                        <Text
                          style={[
                            styles.featureText,
                            isSelected && styles.featureTextSelected,
                          ]}
                        >
                          {feature}
                        </Text>
                      </View>
                    ))}
                  </View>
                </Card>
              </TouchableOpacity>
            );
          })}

          <View style={styles.infoBox}>
            <Ionicons name="information-circle" size={20} color={COLORS.info} />
            <Text style={styles.infoText}>
              Si vous choisissez la bourse, vous pourrez soumettre votre demande directement depuis votre tableau de bord après inscription.
            </Text>
          </View>

          <Button
            title="Continuer"
            onPress={handleConfirm}
            loading={isLoading}
            gradient
            disabled={!selectedMode}
            style={styles.confirmButton}
          />
        </ScrollView>

        <AlertModal
          visible={alert.visible}
          type={alert.type}
          title={alert.title}
          message={alert.message}
          onClose={() => {
            setAlert({ ...alert, visible: false });
            if (alert.type === 'success') {
              navigateToRoadmap();
            }
          }}
        />
      </SafeAreaView>
    </SafeAreaProvider>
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
    paddingTop: 20,
    paddingBottom: SPACING.xs,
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
    marginBottom: SPACING.sm,
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    padding: SPACING.lg,
    paddingBottom: SPACING.xxl,
  },
  optionCard: {
    marginBottom: SPACING.md,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  optionCardSelected: {
    borderColor: COLORS.primary,
    backgroundColor: `${COLORS.primary}05`,
  },
  optionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  optionIcon: {
    width: 50,
    height: 50,
    borderRadius: RADIUS.lg,
    backgroundColor: `${COLORS.primary}15`,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionIconSelected: {
    backgroundColor: COLORS.primary,
  },
  badgeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.full,
    marginLeft: SPACING.sm,
    gap: 4,
  },
  badgeText: {
    fontSize: FONTS.sizes.xs,
    fontWeight: 'bold',
    color: COLORS.white,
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
  optionTitle: {
    fontSize: FONTS.sizes.xl,
    fontWeight: 'bold',
    color: COLORS.black,
    marginBottom: SPACING.xs,
  },
  optionDescription: {
    fontSize: FONTS.sizes.md,
    color: COLORS.gray600,
    lineHeight: 20,
    marginBottom: SPACING.md,
  },
  featuresContainer: {
    gap: SPACING.sm,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  featureText: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.gray500,
  },
  featureTextSelected: {
    color: COLORS.primary,
    fontWeight: '600',
  },
  infoBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: `${COLORS.info}10`,
    padding: SPACING.md,
    borderRadius: RADIUS.lg,
    marginTop: SPACING.md,
    marginBottom: SPACING.lg,
    gap: SPACING.sm,
  },
  infoText: {
    flex: 1,
    fontSize: FONTS.sizes.sm,
    color: COLORS.info,
    lineHeight: 18,
  },
  confirmButton: {
    marginTop: SPACING.md,
  },
});