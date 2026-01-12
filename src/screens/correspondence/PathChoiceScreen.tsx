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
    mode: 'en_ligne' as const,
    title: 'Formation en ligne',
    description: 'Suivez vos cours directement sur Elite 2.0 avec des vidéos, quiz et supports interactifs.',
    icon: 'laptop-outline',
    features: ['Cours vidéo', 'Quiz interactifs', 'Supports PDF', 'Suivi de progression'],
    recommended: true,
  },
  {
    mode: 'presentiel' as const,
    title: 'Formation en présentiel & en ligne',
    description: 'Rejoignez un centre de formation CFPAM pour une formation pratique sur place.',
    icon: 'school-outline',
    features: ['Cours pratiques', 'Encadrement direct', 'Ateliers', 'Networking'],
  },
  {
    mode: 'externe' as const,
    title: 'Parcours externe',
    description: 'Suivez la roadmap de manière indépendante avec vos propres ressources.',
    icon: 'compass-outline',
    features: ['Flexibilité totale', 'Auto-formation', 'Roadmap guidée', 'Rythme personnel'],
  },
];

export const PathChoiceScreen: React.FC<PathChoiceScreenProps> = ({ navigation }) => {
  const [selectedMode, setSelectedMode] = useState<'en_ligne' | 'presentiel' | 'externe' | null>(null);
  const { choosePath, isLoading } = useCorrespondenceStore();
  const { refreshProfile } = useAuthStore();

  const [alert, setAlert] = useState<{
    visible: boolean;
    type: 'success' | 'error';
    title: string;
    message: string;
  }>({ visible: false, type: 'error', title: '', message: '' });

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
      await choosePath(selectedMode);
      await refreshProfile();
      
      setAlert({
        visible: true,
        type: 'success',
        title: 'Parcours configuré',
        message: 'Votre mode de parcours a été enregistré avec succès !',
      });
      
      // Navigation vers l'application principale après succès
      setTimeout(() => {
        navigation.reset({
          index: 0,
          routes: [{ name: 'MainTabs' }], // ✅ Changé de 'Main' à 'MainTabs'
        });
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
                  {option.recommended && (
                    <View style={styles.recommendedBadge}>
                      <Ionicons name="star" size={12} color={COLORS.white} />
                      <Text style={styles.recommendedText}>Recommandé</Text>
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
            Vous pourrez postuler pour la bourse et bénéficier d'une réduction sur le coût de la formation après avoir choisi votre mode de parcours "presentiel & en ligne".
          </Text>
        </View>

        <Button
          title="Confirmer mon choix"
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
            navigation.reset({
              index: 0,
              routes: [{ name: 'MainTabs' }], // ✅ Changé de 'Main' à 'MainTabs'
            });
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
  recommendedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.secondary,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.full,
    marginLeft: SPACING.sm,
    gap: 4,
  },
  recommendedText: {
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