// screens/trial/TrialBlockScreen.tsx
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONTS, SPACING, RADIUS } from '../../constants/theme';

interface Props {
  tabName: string;
  tabIcon: string;
  onActivatePress: () => void;
}

export const TrialBlockScreen: React.FC<Props> = ({ tabName, tabIcon, onActivatePress }) => {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <View style={styles.lockCircle}>
          <Ionicons name="lock-closed" size={48} color={COLORS.gray400} />
        </View>
        <Text style={styles.title}>Accès restreint</Text>
        <Text style={styles.subtitle}>
          La section <Text style={styles.tabName}>{tabName}</Text> nécessite un compte activé.
        </Text>
        <Text style={styles.description}>
          Activez votre compte pour seulement 1 000 FCFA et accédez à toutes les fonctionnalités.
        </Text>

        <TouchableOpacity style={styles.activateBtn} onPress={onActivatePress} activeOpacity={0.8}>
          <Ionicons name="rocket-outline" size={20} color={COLORS.white} />
          <Text style={styles.activateBtnText}>Activer mon compte — 1 000 F</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.xl,
  },
  lockCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: COLORS.gray100,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.xl,
  },
  title: {
    fontSize: FONTS.sizes.xxl,
    fontWeight: 'bold',
    color: COLORS.black,
    marginBottom: SPACING.sm,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: FONTS.sizes.md,
    color: COLORS.gray600,
    textAlign: 'center',
    marginBottom: SPACING.md,
  },
  tabName: {
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  description: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.gray500,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: SPACING.xxl,
  },
  activateBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    backgroundColor: COLORS.primary,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.xl,
    borderRadius: RADIUS.lg,
  },
  activateBtnText: {
    color: COLORS.white,
    fontSize: FONTS.sizes.md,
    fontWeight: 'bold',
  },
});