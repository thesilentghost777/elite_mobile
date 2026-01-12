// ============================================
// screens/library/LibraryScreen.tsx
// ============================================
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Dimensions,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../../constants/theme';
import { LinearGradient } from 'expo-linear-gradient';

const { width } = Dimensions.get('window');

export const LibraryScreen = () => {
  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.container} edges={['top']}>
        <ScrollView 
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Header avec gradient */}
          <LinearGradient
            colors={[COLORS.primary + '10', 'transparent']}
            style={styles.headerGradient}
          />

          <View style={styles.content}>
            {/* Icône principale avec animation visuelle */}
            <View style={styles.iconWrapper}>
              <View style={styles.iconRing} />
              <View style={styles.iconContainer}>
                <Ionicons
                  name="construct-outline"
                  size={64}
                  color={COLORS.primary}
                />
              </View>
            </View>

            {/* Badge "Bientôt" */}
            <View style={styles.badge}>
              <Ionicons name="time-outline" size={14} color={COLORS.primary} />
              <Text style={styles.badgeText}>Bientôt disponible</Text>
            </View>

            {/* Titre */}
            <Text style={styles.title}>Bibliothèque & Forum</Text>

            {/* Message principal */}
            <Text style={styles.message}>
              Nous préparons un espace unique pour vous permettre d'accéder à des ressources exclusives et d'échanger avec la communauté Elite.
            </Text>

            {/* Card avec les features à venir */}
            <View style={styles.featuresCard}>
              <Text style={styles.featuresTitle}>Fonctionnalités à venir</Text>
              
              <FeatureItem
                icon="library-outline"
                text="Bibliothèque de ressources"
                description="Accédez à du contenu premium"
              />
              <FeatureItem
                icon="chatbubbles-outline"
                text="Forum de discussion"
                description="Échangez avec la communauté"
              />
              <FeatureItem
                icon="people-outline"
                text="Communauté Elite"
                description="Connectez-vous avec d'autres membres"
              />
              <FeatureItem
                icon="ribbon-outline"
                text="Contenu exclusif"
                description="Profitez d'avantages uniques"
              />
            </View>

            {/* Message d'encouragement */}
            <View style={styles.footerCard}>
              <Ionicons name="notifications-outline" size={24} color={COLORS.secondary} />
              <Text style={styles.footerText}>
                Vous serez notifié dès le lancement de cette fonctionnalité
              </Text>
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
};

const FeatureItem = ({ 
  icon, 
  text, 
  description 
}: { 
  icon: any; 
  text: string;
  description: string;
}) => (
  <View style={styles.featureItem}>
    <View style={styles.featureIconContainer}>
      <Ionicons name={icon} size={26} color={COLORS.primary} />
    </View>
    <View style={styles.featureTextContainer}>
      <Text style={styles.featureText}>{text}</Text>
      <Text style={styles.featureDescription}>{description}</Text>
    </View>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    flexGrow: 1,
  },
  headerGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 200,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.xl,
    paddingBottom: SPACING.xxl,
  },
  iconWrapper: {
    position: 'relative',
    marginBottom: SPACING.lg,
  },
  iconRing: {
    position: 'absolute',
    width: 140,
    height: 140,
    borderRadius: RADIUS.full,
    borderWidth: 2,
    borderColor: COLORS.primary + '20',
    borderStyle: 'dashed',
  },
  iconContainer: {
    width: 120,
    height: 120,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.white,
    justifyContent: 'center',
    alignItems: 'center',
    margin: 10,
    ...SHADOWS.large,
    elevation: 8,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary + '15',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.full,
    marginBottom: SPACING.md,
    gap: SPACING.xs,
  },
  badgeText: {
    fontSize: FONTS.sizes.sm,
    fontWeight: '600',
    color: COLORS.primary,
    letterSpacing: 0.5,
  },
  title: {
    fontSize: FONTS.sizes.xxxl,
    fontWeight: '800',
    color: COLORS.primary,
    marginBottom: SPACING.md,
    textAlign: 'center',
    letterSpacing: -0.5,
  },
  message: {
    fontSize: FONTS.sizes.md,
    color: COLORS.gray600,
    textAlign: 'center',
    marginBottom: SPACING.xxl,
    paddingHorizontal: SPACING.md,
    lineHeight: FONTS.sizes.md * 1.6,
  },
  featuresCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.xl,
    padding: SPACING.xl,
    width: '100%',
    marginBottom: SPACING.lg,
    ...SHADOWS.medium,
    elevation: 4,
  },
  featuresTitle: {
    fontSize: FONTS.sizes.lg,
    fontWeight: '700',
    color: COLORS.gray800,
    marginBottom: SPACING.lg,
    letterSpacing: -0.3,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray200,
    gap: SPACING.md,
  },
  featureIconContainer: {
    width: 48,
    height: 48,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.primary + '10',
    justifyContent: 'center',
    alignItems: 'center',
  },
  featureTextContainer: {
    flex: 1,
  },
  featureText: {
    fontSize: FONTS.sizes.md,
    color: COLORS.gray800,
    fontWeight: '600',
    marginBottom: 2,
  },
  featureDescription: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.gray500,
    lineHeight: FONTS.sizes.sm * 1.4,
  },
  footerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.secondary + '10',
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    width: '100%',
    gap: SPACING.md,
  },
  footerText: {
    flex: 1,
    fontSize: FONTS.sizes.sm,
    color: COLORS.gray700,
    fontWeight: '500',
    lineHeight: FONTS.sizes.sm * 1.5,
  },
});