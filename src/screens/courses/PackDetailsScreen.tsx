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
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../../constants/theme';
import { Button, Card, AlertModal } from '../../components';
import { useCourseStore } from '../../store/courseStore';
import { useWalletStore } from '../../store/walletStore';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

interface PackDetailsScreenProps {
  navigation: any;
  route: any;
}

export const PackDetailsScreen: React.FC<PackDetailsScreenProps> = ({ navigation, route }) => {
  const { packId } = route.params;
  const { currentPack, isLoading, fetchPackDetails, purchasePack } = useCourseStore();
  const { balance, fetchBalance } = useWalletStore();
  const [purchasing, setPurchasing] = useState(false);

  const [alert, setAlert] = useState<{
    visible: boolean;
    type: 'success' | 'error';
    title: string;
    message: string;
  }>({ visible: false, type: 'error', title: '', message: '' });

  useEffect(() => {
    fetchPackDetails(packId);
    fetchBalance();
  }, [packId]);

  const handlePurchase = async () => {
    if (balance < (currentPack?.prix_points || 0)) {
      setAlert({
        visible: true,
        type: 'error',
        title: 'Solde insuffisant',
        message: `Vous avez ${balance} points. Ce pack coûte ${currentPack?.prix_points} points.`,
      });
      return;
    }

    setPurchasing(true);
    try {
      await purchasePack(packId);
      await fetchBalance();
      setAlert({
        visible: true,
        type: 'success',
        title: 'Achat réussi !',
        message: 'Vous avez maintenant un accès illimité à cette formation.',
      });
    } catch (error: any) {
      setAlert({
        visible: true,
        type: 'error',
        title: 'Erreur',
        message: error.response?.data?.message || "Erreur lors de l'achat.",
      });
    } finally {
      setPurchasing(false);
    }
  };

  if (isLoading || !currentPack) {
    return (
      <View style={styles.container}>
        <LinearGradient
          colors={[COLORS.primary, COLORS.primaryLight, COLORS.secondary]}
          style={styles.header}
        >
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="arrow-back" size={24} color={COLORS.white} />
          </TouchableOpacity>
        </LinearGradient>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      </View>
    );
  }

  return (
    <SafeAreaProvider>
        <SafeAreaView style={styles.container}>
      <LinearGradient
        colors={[COLORS.primary, COLORS.primaryLight, COLORS.secondary]}
        style={styles.header}
      >
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color={COLORS.white} />
        </TouchableOpacity>
        <View style={styles.headerContent}>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{currentPack.niveau_requis}</Text>
          </View>
          <Text style={styles.title}>{currentPack.nom}</Text>
        </View>
      </LinearGradient>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Price Card */}
        <Card style={styles.priceCard}>
          <View style={styles.priceHeader}>
            <View>
              <Text style={styles.priceLabel}>Accès illimité</Text>
              <Text style={styles.priceValue}>{currentPack.prix_points} points</Text>
            </View>
            <View style={styles.unlimitedBadge}>
              <Ionicons name="infinite" size={24} color={COLORS.secondary} />
              <Text style={styles.unlimitedText}>∞</Text>
            </View>
          </View>
          <View style={styles.balanceInfo}>
            <Ionicons name="wallet-outline" size={18} color={COLORS.gray500} />
            <Text style={styles.balanceText}>
              Votre solde : <Text style={styles.balanceValue}>{balance} pts</Text>
            </Text>
          </View>
        </Card>

        {/* Description */}
        {currentPack.description && (
          <Card style={styles.section}>
            <Text style={styles.sectionTitle}>Description</Text>
            <Text style={styles.description}>{currentPack.description}</Text>
          </Card>
        )}

        {/* Features */}
        <Card style={styles.section}>
          <Text style={styles.sectionTitle}>Ce que vous obtenez</Text>
          <View style={styles.featureItem}>
            <Ionicons name="checkmark-circle" size={24} color={COLORS.success} />
            <Text style={styles.featureText}>Accès illimité à tous les contenus</Text>
          </View>
          <View style={styles.featureItem}>
            <Ionicons name="checkmark-circle" size={24} color={COLORS.success} />
            <Text style={styles.featureText}>Aucune limite de temps</Text>
          </View>
          <View style={styles.featureItem}>
            <Ionicons name="checkmark-circle" size={24} color={COLORS.success} />
            <Text style={styles.featureText}>Certificat à la fin de la formation</Text>
          </View>
          <View style={styles.featureItem}>
            <Ionicons name="checkmark-circle" size={24} color={COLORS.success} />
            <Text style={styles.featureText}>Support et suivi personnalisé</Text>
          </View>
        </Card>

        {/* Diplomas */}
        {currentPack.diplomes_possibles && 
         Array.isArray(currentPack.diplomes_possibles) && 
         currentPack.diplomes_possibles.length > 0 && (
          <Card style={styles.section}>
            <Text style={styles.sectionTitle}>Diplômes possibles</Text>
            <View style={styles.diplomesContainer}>
              {currentPack.diplomes_possibles.map((diplome, index) => (
                <View key={index} style={styles.diplomeItem}>
                  <Ionicons name="ribbon" size={18} color={COLORS.secondary} />
                  <Text style={styles.diplomeText}>{diplome}</Text>
                </View>
              ))}
            </View>
          </Card>
        )}

        {/* Debouchés */}
        {currentPack.debouches && 
         Array.isArray(currentPack.debouches) && 
         currentPack.debouches.length > 0 && (
          <Card style={styles.section}>
            <Text style={styles.sectionTitle}>Débouchés professionnels</Text>
            {currentPack.debouches.map((debouche: string, index: number) => (
              <View key={index} style={styles.deboucheItem}>
                <Ionicons name="briefcase" size={18} color={COLORS.primary} />
                <Text style={styles.deboucheText}>{debouche}</Text>
              </View>
            ))}
          </Card>
        )}

        {/* Stats */}
        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            <Ionicons name="book" size={24} color={COLORS.primary} />
            <Text style={styles.statValue}>
              {(currentPack as any).total_modules || 0}
            </Text>
            <Text style={styles.statLabel}>Modules</Text>
          </View>
          <View style={styles.statItem}>
            <Ionicons name="document-text" size={24} color={COLORS.secondary} />
            <Text style={styles.statValue}>
              {(currentPack as any).total_chapters || 0}
            </Text>
            <Text style={styles.statLabel}>Chapitres</Text>
          </View>
        </View>

        {/* Purchase Button */}
        <View style={styles.actionContainer}>
          <Button
            title={`Acheter pour ${currentPack.prix_points} pts`}
            onPress={handlePurchase}
            loading={purchasing}
            gradient
            disabled={balance < currentPack.prix_points}
            style={styles.purchaseButton}
          />
          {balance < currentPack.prix_points && (
            <TouchableOpacity
              style={styles.rechargeLink}
              onPress={() => navigation.navigate('Deposit')}
            >
              <Ionicons name="add-circle" size={18} color={COLORS.primary} />
              <Text style={styles.rechargeLinkText}>Recharger mon compte</Text>
            </TouchableOpacity>
          )}
        </View>
      </ScrollView>

      <AlertModal
  visible={alert.visible}
  type={alert.type}
  title={alert.title}
  message={alert.message}
  onClose={() => {
    setAlert({ ...alert, visible: false });
    if (alert.type === 'success') {
      // Navigation corrigée vers l'écran MyPacks dans les tabs
      navigation.navigate('MainTabs', { screen: 'MyPacks' });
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
  header: {
    paddingTop: 50,
    paddingBottom: SPACING.xxl,
    paddingHorizontal: SPACING.lg,
    borderBottomLeftRadius: RADIUS.xxl,
    borderBottomRightRadius: RADIUS.xxl,
  },
  backButton: {
    marginBottom: SPACING.lg,
  },
  headerContent: {
    alignItems: 'center',
  },
  badge: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.full,
    marginBottom: SPACING.sm,
  },
  badgeText: {
    fontSize: FONTS.sizes.sm,
    fontWeight: 'bold',
    color: COLORS.white,
  },
  title: {
    fontSize: FONTS.sizes.xxl,
    fontWeight: 'bold',
    color: COLORS.white,
    textAlign: 'center',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    flex: 1,
    padding: SPACING.lg,
    marginTop: -SPACING.xl,
  },
  priceCard: {
    marginBottom: SPACING.lg,
  },
  priceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  priceLabel: {
    fontSize: FONTS.sizes.md,
    color: COLORS.gray500,
    marginBottom: SPACING.xs,
  },
  priceValue: {
    fontSize: FONTS.sizes.xxl,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  unlimitedBadge: {
    alignItems: 'center',
    backgroundColor: COLORS.secondaryLight,
    padding: SPACING.sm,
    borderRadius: RADIUS.lg,
  },
  unlimitedText: {
    fontSize: FONTS.sizes.xs,
    fontWeight: 'bold',
    color: COLORS.secondary,
    marginTop: -SPACING.xs,
  },
  balanceInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.gray100,
    gap: SPACING.sm,
  },
  balanceText: {
    fontSize: FONTS.sizes.md,
    color: COLORS.gray500,
  },
  balanceValue: {
    fontWeight: 'bold',
    color: COLORS.black,
  },
  section: {
    marginBottom: SPACING.lg,
  },
  sectionTitle: {
    fontSize: FONTS.sizes.lg,
    fontWeight: 'bold',
    color: COLORS.black,
    marginBottom: SPACING.md,
  },
  description: {
    fontSize: FONTS.sizes.md,
    color: COLORS.gray600,
    lineHeight: 22,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  featureText: {
    flex: 1,
    fontSize: FONTS.sizes.md,
    color: COLORS.gray700,
    fontWeight: '500',
  },
  diplomesContainer: {
    gap: SPACING.sm,
  },
  diplomeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  diplomeText: {
    fontSize: FONTS.sizes.md,
    color: COLORS.gray600,
  },
  deboucheItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginBottom: SPACING.sm,
  },
  deboucheText: {
    flex: 1,
    fontSize: FONTS.sizes.md,
    color: COLORS.gray600,
  },
  statsContainer: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginBottom: SPACING.xl,
  },
  statItem: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    alignItems: 'center',
    ...SHADOWS.small,
  },
  statValue: {
    fontSize: FONTS.sizes.xxl,
    fontWeight: 'bold',
    color: COLORS.black,
    marginTop: SPACING.sm,
  },
  statLabel: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.gray500,
  },
  actionContainer: {
    marginBottom: SPACING.xxl,
  },
  purchaseButton: {
    marginBottom: SPACING.md,
  },
  rechargeLink: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.xs,
  },
  rechargeLinkText: {
    fontSize: FONTS.sizes.md,
    color: COLORS.primary,
    fontWeight: '600',
  },
});