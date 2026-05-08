// screens/wallet/DepositScreen.tsx
// Identité visuelle cohérente : bleu profond & blanc · or à 3% (carte montant sélectionnée)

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
  StatusBar,
  Dimensions,
} from 'react-native';
import { WebView } from 'react-native-webview';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useWalletStore } from '../../store/walletStore';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

// ─────────────────────────────────────────────────────────
//  PALETTE (identique OtpVerificationScreen)
//  Bleu nuit   #040D24  #0A1535  #0D2060
//  Bleu moyen  #1A3A8F  #2E6CB8  #4A90D9
//  Bleu pâle   #EBF2FF  #F0F5FF  #F8FAFF
//  Blanc       #FFFFFF
// ─────────────────────────────────────────────────────────

const { width: W, height: H } = Dimensions.get('window');

interface DepositScreenProps {
  navigation: any;
}

const DEPOSIT_AMOUNTS = [
  { amount: 1000,  label: '1 000',  sub: 'FCFA', note: 'Activation compte', icon: 'key-outline' },
  { amount: 5000,  label: '5 000',  sub: 'FCFA', note: '',                  icon: 'wallet-outline' },
  { amount: 10000, label: '10 000', sub: 'FCFA', note: 'Prix d\'un pack',   icon: 'cube-outline' },
  { amount: 20000, label: '20 000', sub: 'FCFA', note: '2 packs',           icon: 'layers-outline' },
];

// ── Silhouette Afrique ───────────────────────────────────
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
          text: 'Oui', style: 'destructive',
          onPress: () => {
            setShowWebView(false);
            setPaymentUrl('');
            setPaymentToken('');
          },
        },
      ]
    );
  };

  const isButtonActive = !!selectedAmount && !isLoading;

  return (
    <>
      <SafeAreaProvider>
        <SafeAreaView style={s.root}>
          <StatusBar barStyle="light-content" />

          {/* ── FOND bleu profond ── */}
          <LinearGradient
            colors={['#040D24', '#0A1535', '#0D2060', '#1A3A8F']}
            start={{ x: 0.5, y: 1 }}
            end={{ x: 0.5, y: 0 }}
            style={s.bgGradient}
          />

          {/* Panneaux latéraux */}
          <View style={s.diagLeft} />
          <View style={s.diagRight} />
          <View style={s.centerGlow} />

          {/* ── HEADER ── */}
          <View style={s.header}>
            <TouchableOpacity style={s.backBtn} onPress={() => navigation.goBack()}>
              <View style={s.backCircle}>
                <Ionicons name="arrow-back" size={19} color="#FFFFFF" />
              </View>
            </TouchableOpacity>

            {/* Afrique filigrane */}
            <View style={s.africaWrap} pointerEvents="none">
              {AFRICA_DOTS.map(([col, row], i) => (
                <View key={i} style={[s.africaDot, { left: col * 10 + 10, top: row * 9 }]} />
              ))}
            </View>

            <View style={s.headerContent}>
              <View style={s.logoRing}>
                <LinearGradient
                  colors={['#1A3A8F', '#2E6CB8', '#4A90D9']}
                  style={s.logoCircle}
                >
                  <Ionicons name="card-outline" size={34} color="#FFFFFF" />
                </LinearGradient>
              </View>
              <Text style={s.headerTitle}>Recharger</Text>
              <Text style={s.headerSub}>Paiement sécurisé via MoneyFusion</Text>
              <View style={s.badgePill}>
                <Ionicons name="shield-checkmark-outline" size={13} color="#4A90D9" />
                <Text style={s.badgePillText}>Orange Money · MTN Mobile Money</Text>
              </View>
            </View>
          </View>

          {/* ── Liseré bleu vif ── */}
          <View style={s.cardLine} />

          {/* ── CARTE ── */}
          <ScrollView
            style={s.card}
            contentContainerStyle={s.cardContent}
            showsVerticalScrollIndicator={false}
          >

            {/* Bandeau info */}
            <View style={s.infoBanner}>
              <View style={s.infoBannerIcon}>
                <Ionicons name="information-circle-outline" size={18} color="#2E6CB8" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={s.infoBannerTitle}>À quoi sert le dépôt ?</Text>
                <Text style={s.infoBannerText}>
                  Le dépôt sert à l'activation (1 000 FCFA), à l'achat d'un pack de formation ou pour le transfert à un proche
                </Text>
              </View>
            </View>

            {/* Titre grille */}
            <Text style={s.hint}>
              Choisissez un <Text style={s.hintBold}>montant</Text>
            </Text>

            {/* ── Grille montants ── */}
            <View style={s.amountsGrid}>
              {DEPOSIT_AMOUNTS.map((item) => {
                const isSelected = selectedAmount === item.amount;
                return (
                  <TouchableOpacity
                    key={item.amount}
                    style={[s.amountCard, isSelected && s.amountCardActive]}
                    onPress={() => setSelectedAmount(item.amount)}
                    activeOpacity={0.75}
                  >
                    {isSelected && (
                      <View style={s.amountCheck}>
                        <Ionicons name="checkmark" size={12} color="#FFFFFF" />
                      </View>
                    )}
                    <Ionicons
                      name={item.icon as any}
                      size={22}
                      color={isSelected ? '#FFFFFF' : '#4A90D9'}
                      style={{ marginBottom: 8 }}
                    />
                    <Text style={[s.amountLabel, isSelected && s.amountLabelActive]}>
                      {item.label}
                    </Text>
                    <Text style={[s.amountSub, isSelected && { color: 'rgba(255,255,255,0.75)' }]}>
                      {item.sub}
                    </Text>
                    {item.note ? (
                      <Text style={[s.amountNote, isSelected && { color: 'rgba(255,255,255,0.65)' }]}>
                        {item.note}
                      </Text>
                    ) : null}
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* ── RACCOURCI CODE CAISSE ── */}
            <TouchableOpacity
              style={s.cashCodeBanner}
              onPress={() => navigation.navigate('CashCode')}
              activeOpacity={0.80}
            >
              <View style={s.cashCodeIconWrap}>
                <LinearGradient
                  colors={['#1A3A8F', '#2E6CB8']}
                  style={s.cashCodeIconGradient}
                >
                  <Ionicons name="ticket-outline" size={20} color="#FFFFFF" />
                </LinearGradient>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={s.cashCodeTitle}>Vous avez un code caisse ?</Text>
                <Text style={s.cashCodeSub}>Rechargez instantanément sans Mobile Money</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color="#2E6CB8" />
            </TouchableOpacity>

            {/* Récap montant */}
            {selectedAmount && (
              <View style={s.summaryBox}>
                <Text style={s.summaryLabel}>Montant sélectionné</Text>
                <Text style={s.summaryValue}>
                  {selectedAmount.toLocaleString()} <Text style={s.summaryCurrency}>FCFA</Text>
                </Text>
              </View>
            )}

            {/* Séparateur */}
            <View style={s.sep} />

            {/* Bouton payer */}
            <TouchableOpacity
              style={[s.submitBtn, !isButtonActive && s.submitBtnDisabled]}
              onPress={handleInitiateDeposit}
              disabled={!isButtonActive}
              activeOpacity={0.8}
            >
              {isLoading ? (
                <ActivityIndicator color="#FFFFFF" size="small" />
              ) : (
                <>
                  <Ionicons name="lock-closed-outline" size={18} color="#FFFFFF" />
                  <Text style={s.submitBtnText}>
                    {selectedAmount
                      ? `Payer ${selectedAmount.toLocaleString()} FCFA`
                      : 'Sélectionnez un montant'}
                  </Text>
                </>
              )}
            </TouchableOpacity>

            {/* Retour */}
            <TouchableOpacity
              style={s.backToLink}
              onPress={() => navigation.goBack()}
              activeOpacity={0.7}
            >
              <Ionicons name="arrow-back" size={13} color="#7FA5D0" />
              <Text style={s.backToLinkText}>Retour au portefeuille</Text>
            </TouchableOpacity>

          </ScrollView>

          {/* Points de progression */}
          <View style={s.progressHint}>
            <View style={[s.progressDot, s.progressDotDone]} />
            <View style={[s.progressDot, s.progressDotActive]} />
          </View>

        </SafeAreaView>
      </SafeAreaProvider>

      {/* ── Loading Modal ── */}
      <Modal visible={showLoading} transparent animationType="fade">
        <View style={s.loadingOverlay}>
          <LinearGradient
            colors={['#0A1535', '#1A3A8F']}
            style={s.loadingBox}
          >
            <View style={s.loadingSpinnerRing}>
              <ActivityIndicator size="large" color="#4A90D9" />
            </View>
            <Text style={s.loadingTitle}>Connexion sécurisée</Text>
            <Text style={s.loadingText}>Connexion à MoneyFusion…</Text>
          </LinearGradient>
        </View>
      </Modal>

      {/* ── WebView Modal ── */}
      <Modal visible={showWebView} animationType="slide" onRequestClose={handleCloseWebView}>
        <View style={s.webViewContainer}>
          <LinearGradient
            colors={['#040D24', '#0D2060']}
            style={s.webViewHeader}
          >
            <TouchableOpacity onPress={handleCloseWebView} style={s.wvBackCircle}>
              <Ionicons name="close" size={20} color="#FFFFFF" />
            </TouchableOpacity>
            <Text style={s.webViewTitle}>Paiement MoneyFusion</Text>
            {isChecking ? (
              <ActivityIndicator color="#4A90D9" />
            ) : (
              <View style={{ width: 36 }} />
            )}
          </LinearGradient>
          <View style={s.webViewCardLine} />
          <WebView
            source={{ uri: paymentUrl }}
            style={s.webView}
            onNavigationStateChange={handleWebViewNavigationChange}
            startInLoadingState
            renderLoading={() => (
              <View style={s.webViewLoading}>
                <ActivityIndicator size="large" color="#2E6CB8" />
                <Text style={{ color: '#4A6FA8', marginTop: 10, fontSize: 14 }}>Chargement…</Text>
              </View>
            )}
          />
        </View>
      </Modal>
    </>
  );
};

// ─────────────────────────────────────────────────────────────────
//  STYLES
// ─────────────────────────────────────────────────────────────────
const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#040D24' },

  bgGradient: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 0,
  },

  /* ── Décors fond ── */
  diagLeft: {
    position: 'absolute', top: 0, left: -80, width: W * 0.55, height: H * 0.55,
    backgroundColor: 'rgba(46,108,184,0.12)',
    transform: [{ skewX: '18deg' }], zIndex: 0,
  },
  diagRight: {
    position: 'absolute', top: 0, right: -80, width: W * 0.55, height: H * 0.55,
    backgroundColor: 'rgba(46,108,184,0.12)',
    transform: [{ skewX: '-18deg' }], zIndex: 0,
  },
  centerGlow: {
    position: 'absolute', top: H * 0.05, left: W / 2 - 110, width: 220, height: 240,
    borderRadius: 120, backgroundColor: 'rgba(74,144,217,0.08)', zIndex: 0,
  },

  /* ── Header ── */
  header: {
    paddingTop: 1, paddingBottom: 5,
    alignItems: 'center', position: 'relative', zIndex: 1,
  },
  backBtn:    { position: 'absolute', top: 52, left: 16, zIndex: 20 },
  backCircle: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.10)',
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.18)',
  },

  /* Afrique filigrane */
  africaWrap: {
    position: 'absolute', top: 50, left: W / 2 - 55,
    width: 110, height: 100, opacity: 0.06, zIndex: 0,
  },
  africaDot: {
    position: 'absolute', width: 4, height: 4,
    borderRadius: 2, backgroundColor: '#FFFFFF',
  },

  /* Logo */
  headerContent: { alignItems: 'center', zIndex: 1 },
  logoRing: {
    width: 86, height: 86, borderRadius: 43,
    backgroundColor: 'rgba(255,255,255,0.08)',
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 16,
    borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.14)',
  },
  logoCircle: {
    width: 68, height: 68, borderRadius: 34,
    alignItems: 'center', justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 24, fontWeight: '800', color: '#FFFFFF',
    letterSpacing: 0.3, marginBottom: 4,
  },
  headerSub: {
    fontSize: 13, color: 'rgba(255,255,255,0.50)', marginBottom: 10,
  },
  badgePill: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: 'rgba(255,255,255,0.09)',
    paddingHorizontal: 14, paddingVertical: 6,
    borderRadius: 20, borderWidth: 1, borderColor: 'rgba(255,255,255,0.14)',
  },
  badgePillText: {
    fontSize: 13, fontWeight: '600', color: 'rgba(255,255,255,0.80)', letterSpacing: 0.2,
  },

  /* ── Liseré + Carte ── */
  cardLine: {
    height: 3, backgroundColor: '#2E6CB8',
    shadowColor: '#4A90D9', shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.70, shadowRadius: 8, elevation: 6, zIndex: 2,
  },
  card: {
    flex: 1, backgroundColor: '#FFFFFF', zIndex: 2,
  },
  cardContent: {
    paddingHorizontal: 24, paddingTop: 28, paddingBottom: 16,
    alignItems: 'center',
  },

  /* Bandeau info */
  infoBanner: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
    backgroundColor: '#EBF2FF',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#D4E3F5',
    marginBottom: 24,
  },
  infoBannerIcon: {
    width: 32, height: 32, borderRadius: 16,
    backgroundColor: '#FFFFFF',
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1.5, borderColor: '#D4E3F5',
    alignSelf: 'flex-start',
    marginTop: 2,
  },
  infoBannerTitle: {
    fontSize: 13, fontWeight: '800', color: '#1A3A8F', marginBottom: 4,
  },
  infoBannerText: {
    fontSize: 12, color: '#4A6FA8', lineHeight: 17,
  },

  /* Instruction */
  hint: {
    fontSize: 14, color: '#4A6FA8', textAlign: 'center',
    lineHeight: 20, marginBottom: 20, width: '100%',
  },
  hintBold: { fontWeight: '800', color: '#1A3A8F' },

  /* ── Grille montants ── */
  amountsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    width: '100%',
    marginBottom: 16,
    justifyContent: 'space-between',
  },
  amountCard: {
    width: '47%',
    paddingVertical: 18,
    paddingHorizontal: 12,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#D4E3F5',
    backgroundColor: '#F8FAFF',
    alignItems: 'center',
    position: 'relative',
  },
  amountCardActive: {
    backgroundColor: '#1A3A8F',
    borderColor: '#1A3A8F',
    shadowColor: '#1A3A8F',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.30,
    shadowRadius: 10,
    elevation: 6,
  },
  amountCheck: {
    position: 'absolute', top: 8, right: 8,
    width: 20, height: 20, borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.25)',
    alignItems: 'center', justifyContent: 'center',
  },
  amountLabel: {
    fontSize: 20, fontWeight: '800', color: '#0A1535',
  },
  amountLabelActive: { color: '#FFFFFF' },
  amountSub: {
    fontSize: 11, fontWeight: '600', color: '#7FA5D0', marginTop: 2,
  },
  amountNote: {
    fontSize: 11, color: '#A0B8D8', marginTop: 4, textAlign: 'center',
  },

  /* ── Raccourci Code Caisse ── */
  cashCodeBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    width: '100%',
    backgroundColor: '#F0F5FF',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1.5,
    borderColor: '#D4E3F5',
    marginBottom: 16,
  },
  cashCodeIconWrap: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  cashCodeIconGradient: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
  },
  cashCodeTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#1A3A8F',
    marginBottom: 2,
  },
  cashCodeSub: {
    fontSize: 11,
    color: '#4A6FA8',
    lineHeight: 15,
  },

  /* Récap */
  summaryBox: {
    width: '100%',
    backgroundColor: '#EBF2FF',
    borderRadius: 14,
    paddingVertical: 16, paddingHorizontal: 20,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#D4E3F5',
    marginBottom: 4,
  },
  summaryLabel: { fontSize: 12, color: '#7FA5D0', marginBottom: 4 },
  summaryValue: { fontSize: 28, fontWeight: '800', color: '#0A1535' },
  summaryCurrency: { fontSize: 18, fontWeight: '600', color: '#4A6FA8' },

  /* Séparateur */
  sep: {
    width: '100%', height: 1,
    backgroundColor: '#EBF2FF',
    marginVertical: 20,
  },

  /* ── Bouton payer ── */
  submitBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    backgroundColor: '#1A3A8F', borderRadius: 14,
    paddingVertical: 15, paddingHorizontal: 24,
    width: '100%',
    shadowColor: '#1A3A8F', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.30, shadowRadius: 10, elevation: 6,
    marginBottom: 8,
  },
  submitBtnDisabled: {
    backgroundColor: '#F0F5FF',
    shadowOpacity: 0, elevation: 0,
  },
  submitBtnText: { fontSize: 15, fontWeight: '700', color: '#FFFFFF' },

  /* Retour */
  backToLink: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    marginTop: 12, paddingVertical: 6,
  },
  backToLinkText: { fontSize: 13, color: '#7FA5D0', fontWeight: '500' },

  /* ── Points de progression ── */
  progressHint: {
    flexDirection: 'row', justifyContent: 'center',
    gap: 6, paddingVertical: 14,
    backgroundColor: '#FFFFFF', zIndex: 2,
  },
  progressDot: { width: 6, height: 6, borderRadius: 3 },
  progressDotDone:   { backgroundColor: '#1A3A8F' },
  progressDotActive: { backgroundColor: '#2E6CB8', width: 18 },

  /* ── Loading Modal ── */
  loadingOverlay: {
    flex: 1, backgroundColor: 'rgba(4,13,36,0.85)',
    justifyContent: 'center', alignItems: 'center',
  },
  loadingBox: {
    borderRadius: 24, padding: 36,
    alignItems: 'center', gap: 14,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.10)',
    minWidth: 200,
  },
  loadingSpinnerRing: {
    width: 64, height: 64, borderRadius: 32,
    backgroundColor: 'rgba(255,255,255,0.08)',
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.14)',
  },
  loadingTitle: { fontSize: 16, fontWeight: '800', color: '#FFFFFF' },
  loadingText:  { fontSize: 13, color: 'rgba(255,255,255,0.50)' },

  /* ── WebView Modal ── */
  webViewContainer: { flex: 1, backgroundColor: '#FFFFFF' },
  webViewHeader: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingTop: 52, paddingBottom: 16, paddingHorizontal: 16,
  },
  wvBackCircle: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.10)',
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.18)',
  },
  webViewCardLine: {
    height: 3, backgroundColor: '#2E6CB8',
    shadowColor: '#4A90D9', shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.70, shadowRadius: 8, elevation: 6,
  },
  webViewTitle: { fontSize: 16, fontWeight: '700', color: '#FFFFFF' },
  webView: { flex: 1 },
  webViewLoading: {
    position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
    justifyContent: 'center', alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
});