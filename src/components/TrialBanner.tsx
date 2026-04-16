// components/TrialBanner.tsx
import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTrialStore } from '../store/trialStore';
import { COLORS, FONTS, SPACING, RADIUS } from '../constants/theme';

interface Props {
  onActivatePress: () => void;
}

const formatTime = (seconds: number): string => {
  const m = Math.floor(seconds / 60).toString().padStart(2, '0');
  const s = (seconds % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
};

export const TrialBanner: React.FC<Props> = ({ onActivatePress }) => {
  const { accountActivated, trialExpired, trialRemainingSeconds, isInitialized } = useTrialStore();
  const pulseAnim = useRef(new Animated.Value(1)).current;

  // Animation de pulsation quand il reste moins d'1 minute
  useEffect(() => {
    const isUrgent = !accountActivated && !trialExpired && trialRemainingSeconds <= 60;

    if (isUrgent) {
      const pulse = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 1.03, duration: 500, useNativeDriver: true }),
          Animated.timing(pulseAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
        ])
      );
      pulse.start();
      return () => pulse.stop();
    } else {
      pulseAnim.setValue(1);
    }
  }, [trialRemainingSeconds <= 60, accountActivated, trialExpired]);

  // Compte activé → pas de bandeau
  if (accountActivated || !isInitialized) return null;

  // Trial expiré → bandeau rouge bloquant
  if (trialExpired) {
    return (
      <View style={styles.expiredBanner}>
        <View style={styles.leftRow}>
          <Ionicons name="lock-closed" size={16} color={COLORS.white} />
          <View style={styles.textBlock}>
            <Text style={styles.expiredTitle}>Accès limité</Text>
            <Text style={styles.expiredSub}>Activez votre compte pour continuer</Text>
          </View>
        </View>
        <TouchableOpacity style={styles.activateBtnRed} onPress={onActivatePress} activeOpacity={0.8}>
          <Text style={styles.activateBtnText}>Activer (1 000 F)</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const isUrgent = trialRemainingSeconds <= 60;

  return (
    <Animated.View
      style={[
        styles.trialBanner,
        isUrgent ? styles.urgentBanner : styles.normalBanner,
        { transform: [{ scale: pulseAnim }] },
      ]}
    >
      <View style={styles.leftRow}>
        <Ionicons name="timer-outline" size={16} color={COLORS.white} />
        <View style={styles.textBlock}>
          <Text style={styles.trialTitle}>
            {isUrgent ? '⚠️ Temps presque écoulé !' : 'Essai gratuit en cours'}
          </Text>
          <Text style={styles.trialTimer}>
            Temps restant : <Text style={styles.timerValue}>{formatTime(trialRemainingSeconds)}</Text>
          </Text>
        </View>
      </View>
      <TouchableOpacity style={styles.activateBtnWhite} onPress={onActivatePress} activeOpacity={0.8}>
        <Text style={[styles.activateBtnText, { color: isUrgent ? '#E53935' : COLORS.primary }]}>
          Activer
        </Text>
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  trialBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    marginHorizontal: SPACING.lg,
    marginBottom: SPACING.md,
    borderRadius: RADIUS.lg,
  },
  normalBanner: {
    backgroundColor: COLORS.primary,
  },
  urgentBanner: {
    backgroundColor: '#E53935',
  },
  expiredBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
    marginHorizontal: SPACING.lg,
    marginBottom: SPACING.md,
    borderRadius: RADIUS.lg,
    backgroundColor: '#212121',
    borderWidth: 1,
    borderColor: '#E53935',
  },
  leftRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: SPACING.sm,
  },
  textBlock: {
    flex: 1,
  },
  trialTitle: {
    fontSize: FONTS.sizes.xs,
    color: 'rgba(255,255,255,0.85)',
    fontWeight: '500',
  },
  trialTimer: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.white,
  },
  timerValue: {
    fontWeight: 'bold',
    fontSize: FONTS.sizes.md,
  },
  expiredTitle: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.white,
    fontWeight: 'bold',
  },
  expiredSub: {
    fontSize: FONTS.sizes.xs,
    color: 'rgba(255,255,255,0.7)',
  },
  activateBtnWhite: {
    backgroundColor: COLORS.white,
    paddingHorizontal: SPACING.md,
    paddingVertical: 5,
    borderRadius: RADIUS.full,
    marginLeft: SPACING.sm,
  },
  activateBtnRed: {
    backgroundColor: '#E53935',
    paddingHorizontal: SPACING.md,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
    marginLeft: SPACING.sm,
  },
  activateBtnText: {
    fontSize: FONTS.sizes.sm,
    fontWeight: 'bold',
    color: COLORS.white,
  },
});