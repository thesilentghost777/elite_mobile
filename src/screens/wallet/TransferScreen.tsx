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
import { COLORS, FONTS, SPACING, RADIUS } from '../../constants/theme';
import { Button, Card, ConfirmUserModal } from '../../components';
import { useWalletStore } from '../../store/walletStore';

interface TransferScreenProps {
  navigation: any;
}

export const TransferScreen: React.FC<TransferScreenProps> = ({ navigation }) => {
  const { findUser, transfer, balance, isLoading } = useWalletStore();
  const [step, setStep] = useState<'phone' | 'amount' | 'confirm'>('phone');
  const [phone, setPhone] = useState('');
  const [points, setPoints] = useState('');
  const [motif, setMotif] = useState('');
  const [recipient, setRecipient] = useState<any>(null);
  const [searching, setSearching] = useState(false);

  const handleSearchUser = async () => {
    if (!phone.trim()) {
      Alert.alert('Erreur', 'Veuillez entrer un numéro de téléphone');
      return;
    }

    try {
      setSearching(true);
      const user = await findUser(phone.trim());
      setRecipient(user);
      setStep('amount');
    } catch (error: any) {
      Alert.alert('Erreur', error.response?.data?.message || 'Utilisateur non trouvé');
    } finally {
      setSearching(false);
    }
  };

  const handleContinue = () => {
    const amount = parseInt(points);
    if (!amount || amount <= 0) {
      Alert.alert('Erreur', 'Veuillez entrer un montant valide');
      return;
    }
    if (amount > balance) {
      Alert.alert('Erreur', 'Solde insuffisant');
      return;
    }
    setStep('confirm');
  };

  const handleTransfer = async () => {
    try {
      const result = await transfer(phone, parseInt(points), motif);
      Alert.alert(
        'Succès',
        `Transfert de ${points} points effectué vers ${recipient.prenom} ${recipient.nom}`,
        [{ text: 'OK', onPress: () => navigation.goBack() }]
      );
    } catch (error: any) {
      Alert.alert('Erreur', error.response?.data?.message || 'Erreur lors du transfert');
    }
  };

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
          onPress={() => {
            if (step === 'phone') navigation.goBack();
            else if (step === 'amount') setStep('phone');
            else setStep('amount');
          }}
        >
          <Ionicons name="arrow-back" size={24} color={COLORS.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Transfert</Text>
        <View style={{ width: 24 }} />
      </LinearGradient>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Progress */}
        <View style={styles.progress}>
          {['Destinataire', 'Montant', 'Confirmation'].map((label, index) => (
            <View key={index} style={styles.progressItem}>
              <View style={[
                styles.progressDot,
                (step === 'phone' && index === 0) ||
                (step === 'amount' && index <= 1) ||
                (step === 'confirm' && index <= 2)
                  ? styles.progressDotActive
                  : {}
              ]}>
                {index < (['phone', 'amount', 'confirm'].indexOf(step)) && (
                  <Ionicons name="checkmark" size={12} color={COLORS.white} />
                )}
              </View>
              <Text style={[
                styles.progressLabel,
                step === (['phone', 'amount', 'confirm'][index]) && styles.progressLabelActive
              ]}>
                {label}
              </Text>
            </View>
          ))}
        </View>

        {step === 'phone' && (
          <Card style={styles.card}>
            <Text style={styles.label}>Numéro de téléphone du destinataire</Text>
            <View style={styles.inputContainer}>
              <Ionicons name="call" size={20} color={COLORS.gray400} />
              <TextInput
                style={styles.input}
                value={phone}
                onChangeText={setPhone}
                placeholder="6XXXXXXXX"
                keyboardType="phone-pad"
                placeholderTextColor={COLORS.gray400}
              />
            </View>
            <Button
              title="Rechercher"
              onPress={handleSearchUser}
              loading={searching}
              style={styles.button}
            />
          </Card>
        )}

        {step === 'amount' && recipient && (
          <>
            <Card style={styles.recipientCard}>
              <View style={styles.recipientAvatar}>
                <Text style={styles.recipientInitials}>
                  {recipient.prenom?.charAt(0)}{recipient.nom?.charAt(0)}
                </Text>
              </View>
              <View style={styles.recipientInfo}>
                <Text style={styles.recipientName}>
                  {recipient.prenom} {recipient.nom}
                </Text>
                <Text style={styles.recipientCity}>{recipient.ville}</Text>
              </View>
              <Ionicons name="checkmark-circle" size={24} color={COLORS.success} />
            </Card>

            <Card style={styles.card}>
              <Text style={styles.label}>Montant à transférer (points)</Text>
              <View style={styles.inputContainer}>
                <TextInput
                  style={[styles.input, styles.amountInput]}
                  value={points}
                  onChangeText={setPoints}
                  placeholder="0"
                  keyboardType="numeric"
                  placeholderTextColor={COLORS.gray400}
                />
                <Text style={styles.unit}>pts</Text>
              </View>
              <Text style={styles.balanceHint}>
                Solde disponible : {balance.toFixed(2)} pts
              </Text>

              <Text style={[styles.label, { marginTop: SPACING.lg }]}>Motif (optionnel)</Text>
              <TextInput
                style={styles.motifInput}
                value={motif}
                onChangeText={setMotif}
                placeholder="Ex: Aide pour formation"
                placeholderTextColor={COLORS.gray400}
                multiline
              />

              <Button
                title="Continuer"
                onPress={handleContinue}
                disabled={!points || parseInt(points) <= 0}
                style={styles.button}
              />
            </Card>
          </>
        )}

        {step === 'confirm' && recipient && (
          <Card style={styles.card}>
            <View style={styles.confirmIcon}>
              <Ionicons name="send" size={48} color={COLORS.primary} />
            </View>
            <Text style={styles.confirmTitle}>Confirmer le transfert</Text>
            
            <View style={styles.confirmDetails}>
              <View style={styles.confirmRow}>
                <Text style={styles.confirmLabel}>Destinataire</Text>
                <Text style={styles.confirmValue}>
                  {recipient.prenom} {recipient.nom}
                </Text>
              </View>
              <View style={styles.confirmRow}>
                <Text style={styles.confirmLabel}>Montant</Text>
                <Text style={[styles.confirmValue, { color: COLORS.primary }]}>
                  {points} points
                </Text>
              </View>
              {motif && (
                <View style={styles.confirmRow}>
                  <Text style={styles.confirmLabel}>Motif</Text>
                  <Text style={styles.confirmValue}>{motif}</Text>
                </View>
              )}
            </View>

            <Button
              title="Confirmer le transfert"
              onPress={handleTransfer}
              loading={isLoading}
              style={styles.button}
            />
          </Card>
        )}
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
  progress: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SPACING.xl,
  },
  progressItem: {
    alignItems: 'center',
    flex: 1,
  },
  progressDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.gray300,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.xs,
  },
  progressDotActive: {
    backgroundColor: COLORS.primary,
  },
  progressLabel: {
    fontSize: FONTS.sizes.xs,
    color: COLORS.gray400,
  },
  progressLabelActive: {
    color: COLORS.primary,
    fontWeight: '600',
  },
  card: {
    marginBottom: SPACING.lg,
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
    gap: SPACING.sm,
  },
  input: {
    flex: 1,
    fontSize: FONTS.sizes.lg,
    color: COLORS.black,
    paddingVertical: SPACING.md,
  },
  amountInput: {
    fontSize: 32,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  unit: {
    fontSize: FONTS.sizes.lg,
    color: COLORS.gray500,
    fontWeight: '600',
  },
  balanceHint: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.gray500,
    marginTop: SPACING.sm,
    textAlign: 'right',
  },
  motifInput: {
    backgroundColor: COLORS.gray100,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    fontSize: FONTS.sizes.md,
    color: COLORS.black,
    minHeight: 80,
    textAlignVertical: 'top',
  },
  button: {
    marginTop: SPACING.xl,
  },
  recipientCard: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  recipientAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  recipientInitials: {
    fontSize: FONTS.sizes.lg,
    fontWeight: 'bold',
    color: COLORS.white,
  },
  recipientInfo: {
    flex: 1,
  },
  recipientName: {
    fontSize: FONTS.sizes.lg,
    fontWeight: 'bold',
    color: COLORS.black,
  },
  recipientCity: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.gray500,
  },
  confirmIcon: {
    alignSelf: 'center',
    marginBottom: SPACING.lg,
  },
  confirmTitle: {
    fontSize: FONTS.sizes.xl,
    fontWeight: 'bold',
    color: COLORS.black,
    textAlign: 'center',
    marginBottom: SPACING.xl,
  },
  confirmDetails: {
    backgroundColor: COLORS.gray100,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
  },
  confirmRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray200,
  },
  confirmLabel: {
    fontSize: FONTS.sizes.md,
    color: COLORS.gray500,
  },
  confirmValue: {
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
    color: COLORS.black,
  },
});
