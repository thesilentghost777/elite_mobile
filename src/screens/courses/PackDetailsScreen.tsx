import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  ActivityIndicator, Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../../constants/theme';
import { Card, AlertModal } from '../../components';
import { useCourseStore } from '../../store/courseStore';
import { useWalletStore } from '../../store/walletStore';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

interface PackDetailsScreenProps {
  navigation: any;
  route: any;
}

export const PackDetailsScreen: React.FC<PackDetailsScreenProps> = ({ navigation, route }) => {
  const { packId } = route.params;
  const { currentPack, isLoading, fetchPackDetails } = useCourseStore();
  const { purchasePackWithBalance, soldeFcfa, fetchBalance } = useWalletStore();

  const [purchasing, setPurchasing] = useState(false);

  const [alert, setAlert] = useState<{
    visible: boolean; type: 'success' | 'error'; title: string; message: string;
  }>({ visible: false, type: 'error', title: '', message: '' });

  const PACK_PRICE_FCFA = 10000;

  useEffect(() => {
    fetchPackDetails(packId);
    fetchBalance();
  }, [packId]);

  const handlePurchase = async () => {
    // Vérification solde côté client avant d'appeler l'API
    if (soldeFcfa < PACK_PRICE_FCFA) {
      setAlert({
        visible: true,
        type: 'error',
        title: 'Solde insuffisant',
        message: `Votre solde est de ${soldeFcfa.toLocaleString()} FCFA. Il vous faut ${PACK_PRICE_FCFA.toLocaleString()} FCFA pour acheter ce pack. Veuillez recharger votre wallet.`,
      });
      return;
    }

    Alert.alert(
      'Confirmer l\'achat',
      `Êtes-vous sûr de vouloir acheter ce pack pour ${PACK_PRICE_FCFA.toLocaleString()} FCFA ? Cette somme sera débitée de votre wallet.`,
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Confirmer',
          onPress: async () => {
            setPurchasing(true);
            try {
              const result = await purchasePackWithBalance(packId);
              if (result?.success) {
                setAlert({
                  visible: true,
                  type: 'success',
                  title: 'Achat réussi !',
                  message: `Votre formation est maintenant accessible. Nouveau solde : ${result.data?.nouveau_solde?.toLocaleString() ?? ''} FCFA. Bonne formation !`,
                });
              } else {
                setAlert({
                  visible: true,
                  type: 'error',
                  title: 'Échec de l\'achat',
                  message: result?.message || 'Une erreur est survenue lors de l\'achat.',
                });
              }
            } catch (error: any) {
              setAlert({
                visible: true,
                type: 'error',
                title: 'Erreur',
                message: error?.response?.data?.message || 'Impossible de finaliser l\'achat.',
              });
            } finally {
              setPurchasing(false);
            }
          },
        },
      ]
    );
  };

  if (isLoading || !currentPack) {
    return (
      <View style={styles.container}>
        <LinearGradient colors={[COLORS.primary, COLORS.primaryLight, COLORS.secondary]} style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={24} color={COLORS.white} />
          </TouchableOpacity>
        </LinearGradient>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      </View>
    );
  }

  const soldeInsuffisant = soldeFcfa < PACK_PRICE_FCFA;

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.container}>
        <LinearGradient colors={[COLORS.primary, COLORS.primaryLight, COLORS.secondary]} style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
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
                <Text style={styles.priceLabel}>Accès illimité — Pack complet</Text>
                <Text style={styles.priceValue}>{PACK_PRICE_FCFA.toLocaleString()} FCFA</Text>
              </View>
              <View style={styles.unlimitedBadge}>
                <Ionicons name="infinite" size={24} color={COLORS.secondary} />
                <Text style={styles.unlimitedText}>∞</Text>
              </View>
            </View>

            {/* Solde wallet affiché */}
            <View style={[styles.walletInfo, soldeInsuffisant && styles.walletInfoWarning]}>
              <Ionicons
                name={soldeInsuffisant ? 'warning' : 'wallet'}
                size={18}
                color={soldeInsuffisant ? COLORS.warning : COLORS.primary}
              />
              <Text style={[styles.walletInfoText, soldeInsuffisant && styles.walletInfoTextWarning]}>
                Votre solde : {soldeFcfa.toLocaleString()} FCFA
                {soldeInsuffisant ? '  (insuffisant)' : ''}
              </Text>
            </View>

            <View style={styles.paymentInfo}>
              <Ionicons name="shield-checkmark" size={18} color={COLORS.success} />
              <Text style={styles.paymentInfoText}>Débité directement sur votre wallet Elite</Text>
            </View>
          </Card>

          {/* Recharge CTA si solde insuffisant */}
          {soldeInsuffisant && (
            <TouchableOpacity
              style={styles.rechargeCard}
              onPress={() => navigation.navigate('Wallet')}
            >
              <Ionicons name="add-circle" size={22} color={COLORS.white} />
              <Text style={styles.rechargeText}>Recharger mon wallet</Text>
              <Ionicons name="arrow-forward" size={18} color={COLORS.white} />
            </TouchableOpacity>
          )}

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
            {[
              'Accès à tous les cours du pack',
              'Aucune limite de temps',
              'Certificat à la fin de la formation',
              'Support et suivi personnalisé',
            ].map((f, i) => (
              <View key={i} style={styles.featureItem}>
                <Ionicons name="checkmark-circle" size={24} color={COLORS.success} />
                <Text style={styles.featureText}>{f}</Text>
              </View>
            ))}
          </Card>

          {/* Stats */}
          <View style={styles.statsContainer}>
            <View style={styles.statItem}>
              <Ionicons name="book" size={24} color={COLORS.primary} />
              <Text style={styles.statValue}>{(currentPack as any).total_modules || 0}</Text>
              <Text style={styles.statLabel}>Modules</Text>
            </View>
            <View style={styles.statItem}>
              <Ionicons name="document-text" size={24} color={COLORS.secondary} />
              <Text style={styles.statValue}>{(currentPack as any).total_chapters || 0}</Text>
              <Text style={styles.statLabel}>Chapitres</Text>
            </View>
          </View>

          {/* Purchase Button */}
          <View style={styles.actionContainer}>
            <TouchableOpacity
              style={[
                styles.purchaseButton,
                (purchasing || soldeInsuffisant) && { opacity: 0.6 },
              ]}
              onPress={handlePurchase}
              disabled={purchasing || soldeInsuffisant}
            >
              <LinearGradient
                colors={soldeInsuffisant ? [COLORS.gray300, COLORS.gray400] : [COLORS.primary, COLORS.primaryLight]}
                style={styles.purchaseButtonGradient}
              >
                {purchasing
                  ? <ActivityIndicator color={COLORS.white} />
                  : <>
                      <Ionicons name="wallet" size={22} color={COLORS.white} />
                      <Text style={styles.purchaseButtonText}>
                        {soldeInsuffisant ? 'Solde insuffisant' : `Acheter pour ${PACK_PRICE_FCFA.toLocaleString()} FCFA`}
                      </Text>
                    </>
                }
              </LinearGradient>
            </TouchableOpacity>
            <Text style={styles.paymentNote}>Débité sur votre wallet Elite</Text>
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
              navigation.navigate('MainTabs', { screen: 'MyPacks' });
            }
          }}
        />
      </SafeAreaView>
    </SafeAreaProvider>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: {
    paddingTop: 50, paddingBottom: SPACING.xxl,
    paddingHorizontal: SPACING.lg,
    borderBottomLeftRadius: RADIUS.xxl, borderBottomRightRadius: RADIUS.xxl,
  },
  backButton: { marginBottom: SPACING.lg },
  headerContent: { alignItems: 'center' },
  badge: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: SPACING.md, paddingVertical: SPACING.xs,
    borderRadius: RADIUS.full, marginBottom: SPACING.sm,
  },
  badgeText: { fontSize: FONTS.sizes.sm, fontWeight: 'bold', color: COLORS.white },
  title: { fontSize: FONTS.sizes.xxl, fontWeight: 'bold', color: COLORS.white, textAlign: 'center' },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  content: { flex: 1, padding: SPACING.lg, marginTop: -SPACING.xl },
  priceCard: { marginBottom: SPACING.lg },
  priceHeader: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', marginBottom: SPACING.md,
  },
  priceLabel: { fontSize: FONTS.sizes.sm, color: COLORS.gray500, marginBottom: SPACING.xs },
  priceValue: { fontSize: FONTS.sizes.xxl, fontWeight: 'bold', color: COLORS.primary },
  unlimitedBadge: {
    alignItems: 'center', backgroundColor: COLORS.secondaryLight,
    padding: SPACING.sm, borderRadius: RADIUS.lg,
  },
  unlimitedText: { fontSize: FONTS.sizes.xs, fontWeight: 'bold', color: COLORS.secondary, marginTop: -SPACING.xs },
  walletInfo: {
    flexDirection: 'row', alignItems: 'center', gap: SPACING.sm,
    backgroundColor: COLORS.primaryLight + '18',
    borderRadius: RADIUS.md, padding: SPACING.sm,
    marginBottom: SPACING.sm,
  },
  walletInfoWarning: {
    backgroundColor: COLORS.warning + '18',
  },
  walletInfoText: { fontSize: FONTS.sizes.sm, color: COLORS.primary, fontWeight: '600' },
  walletInfoTextWarning: { color: COLORS.warning },
  paymentInfo: {
    flexDirection: 'row', alignItems: 'center',
    paddingTop: SPACING.md, borderTopWidth: 1,
    borderTopColor: COLORS.gray100, gap: SPACING.sm,
  },
  paymentInfoText: { fontSize: FONTS.sizes.sm, color: COLORS.success, fontWeight: '500' },
  rechargeCard: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: SPACING.sm, backgroundColor: COLORS.secondary,
    borderRadius: RADIUS.lg, padding: SPACING.md, marginBottom: SPACING.lg,
  },
  rechargeText: { flex: 1, fontSize: FONTS.sizes.md, fontWeight: '700', color: COLORS.white, textAlign: 'center' },
  section: { marginBottom: SPACING.lg },
  sectionTitle: { fontSize: FONTS.sizes.lg, fontWeight: 'bold', color: COLORS.black, marginBottom: SPACING.md },
  description: { fontSize: FONTS.sizes.md, color: COLORS.gray600, lineHeight: 22 },
  featureItem: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, marginBottom: SPACING.md },
  featureText: { flex: 1, fontSize: FONTS.sizes.md, color: COLORS.gray700, fontWeight: '500' },
  statsContainer: { flexDirection: 'row', gap: SPACING.md, marginBottom: SPACING.xl },
  statItem: {
    flex: 1, backgroundColor: COLORS.white,
    borderRadius: RADIUS.xl, padding: SPACING.lg,
    alignItems: 'center', ...SHADOWS.small,
  },
  statValue: { fontSize: FONTS.sizes.xxl, fontWeight: 'bold', color: COLORS.black, marginTop: SPACING.sm },
  statLabel: { fontSize: FONTS.sizes.sm, color: COLORS.gray500 },
  actionContainer: { marginBottom: SPACING.xxl, alignItems: 'center' },
  purchaseButton: { width: '100%', borderRadius: RADIUS.lg, overflow: 'hidden', marginBottom: SPACING.sm },
  purchaseButtonGradient: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    paddingVertical: SPACING.lg, gap: SPACING.sm,
  },
  purchaseButtonText: { fontSize: FONTS.sizes.lg, fontWeight: 'bold', color: COLORS.white },
  paymentNote: { fontSize: FONTS.sizes.sm, color: COLORS.gray400 },
});