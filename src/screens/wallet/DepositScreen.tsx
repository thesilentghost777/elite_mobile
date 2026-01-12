import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Alert,
  KeyboardAvoidingView,
  Platform,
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

const AMOUNTS = [6500, 10000, 26500, 65000];

export const DepositScreen: React.FC<DepositScreenProps> = ({ navigation }) => {
  const { initiateDeposit, checkPaymentStatus, fetchBalance, isLoading } = useWalletStore();
  const [amount, setAmount] = useState('');
  const [showWebView, setShowWebView] = useState(false);
  const [showLoadingScreen, setShowLoadingScreen] = useState(false);
  const [paymentUrl, setPaymentUrl] = useState('');
  const [paymentToken, setPaymentToken] = useState('');
  const [isCheckingStatus, setIsCheckingStatus] = useState(false);

  const handleInitiateDeposit = async () => {
    const montant = parseInt(amount);
    if (!montant || montant < 650) {
      Alert.alert('Erreur', 'Le montant minimum est de 650 FCFA');
      return;
    }

    try {
      // Afficher l'écran de chargement
      setShowLoadingScreen(true);
      
      const result = await initiateDeposit(montant);
      
      if (result.success && result.data?.payment_url) {
        setPaymentUrl(result.data.payment_url);
        setPaymentToken(result.data.payment_token);
        
        // Masquer le loading et afficher la WebView
        setShowLoadingScreen(false);
        setShowWebView(true);
      } else {
        setShowLoadingScreen(false);
        Alert.alert('Erreur', 'Impossible d\'initier le paiement');
      }
    } catch (error: any) {
      setShowLoadingScreen(false);
      Alert.alert(
        'Erreur', 
        error.response?.data?.message || 'Erreur lors de l\'initiation du paiement'
      );
    }
  };

  const handleWebViewNavigationStateChange = async (navState: any) => {
    const { url } = navState;
    
    // Détecter si l'utilisateur est revenu à la page de retour
    if (url.includes('/payment/return') || url.includes('callback')) {
      console.log('🔄 Retour détecté, vérification du statut...');
      await checkAndHandlePaymentStatus();
    }
  };

  const checkAndHandlePaymentStatus = async () => {
    if (isCheckingStatus) return;
    
    setIsCheckingStatus(true);
    
    try {
      const statusResult = await checkPaymentStatus(paymentToken);
      
      console.log('📊 Statut du paiement:', statusResult);
      
      if (statusResult.success && statusResult.data) {
        const statut = statusResult.data.statut;
        
        if (statut === 'paid' || statut === 'complete') {
          // Paiement réussi
          setShowWebView(false);
          await fetchBalance(); // Rafraîchir le solde
          
          Alert.alert(
            '✅ Paiement réussi',
            `Votre compte a été crédité de ${statusResult.data.montant} FCFA`,
            [
              {
                text: 'OK',
                onPress: () => navigation.goBack(),
              },
            ]
          );
        } else if (statut === 'failure' || statut === 'echoue' || statut === 'annule') {
          // Paiement échoué
          setShowWebView(false);
          Alert.alert(
            '❌ Paiement échoué',
            'Le paiement n\'a pas pu être effectué. Veuillez réessayer.',
            [{ text: 'OK' }]
          );
        } else if (statut === 'en_attente' || statut === 'pending') {
          // Toujours en attente
          console.log('⏳ Paiement en cours...');
        }
      }
    } catch (error) {
      console.error('Erreur lors de la vérification:', error);
    } finally {
      setIsCheckingStatus(false);
    }
  };

  const handleCloseWebView = () => {
    Alert.alert(
      'Annuler le paiement',
      'Êtes-vous sûr de vouloir annuler ce paiement ?',
      [
        { text: 'Non', style: 'cancel' },
        {
          text: 'Oui',
          onPress: () => {
            setShowWebView(false);
            setPaymentUrl('');
            setPaymentToken('');
          },
          style: 'destructive',
        },
      ]
    );
  };

  const pointsEquivalent = Math.floor(parseInt(amount || '0') / 650);

  return (
    <>
      <SafeAreaProvider>
        <SafeAreaView style={styles.container}>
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
          <Text style={styles.headerTitle}>Recharger</Text>
          <View style={{ width: 24 }} />
        </LinearGradient>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          <Card style={styles.card}>
            <Text style={styles.label}>Montant (FCFA)</Text>
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.input}
                value={amount}
                onChangeText={setAmount}
                placeholder="0"
                keyboardType="numeric"
                placeholderTextColor={COLORS.gray400}
              />
              <Text style={styles.currency}>FCFA</Text>
            </View>

            {pointsEquivalent > 0 && (
              <View style={styles.conversionBox}>
                <Ionicons name="swap-vertical" size={20} color={COLORS.primary} />
                <Text style={styles.conversionText}>
                  Vous recevrez <Text style={styles.conversionValue}>{pointsEquivalent} points</Text>
                </Text>
              </View>
            )}

            <Text style={styles.quickLabel}>Montants rapides</Text>
            <View style={styles.quickAmounts}>
              {AMOUNTS.map((amt) => (
                <TouchableOpacity
                  key={amt}
                  style={[
                    styles.quickAmount,
                    amount === amt.toString() && styles.quickAmountActive
                  ]}
                  onPress={() => setAmount(amt.toString())}
                >
                  <Text style={[
                    styles.quickAmountText,
                    amount === amt.toString() && styles.quickAmountTextActive
                  ]}>
                    {amt.toLocaleString()}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.infoBox}>
              <Ionicons name="information-circle" size={20} color={COLORS.info} />
              <Text style={styles.infoText}>
                Taux de conversion : 650 FCFA = 1 point
              </Text>
            </View>

            <View style={[styles.infoBox, { backgroundColor: `${COLORS.success}10`, marginTop: SPACING.md }]}>
              <Ionicons name="shield-checkmark" size={20} color={COLORS.success} />
              <Text style={[styles.infoText, { color: COLORS.success }]}>
                Paiement sécurisé via MoneyFusion (Orange Money, MTN Mobile Money)
              </Text>
            </View>
          </Card>

          <Button
            title="Procéder au paiement"
            onPress={handleInitiateDeposit}
            loading={isLoading}
            disabled={!amount || parseInt(amount) < 650}
            style={styles.button}
          />
        </ScrollView>
      </SafeAreaView>
    </SafeAreaProvider>

      {/* Loading Screen Modal */}
      <Modal
        visible={showLoadingScreen}
        transparent={true}
        animationType="fade"
      >
        <View style={styles.loadingScreenContainer}>
          <LinearGradient
            colors={[COLORS.primary, COLORS.primaryLight]}
            style={styles.loadingScreenGradient}
          >
            <View style={styles.loadingContent}>
              <View style={styles.loadingIconContainer}>
                <Ionicons name="card-outline" size={60} color={COLORS.white} />
              </View>
              
              <ActivityIndicator 
                size="large" 
                color={COLORS.white} 
                style={styles.loadingSpinner}
              />
              
              <Text style={styles.loadingTitle}>Initialisation du paiement</Text>
              <Text style={styles.loadingSubtitle}>
                Connexion sécurisée à MoneyFusion...
              </Text>
              
              <View style={styles.loadingDots}>
                <View style={[styles.dot, styles.dotAnimated]} />
                <View style={[styles.dot, styles.dotAnimated, styles.dotDelay1]} />
                <View style={[styles.dot, styles.dotAnimated, styles.dotDelay2]} />
              </View>
            </View>
          </LinearGradient>
        </View>
      </Modal>

      {/* WebView Modal pour le paiement */}
      <Modal
        visible={showWebView}
        animationType="slide"
        onRequestClose={handleCloseWebView}
      >
        <View style={styles.webViewContainer}>
          <View style={styles.webViewHeader}>
            <TouchableOpacity onPress={handleCloseWebView} style={styles.closeButton}>
              <Ionicons name="close" size={28} color={COLORS.white} />
            </TouchableOpacity>
            <Text style={styles.webViewTitle}>Paiement MoneyFusion</Text>
            <View style={{ width: 28 }} />
          </View>

          {isCheckingStatus && (
            <View style={styles.checkingOverlay}>
              <ActivityIndicator size="large" color={COLORS.primary} />
              <Text style={styles.checkingText}>Vérification du paiement...</Text>
            </View>
          )}

          <WebView
            source={{ uri: paymentUrl }}
            style={styles.webView}
            onNavigationStateChange={handleWebViewNavigationStateChange}
            startInLoadingState={true}
            renderLoading={() => (
              <View style={styles.loadingContainer}>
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
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: SPACING.lg,
  },
  backButton: {
    padding: SPACING.xs,
  },
  headerTitle: {
    fontSize: FONTS.sizes.xl,
    fontWeight: 'bold',
    color: COLORS.white,
  },
  content: {
    flex: 1,
    padding: SPACING.lg,
  },
  card: {
    marginBottom: SPACING.xl,
  },
  label: {
    fontSize: FONTS.sizes.md,
    color: COLORS.gray600,
    marginBottom: SPACING.sm,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.gray100,
    borderRadius: RADIUS.xl,
    paddingHorizontal: SPACING.lg,
  },
  input: {
    flex: 1,
    fontSize: 32,
    fontWeight: 'bold',
    color: COLORS.black,
    paddingVertical: SPACING.lg,
  },
  currency: {
    fontSize: FONTS.sizes.lg,
    color: COLORS.gray700,
    fontWeight: '600',
  },
  conversionBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: `${COLORS.primary}10`,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    marginTop: SPACING.md,
    gap: SPACING.sm,
  },
  conversionText: {
    fontSize: FONTS.sizes.md,
    color: COLORS.gray600,
  },
  conversionValue: {
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  quickLabel: {
    fontSize: FONTS.sizes.md,
    color: COLORS.gray600,
    marginTop: SPACING.xl,
    marginBottom: SPACING.sm,
  },
  quickAmounts: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  quickAmount: {
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.lg,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.gray100,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  quickAmountActive: {
    backgroundColor: `${COLORS.primary}15`,
    borderColor: COLORS.primary,
  },
  quickAmountText: {
    fontSize: FONTS.sizes.md,
    color: COLORS.gray600,
  },
  quickAmountTextActive: {
    color: COLORS.primary,
    fontWeight: 'bold',
  },
  infoBox: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: SPACING.xl,
    padding: SPACING.md,
    backgroundColor: `${COLORS.info}10`,
    borderRadius: RADIUS.lg,
    gap: SPACING.sm,
  },
  infoText: {
    flex: 1,
    fontSize: FONTS.sizes.sm,
    color: COLORS.info,
  },
  button: {
    marginBottom: SPACING.xxl,
  },
  // Loading Screen Styles
  loadingScreenContainer: {
    flex: 1,
  },
  loadingScreenGradient: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingContent: {
    alignItems: 'center',
    padding: SPACING.xxl,
  },
  loadingIconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },
  loadingSpinner: {
    marginVertical: SPACING.xl,
  },
  loadingTitle: {
    fontSize: FONTS.sizes.xxl,
    fontWeight: 'bold',
    color: COLORS.white,
    marginBottom: SPACING.sm,
    textAlign: 'center',
  },
  loadingSubtitle: {
    fontSize: FONTS.sizes.md,
    color: 'rgba(255, 255, 255, 0.9)',
    textAlign: 'center',
    marginBottom: SPACING.xl,
  },
  loadingDots: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginTop: SPACING.lg,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: COLORS.white,
  },
  dotAnimated: {
    opacity: 0.3,
  },
  dotDelay1: {
    opacity: 0.6,
  },
  dotDelay2: {
    opacity: 0.9,
  },
  // WebView Styles
  webViewContainer: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  webViewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.primary,
    paddingTop: 50,
    paddingBottom: 15,
    paddingHorizontal: SPACING.lg,
  },
  closeButton: {
    padding: SPACING.xs,
  },
  webViewTitle: {
    fontSize: FONTS.sizes.lg,
    fontWeight: 'bold',
    color: COLORS.white,
  },
  webView: {
    flex: 1,
  },
  loadingContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.white,
  },
  checkingOverlay: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: [{ translateX: -75 }, { translateY: -50 }],
    backgroundColor: COLORS.white,
    padding: SPACING.xl,
    borderRadius: RADIUS.xl,
    alignItems: 'center',
    zIndex: 1000,
    ...SHADOWS.large,
    width: 150,
  },
  checkingText: {
    marginTop: SPACING.md,
    fontSize: FONTS.sizes.sm,
    color: COLORS.gray600,
    textAlign: 'center',
  },
});