import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ScrollView,
  Modal,
  ActivityIndicator,
} from 'react-native';
import { WebView } from 'react-native-webview';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../../constants/theme';
import { Button, Card } from '../../components';
import { useWalletStore } from '../../store/walletStore';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

interface DepositScreenProps {
  navigation: any;
}

// Montants disponibles pour le dépôt (activation de compte uniquement)
const DEPOSIT_AMOUNTS = [
  { amount: 1000,  label: '1 000 FCFA',  note: 'Activation compte' },
  { amount: 5000,  label: '5 000 FCFA',  note: '' },
  { amount: 10000, label: '10 000 FCFA', note: 'Prix d\'un pack' },
  { amount: 20000, label: '20 000 FCFA', note: '2 packs' },
];

export const DepositScreen: React.FC<DepositScreenProps> = ({ navigation }) => {
  const { initiateDeposit, checkPaymentStatus, fetchBalance, isLoading } = useWalletStore();
  const [selectedAmount, setSelectedAmount] = useState<number | null>(null);
  const [showWebView, setShowWebView]       = useState(false);
  const [showLoading, setShowLoading]       = useState(false);
  const [paymentUrl, setPaymentUrl]         = useState('');
  const [paymentToken, setPaymentToken]     = useState('');
  const [isChecking, setIsChecking]         = useState(false);

  const handleInitiateDeposit = async () => {
    if (!selectedAmount) {
      Alert.alert('Erreur', 'Veuillez sélectionner un montant');
      return;
    }
    try {
      setShowLoading(true);
      const result = await initiateDeposit(selectedAmount);
      if (result.success && result.data?.payment_url) {
        setPaymentUrl(result.data.payment_url);
        setPaymentToken(result.data.payment_token);
        setShowLoading(false);
        setShowWebView(true);
      } else {
        setShowLoading(false);
        Alert.alert('Erreur', result.message || 'Impossible d\'initier le paiement');
      }
    } catch (error: any) {
      setShowLoading(false);
      Alert.alert('Erreur', error.response?.data?.message || 'Erreur lors de l\'initiation du paiement');
    }
  };

  const handleWebViewNavigationChange = async (navState: any) => {
    const url: string = navState.url || '';
    if (url.includes('/payment/return') || url.includes('callback')) {
      await checkAndHandle();
    }
  };

  const checkAndHandle = async () => {
    if (isChecking || !paymentToken) return;
    setIsChecking(true);
    try {
      const statusResult = await checkPaymentStatus(paymentToken);
      if (statusResult.success && statusResult.data) {
        const statut = statusResult.data.statut;
        if (statut === 'paid' || statut === 'complete') {
          setShowWebView(false);
          await fetchBalance();
          Alert.alert(
            '✅ Paiement réussi',
            `Votre paiement de ${statusResult.data.montant ?? selectedAmount} FCFA a été confirmé.`,
            [{ text: 'OK', onPress: () => navigation.goBack() }]
          );
        } else if (['failure', 'echoue', 'annule'].includes(statut)) {
          setShowWebView(false);
          Alert.alert('❌ Paiement échoué', 'Le paiement n\'a pas pu être effectué. Veuillez réessayer.');
        }
      }
    } catch (e) {
      console.error('Vérification paiement:', e);
    } finally {
      setIsChecking(false);
    }
  };

  const handleCloseWebView = () => {
    Alert.alert(
      'Annuler le paiement',
      'Êtes-vous sûr de vouloir annuler ?',
      [
        { text: 'Non', style: 'cancel' },
        {
          text: 'Oui',
          style: 'destructive',
          onPress: () => {
            setShowWebView(false);
            setPaymentUrl('');
            setPaymentToken('');
          },
        },
      ]
    );
  };

  return (
    <>
      <SafeAreaProvider>
        <SafeAreaView style={styles.container}>
          <LinearGradient colors={[COLORS.primary, COLORS.primaryLight]} style={styles.header}>
            <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
              <Ionicons name="arrow-back" size={24} color={COLORS.white} />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Recharger</Text>
            <View style={{ width: 24 }} />
          </LinearGradient>

          <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
            {/* Info : le dépôt n'est pas pour acheter des points */}
            <Card style={styles.infoTopCard}>
              <Ionicons name="information-circle" size={22} color={COLORS.primary} />
              <View style={{ flex: 1 }}>
                <Text style={styles.infoTopTitle}>À quoi sert le dépôt ?</Text>
                <Text style={styles.infoTopText}>
                  Le dépôt sert uniquement à l'activation de votre compte (1 000 FCFA).{'\n'}
                  Pour acheter un pack de formation (10 000 FCFA), rendez-vous dans{' '}
                  <Text style={{ fontWeight: 'bold' }}>Formations</Text>.
                </Text>
              </View>
            </Card>

            <Card style={styles.card}>
              <Text style={styles.label}>Choisissez un montant</Text>
              <Text style={styles.sublabel}>Paiement sécurisé via MoneyFusion</Text>

              <View style={styles.amountsGrid}>
                {DEPOSIT_AMOUNTS.map((item) => {
                  const isActive = selectedAmount === item.amount;
                  return (
                    <TouchableOpacity
                      key={item.amount}
                      style={[styles.amountCard, isActive && styles.amountCardActive]}
                      onPress={() => setSelectedAmount(item.amount)}
                      activeOpacity={0.75}
                    >
                      <Text style={[styles.amountLabel, isActive && styles.amountLabelActive]}>
                        {item.label}
                      </Text>
                      {item.note ? (
                        <Text style={[styles.amountNote, isActive && { color: COLORS.white }]}>
                          {item.note}
                        </Text>
                      ) : null}
                    </TouchableOpacity>
                  );
                })}
              </View>

              {selectedAmount && (
                <View style={styles.summaryBox}>
                  <Text style={styles.summaryLabel}>Montant à payer</Text>
                  <Text style={styles.summaryValue}>
                    {selectedAmount.toLocaleString()} FCFA
                  </Text>
                </View>
              )}

              <View style={styles.infoBox}>
                <Ionicons name="shield-checkmark" size={20} color={COLORS.success} />
                <Text style={[styles.infoText, { color: COLORS.success }]}>
                  Paiement sécurisé via MoneyFusion (Orange Money, MTN Mobile Money)
                </Text>
              </View>
            </Card>

            <Button
              title={selectedAmount ? `Payer ${selectedAmount.toLocaleString()} FCFA` : 'Sélectionnez un montant'}
              onPress={handleInitiateDeposit}
              loading={isLoading}
              disabled={!selectedAmount}
              style={styles.button}
            />

          </ScrollView>
        </SafeAreaView>
      </SafeAreaProvider>

      {/* Loading Modal */}
      <Modal visible={showLoading} transparent animationType="fade">
        <View style={styles.loadingOverlay}>
          <View style={styles.loadingBox}>
            <ActivityIndicator size="large" color={COLORS.primary} />
            <Text style={styles.loadingText}>Connexion à MoneyFusion...</Text>
          </View>
        </View>
      </Modal>

      {/* WebView Modal */}
      <Modal visible={showWebView} animationType="slide" onRequestClose={handleCloseWebView}>
        <View style={styles.webViewContainer}>
          <View style={styles.webViewHeader}>
            <TouchableOpacity onPress={handleCloseWebView} style={styles.closeButton}>
              <Ionicons name="close" size={28} color={COLORS.white} />
            </TouchableOpacity>
            <Text style={styles.webViewTitle}>Paiement MoneyFusion</Text>
            {isChecking ? (
              <ActivityIndicator color={COLORS.white} />
            ) : (
              <View style={{ width: 28 }} />
            )}
          </View>
          <WebView
            source={{ uri: paymentUrl }}
            style={styles.webView}
            onNavigationStateChange={handleWebViewNavigationChange}
            startInLoadingState
            renderLoading={() => (
              <View style={styles.webViewLoading}>
                <ActivityIndicator size="large" color={COLORS.primary} />
              </View>
            )}
          />
        </View>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: SPACING.lg,
  },
  backButton: { padding: SPACING.xs },
  headerTitle: { fontSize: FONTS.sizes.xl, fontWeight: 'bold', color: COLORS.white },
  content: { flex: 1, padding: SPACING.lg },

  infoTopCard: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginBottom: SPACING.lg,
    backgroundColor: `${COLORS.primary}08`,
    borderWidth: 1,
    borderColor: `${COLORS.primary}25`,
  },
  infoTopTitle: { fontSize: FONTS.sizes.md, fontWeight: '700', color: COLORS.primary, marginBottom: 4 },
  infoTopText: { fontSize: FONTS.sizes.sm, color: COLORS.gray600, lineHeight: 18 },

  card: { marginBottom: SPACING.xl },
  label: { fontSize: FONTS.sizes.md, fontWeight: '700', color: COLORS.black, marginBottom: SPACING.xs },
  sublabel: { fontSize: FONTS.sizes.sm, color: COLORS.gray500, marginBottom: SPACING.lg },

  amountsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
    marginBottom: SPACING.lg,
  },
  amountCard: {
    width: '47%',
    paddingVertical: SPACING.lg,
    paddingHorizontal: SPACING.md,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.gray100,
    borderWidth: 2,
    borderColor: 'transparent',
    alignItems: 'center',
  },
  amountCardActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  amountLabel: { fontSize: FONTS.sizes.lg, fontWeight: '700', color: COLORS.gray700 },
  amountLabelActive: { color: COLORS.white },
  amountNote: { fontSize: FONTS.sizes.xs, color: COLORS.gray400, marginTop: 2 },

  summaryBox: {
    backgroundColor: `${COLORS.primary}08`,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    alignItems: 'center',
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: `${COLORS.primary}25`,
  },
  summaryLabel: { fontSize: FONTS.sizes.sm, color: COLORS.gray500 },
  summaryValue: { fontSize: FONTS.sizes.xxl, fontWeight: 'bold', color: COLORS.primary, marginTop: 4 },

  infoBox: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: SPACING.md,
    padding: SPACING.md,
    backgroundColor: `${COLORS.success}10`,
    borderRadius: RADIUS.lg,
    gap: SPACING.sm,
  },
  infoText: { flex: 1, fontSize: FONTS.sizes.sm },

  button: { marginBottom: SPACING.lg },

  packLink: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
    paddingVertical: SPACING.md,
    marginBottom: SPACING.xxl,
  },
  packLinkText: { fontSize: FONTS.sizes.md, color: COLORS.primary, fontWeight: '600' },

  // Loading
  loadingOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingBox: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.xl,
    padding: SPACING.xxl,
    alignItems: 'center',
    gap: SPACING.md,
    ...SHADOWS.large,
  },
  loadingText: { fontSize: FONTS.sizes.md, color: COLORS.gray600 },

  // WebView
  webViewContainer: { flex: 1, backgroundColor: COLORS.white },
  webViewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.primary,
    paddingTop: 50,
    paddingBottom: 15,
    paddingHorizontal: SPACING.lg,
  },
  closeButton: { padding: SPACING.xs },
  webViewTitle: { fontSize: FONTS.sizes.lg, fontWeight: 'bold', color: COLORS.white },
  webView: { flex: 1 },
  webViewLoading: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.white,
  },
});