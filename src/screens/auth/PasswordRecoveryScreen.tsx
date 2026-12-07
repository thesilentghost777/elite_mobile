import React, { useState } from 'react';
import {
  ActivityIndicator, KeyboardAvoidingView, Platform, StatusBar, StyleSheet,
  Text, TextInput, TouchableOpacity, View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../../services/api';

interface Props { navigation: any; }

export const PasswordRecoveryScreen: React.FC<Props> = ({ navigation }) => {
  const [telephone, setTelephone] = useState('');
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [step, setStep] = useState<'phone' | 'code'>('phone');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const requestCode = async () => {
    if (telephone.trim().length < 8 || loading) {
      setError('Saisissez un numéro de téléphone valide.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      await api.requestWhatsappPasswordReset(telephone.trim());
      setStep('code');
      setSuccess('Si ce numéro correspond à un compte, un code a été envoyé sur WhatsApp.');
    } catch (requestError: any) {
      setError(requestError?.response?.data?.message || 'Impossible de demander un code pour le moment.');
    } finally {
      setLoading(false);
    }
  };

  const resetPassword = async () => {
    if (!/^\d{6}$/.test(code)) {
      setError('Saisissez le code à 6 chiffres.');
      return;
    }
    if (password.length < 6 || password !== confirmation) {
      setError(password.length < 6 ? 'Le mot de passe doit contenir au moins 6 caractères.' : 'Les mots de passe ne correspondent pas.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      await api.resetPasswordWithWhatsappOtp({
        telephone: telephone.trim(),
        code,
        password,
        password_confirmation: confirmation,
      });
      setSuccess('Mot de passe modifié. Vous pouvez maintenant vous connecter.');
      setTimeout(() => navigation.navigate('Login'), 900);
    } catch (requestError: any) {
      setError(requestError?.response?.data?.message || 'Code invalide ou expiré. Recommencez.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <StatusBar barStyle="dark-content" />
      <TouchableOpacity style={styles.back} onPress={() => step === 'code' ? setStep('phone') : navigation.goBack()} accessibilityLabel="Retour">
        <Ionicons name="chevron-back" size={22} color="#172033" />
      </TouchableOpacity>
      <View style={styles.content}>
        <View style={styles.icon}><Ionicons name="key-outline" size={25} color="#263F73" /></View>
        <Text style={styles.title}>{step === 'phone' ? 'Mot de passe oublié ?' : 'Nouveau mot de passe'}</Text>
        <Text style={styles.subtitle}>
          {step === 'phone'
            ? 'Nous vous enverrons un code de vérification sur WhatsApp.'
            : 'Saisissez le code reçu puis choisissez un nouveau mot de passe.'}
        </Text>

        {step === 'phone' ? (
          <View style={styles.phoneRow}>
            <Text style={styles.prefix}>🇨🇲  +237</Text>
            <TextInput
              style={styles.input}
              value={telephone}
              onChangeText={value => setTelephone(value.replace(/[^\d+]/g, ''))}
              keyboardType="phone-pad"
              placeholder="6XXXXXXXX"
              placeholderTextColor="#98A2B3"
              maxLength={15}
              editable={!loading}
            />
          </View>
        ) : (
          <>
            <Text style={styles.phoneHint}>Numéro : +237 {telephone}</Text>
            <TextInput
              style={styles.inputBox}
              value={code}
              onChangeText={value => setCode(value.replace(/\D/g, '').slice(0, 6))}
              keyboardType="number-pad"
              textContentType="oneTimeCode"
              placeholder="Code à 6 chiffres"
              placeholderTextColor="#98A2B3"
              maxLength={6}
              editable={!loading}
            />
            <TextInput
              style={styles.inputBox}
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              placeholder="Nouveau mot de passe"
              placeholderTextColor="#98A2B3"
              editable={!loading}
            />
            <TextInput
              style={styles.inputBox}
              value={confirmation}
              onChangeText={setConfirmation}
              secureTextEntry
              placeholder="Confirmer le mot de passe"
              placeholderTextColor="#98A2B3"
              editable={!loading}
            />
          </>
        )}

        {success ? <Text style={styles.success}>{success}</Text> : null}
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <TouchableOpacity
          style={styles.primaryButton}
          onPress={step === 'phone' ? requestCode : resetPassword}
          disabled={loading}
        >
          {loading
            ? <ActivityIndicator color="#fff" />
            : <Text style={styles.primaryText}>{step === 'phone' ? 'Recevoir un code' : 'Modifier le mot de passe'}</Text>}
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F7F8FA' },
  back: { position: 'absolute', top: 24, left: 18, zIndex: 1, padding: 8 },
  content: { flex: 1, justifyContent: 'center', paddingHorizontal: 28 },
  icon: {
    width: 56, height: 56, borderRadius: 18, backgroundColor: '#E9EDF5',
    alignItems: 'center', justifyContent: 'center', marginBottom: 24,
  },
  title: { color: '#172033', fontSize: 28, fontWeight: '700', letterSpacing: -0.5 },
  subtitle: { color: '#667085', fontSize: 15, lineHeight: 22, marginTop: 10, marginBottom: 28 },
  phoneRow: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderWidth: 1,
    borderColor: '#E3E7ED', borderRadius: 14, paddingHorizontal: 16,
  },
  prefix: { color: '#344054', fontSize: 14, fontWeight: '600', marginRight: 12 },
  input: { flex: 1, color: '#172033', fontSize: 16, paddingVertical: 16 },
  inputBox: {
    backgroundColor: '#fff', borderColor: '#E3E7ED', borderWidth: 1, borderRadius: 14,
    color: '#172033', fontSize: 16, padding: 16, marginBottom: 12,
  },
  phoneHint: { color: '#667085', fontSize: 14, marginBottom: 14 },
  success: { color: '#168A57', fontSize: 13, marginTop: 12 },
  error: { color: '#C73939', fontSize: 13, marginTop: 12 },
  primaryButton: {
    backgroundColor: '#172033', borderRadius: 14, minHeight: 52,
    alignItems: 'center', justifyContent: 'center', marginTop: 22,
  },
  primaryText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});
