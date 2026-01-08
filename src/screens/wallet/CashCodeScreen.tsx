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
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONTS, SPACING, RADIUS } from '../../constants/theme';
import { Button, Card } from '../../components';
import { useWalletStore } from '../../store/walletStore';

interface CashCodeScreenProps {
  navigation: any;
}

export const CashCodeScreen: React.FC<CashCodeScreenProps> = ({ navigation }) => {
  const { useCashCode, isLoading } = useWalletStore();
  const [code, setCode] = useState('');

  const handleSubmit = async () => {
    if (!code.trim()) {
      Alert.alert('Erreur', 'Veuillez entrer un code caisse');
      return;
    }

    try {
      const result = await useCashCode(code.trim());
      Alert.alert(
        'Succès',
        `Code utilisé avec succès !\nVous avez reçu ${result.points_credites} points.`,
        [{ text: 'OK', onPress: () => navigation.goBack() }]
      );
    } catch (error: any) {
      Alert.alert('Erreur', error.response?.data?.message || 'Code invalide ou déjà utilisé');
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
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color={COLORS.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Code Caisse</Text>
        <View style={{ width: 24 }} />
      </LinearGradient>

      <View style={styles.content}>
        <Card style={styles.card}>
          <View style={styles.iconContainer}>
            <LinearGradient
              colors={[COLORS.warning, '#FFB347']}
              style={styles.iconGradient}
            >
              <Ionicons name="ticket" size={48} color={COLORS.white} />
            </LinearGradient>
          </View>

          <Text style={styles.title}>Entrez votre code caisse</Text>
          <Text style={styles.description}>
            Les codes caisse sont générés par l'administration et vous permettent 
            de recharger votre compte en points.
          </Text>

          <TextInput
            style={styles.input}
            value={code}
            onChangeText={setCode}
            placeholder="CASH-XXXXXXXX"
            placeholderTextColor={COLORS.gray400}
            autoCapitalize="characters"
          />

          <View style={styles.infoBox}>
            <Ionicons name="information-circle" size={20} color={COLORS.info} />
            <Text style={styles.infoText}>
              Chaque code caisse ne peut être utilisé qu'une seule fois.
            </Text>
          </View>
        </Card>

        <Button
          title="Valider le code"
          onPress={handleSubmit}
          loading={isLoading}
          disabled={!code.trim()}
          style={styles.button}
        />
      </View>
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
    alignItems: 'center',
    paddingVertical: SPACING.xxl,
  },
  iconContainer: {
    marginBottom: SPACING.xl,
  },
  iconGradient: {
    width: 100,
    height: 100,
    borderRadius: 50,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: FONTS.sizes.xl,
    fontWeight: 'bold',
    color: COLORS.black,
    marginBottom: SPACING.sm,
  },
  description: {
    fontSize: FONTS.sizes.md,
    color: COLORS.gray500,
    textAlign: 'center',
    marginBottom: SPACING.xl,
    lineHeight: 22,
  },
  input: {
    width: '100%',
    backgroundColor: COLORS.gray100,
    borderRadius: RADIUS.xl,
    paddingVertical: SPACING.lg,
    paddingHorizontal: SPACING.xl,
    fontSize: FONTS.sizes.xl,
    fontWeight: 'bold',
    color: COLORS.black,
    textAlign: 'center',
    letterSpacing: 2,
  },
  infoBox: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: SPACING.lg,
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
    marginTop: SPACING.xl,
  },
});
