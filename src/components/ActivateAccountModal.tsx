// components/ActivateAccountModal.tsx
import React, { useEffect } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  Animated,
  BackHandler,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTrialStore } from '../store/trialStore';
import { useWalletStore } from '../store/walletStore';
import { COLORS, FONTS, SPACING, RADIUS } from '../constants/theme';

interface Props {
  visible: boolean;
  /**
   * Si dismissable = false (trial expiré), l'utilisateur ne peut pas fermer le modal
   */
  dismissable?: boolean;
  onClose?: () => void;
  onActivated: () => void;
  navigation: any;
}

const ACTIVATION_COST = 1000;

export const ActivateAccountModal: React.FC<Props> = ({
  visible,
  dismissable = true,
  onClose,
  onActivated,
  navigation,
}) => {
  const { activateAccount, isLoading, trialExpired } = useTrialStore();
  const { equivalentFcfa, fetchBalance } = useWalletStore();

  const bounceAnim = new Animated.Value(0.8);

  useEffect(() => {
    if (visible) {
      Animated.spring(bounceAnim, {
        toValue: 1,
        friction: 6,
        tension: 100,
        useNativeDriver: true,
      }).start();
      fetchBalance();
    }
  }, [visible]);

  // Bloquer le bouton retour Android si non dismissable
  useEffect(() => {
    if (!dismissable && visible) {
      const sub = BackHandler.addEventListener('hardwareBackPress', () => true);
      return () => sub.remove();
    }
  }, [dismissable, visible]);

  const currentBalance = equivalentFcfa ?? 0;
  const hasSufficientBalance = currentBalance >= ACTIVATION_COST;

  const handleActivate = async () => {
    const result = await activateAccount();
    if (result.success) {
      Alert.alert(
        '🎉 Félicitations !',
        'Votre compte est maintenant activé. Profitez de toutes les fonctionnalités !',
        [{ text: 'Super !', onPress: onActivated }]
      );
    } else if (result.errorCode === 'INSUFFICIENT_BALANCE') {
      Alert.alert(
        'Solde insuffisant',
        `Vous avez ${currentBalance} FCFA. Rechargez au moins ${ACTIVATION_COST} FCFA pour activer votre compte.`,
        [
          { text: 'Annuler', style: 'cancel' },
          { text: 'Recharger', onPress: handleRecharge },
        ]
      );
    } else {
      Alert.alert('Erreur', result.message);
    }
  };

  const handleRecharge = () => {
    if (onClose) onClose();
    navigation.navigate('Deposit');
  };

  const handleClose = () => {
    if (!dismissable) return;
    if (onClose) onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={handleClose}
    >
      <View style={styles.overlay}>
        <Animated.View style={[styles.container, { transform: [{ scale: bounceAnim }] }]}>
          
          {/* Bouton fermer (seulement si dismissable) */}
          {dismissable && (
            <TouchableOpacity style={styles.closeBtn} onPress={handleClose}>
              <Ionicons name="close" size={22} color={COLORS.gray500} />
            </TouchableOpacity>
          )}

          {/* Icône */}
          <View style={styles.iconCircle}>
            <Ionicons name="rocket" size={40} color={COLORS.primary} />
          </View>

          {/* Titre */}
          <Text style={styles.title}>
            {trialExpired ? 'Période d\'essai terminée' : 'Activer votre compte'}
          </Text>
          <Text style={styles.subtitle}>
            {trialExpired
              ? 'Votre période d\'essai de 10 minutes est terminée. Activez votre compte pour continuer à utiliser l\'application.'
              : 'Débloquez un accès illimité à toutes les fonctionnalités.'}
          </Text>

          {/* Prix */}
          <View style={styles.priceRow}>
            <Text style={styles.priceLabel}>Frais d'activation</Text>
            <View style={styles.priceBadge}>
              <Text style={styles.priceValue}>1 000 FCFA</Text>
            </View>
          </View>

          {/* Solde actuel */}
          <View style={[
            styles.balanceRow,
            { backgroundColor: hasSufficientBalance ? '#E8F5E9' : '#FFF3E0' },
          ]}>
            <Ionicons
              name={hasSufficientBalance ? 'checkmark-circle' : 'warning-outline'}
              size={20}
              color={hasSufficientBalance ? '#43A047' : '#FF8F00'}
            />
            <Text style={[
              styles.balanceText,
              { color: hasSufficientBalance ? '#2E7D32' : '#E65100' },
            ]}>
              Votre solde : {currentBalance.toLocaleString()} FCFA
              {!hasSufficientBalance && ` (manque ${(ACTIVATION_COST - currentBalance).toLocaleString()} FCFA)`}
            </Text>
          </View>

          {/* Avantages */}
          <View style={styles.benefitsContainer}>
            {[
              { icon: 'infinite-outline', text: 'Accès illimité à l\'application' },
              { icon: 'swap-horizontal-outline', text: 'Transferts de points activés' },
              { icon: 'school-outline', text: 'Toutes les formations disponibles' },
              { icon: 'people-outline', text: 'Parrainage et récompenses' },
            ].map((item) => (
              <View key={item.text} style={styles.benefitRow}>
                <Ionicons name={item.icon as any} size={16} color={COLORS.primary} />
                <Text style={styles.benefitText}>{item.text}</Text>
              </View>
            ))}
          </View>

          {/* CTA */}
          {hasSufficientBalance ? (
            <TouchableOpacity
              style={[styles.primaryBtn, isLoading && { opacity: 0.7 }]}
              onPress={handleActivate}
              disabled={isLoading}
              activeOpacity={0.8}
            >
              {isLoading ? (
                <ActivityIndicator color={COLORS.white} size="small" />
              ) : (
                <>
                  <Ionicons name="rocket-outline" size={20} color={COLORS.white} />
                  <Text style={styles.primaryBtnText}>Activer maintenant — 1 000 F</Text>
                </>
              )}
            </TouchableOpacity>
          ) : (
            <>
              <TouchableOpacity
                style={styles.rechargeBtn}
                onPress={handleRecharge}
                activeOpacity={0.8}
              >
                <Ionicons name="wallet-outline" size={20} color={COLORS.white} />
                <Text style={styles.primaryBtnText}>Recharger mon compte</Text>
              </TouchableOpacity>
              <Text style={styles.rechargeHint}>
                Rechargez 1 000 FCFA puis revenez activer votre compte.
              </Text>
            </>
          )}

          {/* Bouton "Plus tard" seulement si dismissable ET trial pas expiré */}
          {dismissable && !trialExpired && (
            <TouchableOpacity onPress={handleClose} style={styles.laterBtn}>
              <Text style={styles.laterText}>Plus tard</Text>
            </TouchableOpacity>
          )}
        </Animated.View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.75)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
  },
  container: {
    backgroundColor: COLORS.white,
    borderRadius: 24,
    padding: SPACING.xl,
    width: '100%',
    alignItems: 'center',
  },
  closeBtn: {
    position: 'absolute',
    top: SPACING.md,
    right: SPACING.md,
    padding: SPACING.xs,
    zIndex: 10,
  },
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: `${COLORS.primary}15`,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
  },
  title: {
    fontSize: FONTS.sizes.xxl,
    fontWeight: 'bold',
    color: COLORS.black,
    textAlign: 'center',
    marginBottom: SPACING.sm,
  },
  subtitle: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.gray500,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: SPACING.lg,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    backgroundColor: `${COLORS.primary}10`,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
  },
  priceLabel: {
    fontSize: FONTS.sizes.md,
    color: COLORS.gray600,
  },
  priceBadge: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.md,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
  },
  priceValue: {
    fontSize: FONTS.sizes.md,
    fontWeight: 'bold',
    color: COLORS.white,
  },
  balanceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    width: '100%',
    borderRadius: RADIUS.md,
    padding: SPACING.sm,
    marginBottom: SPACING.lg,
  },
  balanceText: {
    fontSize: FONTS.sizes.sm,
    fontWeight: '600',
    flex: 1,
  },
  benefitsContainer: {
    width: '100%',
    marginBottom: SPACING.lg,
    gap: SPACING.sm,
  },
  benefitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  benefitText: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.gray600,
  },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primary,
    width: '100%',
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.lg,
    gap: SPACING.sm,
    marginBottom: SPACING.sm,
  },
  rechargeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FF8F00',
    width: '100%',
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.lg,
    gap: SPACING.sm,
    marginBottom: SPACING.sm,
  },
  primaryBtnText: {
    color: COLORS.white,
    fontSize: FONTS.sizes.md,
    fontWeight: 'bold',
  },
  rechargeHint: {
    fontSize: FONTS.sizes.xs,
    color: COLORS.gray400,
    textAlign: 'center',
    marginBottom: SPACING.sm,
  },
  laterBtn: {
    paddingVertical: SPACING.sm,
    marginTop: SPACING.xs,
  },
  laterText: {
    fontSize: FONTS.sizes.md,
    color: COLORS.gray400,
  },
});