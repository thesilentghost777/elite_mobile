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
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../../constants/theme';
import { Button, Card } from '../../components';
import { useWalletStore } from '../../store/walletStore';

interface DepositScreenProps {
  navigation: any;
}

const AMOUNTS = [6500, 10000, 26500, 65000];

export const DepositScreen: React.FC<DepositScreenProps> = ({ navigation }) => {
  const { deposit, isLoading } = useWalletStore();
  const [amount, setAmount] = useState('');

  const handleDeposit = async () => {
    const montant = parseInt(amount);
    if (!montant || montant < 650) {
      Alert.alert('Erreur', 'Le montant minimum est de 650 FCFA');
      return;
    }

    try {
      const result = await deposit(montant);
      Alert.alert(
        'Succès',
        `Dépôt de ${montant} FCFA effectué.\nVous avez reçu ${result.points_credites} points.`,
        [{ text: 'OK', onPress: () => navigation.goBack() }]
      );
    } catch (error: any) {
      Alert.alert('Erreur', error.response?.data?.message || 'Erreur lors du dépôt');
    }
  };

  const pointsEquivalent = Math.floor(parseInt(amount || '0') / 650);

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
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
        </Card>

        <Button
          title="Confirmer le dépôt"
          onPress={handleDeposit}
          loading={isLoading}
          disabled={!amount || parseInt(amount) < 650}
          style={styles.button}
        />
      </ScrollView>
    </KeyboardAvoidingView>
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
    color: COLORS.gray650,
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
    fontWeight: '650',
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
});
