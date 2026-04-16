import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONTS, SPACING, RADIUS } from '../../constants/theme';
import { Button, Input, AlertModal } from '../../components';
import { useAuthStore } from '../../store/authStore';
import { api } from '../../services/api';

interface RegisterScreenProps {
  navigation: any;
}

const NIVEAUX = [
  { value: 'primaire', label: 'Niveau Primaire' },
  { value: 'secondaire', label: 'Niveau Secondaire' },
  { value: 'universitaire', label: 'Niveau Universitaire' },
];
export const RegisterScreen: React.FC<RegisterScreenProps> = ({ navigation }) => {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [checkingCode, setCheckingCode] = useState(false);
  
  const [formData, setFormData] = useState({
    nom: '',
    prenom: '',
    telephone: '',
    email: '',
    dernier_diplome: '',
    ville: '',
    password: '',
    password_confirmation: '',
    referral_code: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [alert, setAlert] = useState<{
    visible: boolean;
    type: 'success' | 'error';
    title: string;
    message: string;
  }>({ visible: false, type: 'error', title: '', message: '' });

  const { register } = useAuthStore();

  const updateForm = (key: string, value: string) => {
    setFormData({ ...formData, [key]: value });
    if (errors[key]) {
      setErrors({ ...errors, [key]: '' });
    }
  };

  const validateStep1 = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.nom.trim()) newErrors.nom = 'Le nom est requis';
    if (!formData.prenom.trim()) newErrors.prenom = 'Le prénom est requis';
    if (!formData.telephone.trim()) newErrors.telephone = 'Le téléphone est requis';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateStep2 = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.dernier_diplome) newErrors.dernier_diplome = 'Sélectionnez un diplôme';
    if (!formData.ville.trim()) newErrors.ville = 'La ville est requise';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateStep3 = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.password.trim()) newErrors.password = 'Le mot de passe est requis';
    if (formData.password.length < 6) newErrors.password = 'Au moins 6 caractères';
    if (formData.password !== formData.password_confirmation) {
      newErrors.password_confirmation = 'Les mots de passe ne correspondent pas';
    }
    if (!formData.referral_code.trim()) {
      newErrors.referral_code = 'Le code de parrainage est requis';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const checkReferralCode = async () => {
    if (!formData.referral_code.trim()) return;
    setCheckingCode(true);
    try {
      const response = await api.checkReferralCode(formData.referral_code);
      if (!response.data.data.valid) {
        setErrors({ ...errors, referral_code: 'Code invalide' });
      }
    } catch (error) {
      setErrors({ ...errors, referral_code: 'Code invalide' });
    } finally {
      setCheckingCode(false);
    }
  };

  const useDefaultCode = () => {
    updateForm('referral_code', 'ELITE2026');
  };

  const nextStep = () => {
    if (step === 1 && validateStep1()) setStep(2);
    else if (step === 2 && validateStep2()) setStep(3);
  };

  const handleRegister = async () => {
    if (!validateStep3()) return;

    setLoading(true);
    try {
      await register(formData);
      setAlert({
        visible: true,
        type: 'success',
        title: 'Inscription réussie !',
        message: 'Bienvenue sur Elite 2.0',
      });
    } catch (error: any) {
      setAlert({
        visible: true,
        type: 'error',
        title: 'Erreur',
        message: error.message || "Erreur lors de l'inscription",
      });
    } finally {
      setLoading(false);
    }
  };

  const renderStep1 = () => (
    <>
      <Input
        label="Nom"
        placeholder="Votre nom"
        value={formData.nom}
        onChangeText={(v) => updateForm('nom', v)}
        icon="person-outline"
        error={errors.nom}
      />
      <Input
        label="Prénom"
        placeholder="Votre prénom"
        value={formData.prenom}
        onChangeText={(v) => updateForm('prenom', v)}
        icon="person-outline"
        error={errors.prenom}
      />
      <Input
        label="Téléphone"
        placeholder="6XXXXXXXX"
        value={formData.telephone}
        onChangeText={(v) => updateForm('telephone', v)}
        keyboardType="phone-pad"
        icon="call-outline"
        error={errors.telephone}
      />
      <Input
        label="Email (optionnel)"
        placeholder="votre@email.com"
        value={formData.email}
        onChangeText={(v) => updateForm('email', v)}
        keyboardType="email-address"
        icon="mail-outline"
      />
    </>
  );

  const renderStep2 = () => (
  <>
    <Text style={styles.label}>Niveau d'études</Text>
    <View style={styles.diplomeGrid}>
      {NIVEAUX.map((niveau) => (
        <TouchableOpacity
          key={niveau.value}
          style={[
            styles.diplomeItem,
            formData.dernier_diplome === niveau.value && styles.diplomeItemSelected,
          ]}
          onPress={() => updateForm('dernier_diplome', niveau.value)}
        >
          <Ionicons
            name={formData.dernier_diplome === niveau.value ? 'checkmark-circle' : 'school-outline'}
            size={24}
            color={formData.dernier_diplome === niveau.value ? COLORS.white : COLORS.primary}
          />
          <Text
            style={[
              styles.diplomeText,
              formData.dernier_diplome === niveau.value && styles.diplomeTextSelected,
            ]}
          >
            {niveau.label}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
    {errors.dernier_diplome && <Text style={styles.error}>{errors.dernier_diplome}</Text>}

    <Input
      label="Ville de résidence"
      placeholder="Ex: Douala, Yaoundé..."
      value={formData.ville}
      onChangeText={(v) => updateForm('ville', v)}
      icon="location-outline"
      error={errors.ville}
      style={{ marginTop: SPACING.lg }}
    />
  </>
);

  const renderStep3 = () => (
    <>
      <Input
        label="Mot de passe"
        placeholder="Minimum 6 caractères"
        value={formData.password}
        onChangeText={(v) => updateForm('password', v)}
        secureTextEntry
        icon="lock-closed-outline"
        error={errors.password}
      />
      <Input
        label="Confirmer le mot de passe"
        placeholder="Retapez votre mot de passe"
        value={formData.password_confirmation}
        onChangeText={(v) => updateForm('password_confirmation', v)}
        secureTextEntry
        icon="lock-closed-outline"
        error={errors.password_confirmation}
      />
      <View style={styles.referralContainer}>
        <Input
          label="Code de parrainage"
          placeholder="Entrez le code"
          value={formData.referral_code}
          onChangeText={(v) => updateForm('referral_code', v)}
          icon="people-outline"
          error={errors.referral_code}
        />
        <TouchableOpacity style={styles.noCodeButton} onPress={useDefaultCode}>
          <Ionicons name="help-circle-outline" size={18} color={COLORS.secondary} />
          <Text style={styles.noCodeText}>Je n'ai pas de code</Text>
        </TouchableOpacity>
      </View>
    </>
  );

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
          onPress={() => (step > 1 ? setStep(step - 1) : navigation.goBack())}
        >
          <Ionicons name="arrow-back" size={24} color={COLORS.white} />
        </TouchableOpacity>
        <View style={styles.headerContent}>
          <Text style={styles.title}>Inscription</Text>
          <Text style={styles.subtitle}>Étape {step} sur 3</Text>
          <View style={styles.progressContainer}>
            {[1, 2, 3].map((i) => (
              <View
                key={i}
                style={[
                  styles.progressDot,
                  i <= step && styles.progressDotActive,
                ]}
              />
            ))}
          </View>
        </View>
      </LinearGradient>

      <ScrollView style={styles.form} showsVerticalScrollIndicator={false}>
        <View style={styles.formContent}>
          <Text style={styles.stepTitle}>
            {step === 1 && 'Informations personnelles'}
            {step === 2 && 'Niveau d\'études'}
            {step === 3 && 'Sécurité & Parrainage'}
          </Text>

          {step === 1 && renderStep1()}
          {step === 2 && renderStep2()}
          {step === 3 && renderStep3()}

          {step < 3 ? (
            <Button
              title="Continuer"
              onPress={nextStep}
              gradient
              style={styles.button}
            />
          ) : (
            <Button
              title="Créer mon compte"
              onPress={handleRegister}
              loading={loading}
              gradient
              style={styles.button}
            />
          )}

          <TouchableOpacity
            style={styles.loginLink}
            onPress={() => navigation.navigate('Login')}
          >
            <Text style={styles.loginText}>
              Déjà inscrit ? <Text style={styles.loginTextBold}>Se connecter</Text>
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      <AlertModal
        visible={alert.visible}
        type={alert.type}
        title={alert.title}
        message={alert.message}
        onClose={() => setAlert({ ...alert, visible: false })}
      />
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    paddingTop: 50,
    paddingBottom: SPACING.xl,
    borderBottomLeftRadius: RADIUS.xxl,
    borderBottomRightRadius: RADIUS.xxl,
  },
  backButton: {
    position: 'absolute',
    top: 50,
    left: SPACING.lg,
    zIndex: 1,
    padding: SPACING.sm,
  },
  headerContent: {
    alignItems: 'center',
    paddingTop: SPACING.lg,
  },
  title: {
    fontSize: FONTS.sizes.xxl,
    fontWeight: 'bold',
    color: COLORS.white,
    marginBottom: SPACING.xs,
  },
  subtitle: {
    fontSize: FONTS.sizes.md,
    color: 'rgba(255,255,255,0.8)',
    marginBottom: SPACING.md,
  },
  progressContainer: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  progressDot: {
    width: 40,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.3)',
  },
  progressDotActive: {
    backgroundColor: COLORS.white,
  },
  form: {
    flex: 1,
  },
  formContent: {
    padding: SPACING.xl,
  },
  stepTitle: {
    fontSize: FONTS.sizes.xl,
    fontWeight: 'bold',
    color: COLORS.black,
    marginBottom: SPACING.xl,
  },
  label: {
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
    color: COLORS.gray700,
    marginBottom: SPACING.sm,
  },
  diplomeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  diplomeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.lg,
    borderRadius: RADIUS.lg,
    borderWidth: 2,
    borderColor: COLORS.primary,
    backgroundColor: COLORS.white,
    gap: SPACING.sm,
  },
  diplomeItemSelected: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  diplomeText: {
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
    color: COLORS.primary,
  },
  diplomeTextSelected: {
    color: COLORS.white,
  },
  error: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.error,
    marginTop: SPACING.xs,
  },
  referralContainer: {
    marginBottom: SPACING.md,
  },
  noCodeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.sm,
  },
  noCodeText: {
    fontSize: FONTS.sizes.md,
    color: COLORS.secondary,
    fontWeight: '600',
    marginLeft: SPACING.xs,
  },
  button: {
    marginTop: SPACING.lg,
    marginBottom: SPACING.xl,
  },
  loginLink: {
    alignItems: 'center',
  },
  loginText: {
    fontSize: FONTS.sizes.lg,
    color: COLORS.gray500,
  },
  loginTextBold: {
    fontWeight: 'bold',
    color: COLORS.primary,
  },
});
