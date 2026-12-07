import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator, KeyboardAvoidingView, Platform, StatusBar, StyleSheet,
  Text, TextInput, TouchableOpacity, View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as SecureStore from 'expo-secure-store';
import { api } from '../../services/api';
import { useAuthStore } from '../../store/authStore';

interface Props {
  navigation: any;
  route: { params: { telephone: string } };
}

export const WhatsappOtpVerificationScreen: React.FC<Props> = ({ navigation, route }) => {
  const { telephone } = route.params;
  const [code, setCode] = useState('');
  const [countdown, setCountdown] = useState(60);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (countdown <= 0) return;
    const timer = setTimeout(() => setCountdown(value => value - 1), 1000);
    return () => clearTimeout(timer);
  }, [countdown]);

  const verify = async () => {
    if (!/^\d{6}$/.test(code) || loading) return;
    setLoading(true);
    setError('');
    try {
      const response = await api.verifyWhatsappOtp(telephone, code);
      const data = response.data.data;
      await SecureStore.setItemAsync('auth_token', data.token);
      useAuthStore.setState({
        user: data.user,
        token: data.token,
        isAuthenticated: true,
        isLoading: false,
        needsCompletion: false,
      });
    } catch (requestError: any) {
      setError(requestError?.response?.data?.message || 'Code invalide ou expiré. Réessayez.');
    } finally {
      setLoading(false);
    }
  };

  const resend = async () => {
    if (countdown > 0 || resending) return;
    setResending(true);
    setError('');
    try {
      await api.resendWhatsappOtp(telephone);
      setCode('');
      setCountdown(60);
    } catch (requestError: any) {
      setError(requestError?.response?.data?.message || 'Impossible de renvoyer le code.');
    } finally {
      setResending(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <StatusBar barStyle="dark-content" />
      <TouchableOpacity style={styles.back} onPress={() => navigation.goBack()} accessibilityLabel="Retour">
        <Ionicons name="chevron-back" size={22} color="#172033" />
      </TouchableOpacity>
      <View style={styles.content}>
        <View style={styles.icon}>
          <Ionicons name="logo-whatsapp" size={26} color="#168A57" />
        </View>
        <Text style={styles.title}>Vérifiez votre numéro</Text>
        <Text style={styles.subtitle}>Saisissez le code à 6 chiffres envoyé sur WhatsApp au +237 {telephone}.</Text>

        <TextInput
          style={styles.code}
          value={code}
          onChangeText={value => setCode(value.replace(/\D/g, '').slice(0, 6))}
          keyboardType="number-pad"
          textContentType="oneTimeCode"
          autoComplete="sms-otp"
          placeholder="000000"
          placeholderTextColor="#A0A8B5"
          maxLength={6}
          editable={!loading}
          accessibilityLabel="Code de vérification à 6 chiffres"
        />
        {error ? <Text style={styles.error}>{error}</Text> : null}

        <TouchableOpacity style={styles.primaryButton} onPress={verify} disabled={loading || code.length !== 6}>
          {loading
            ? <ActivityIndicator color="#fff" />
            : <Text style={styles.primaryText}>Vérifier et continuer</Text>}
        </TouchableOpacity>

        <TouchableOpacity style={styles.resendButton} onPress={resend} disabled={countdown > 0 || resending}>
          <Text style={[styles.resendText, countdown > 0 && styles.resendDisabled]}>
            {resending ? 'Envoi en cours…' : countdown > 0 ? `Renvoyer le code dans ${countdown}s` : 'Renvoyer le code'}
          </Text>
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
    width: 56, height: 56, borderRadius: 18, backgroundColor: '#E8F5EE',
    alignItems: 'center', justifyContent: 'center', marginBottom: 24,
  },
  title: { color: '#172033', fontSize: 28, fontWeight: '700', letterSpacing: -0.5 },
  subtitle: { color: '#667085', fontSize: 15, lineHeight: 22, marginTop: 10, marginBottom: 28 },
  code: {
    backgroundColor: '#fff', borderColor: '#E3E7ED', borderWidth: 1, borderRadius: 14,
    color: '#172033', fontSize: 24, fontWeight: '600', letterSpacing: 10,
    paddingVertical: 16, textAlign: 'center',
  },
  error: { color: '#C73939', fontSize: 13, marginTop: 10 },
  primaryButton: {
    backgroundColor: '#172033', borderRadius: 14, minHeight: 52,
    alignItems: 'center', justifyContent: 'center', marginTop: 22,
  },
  primaryText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  resendButton: { alignItems: 'center', paddingVertical: 18 },
  resendText: { color: '#172033', fontSize: 14, fontWeight: '600' },
  resendDisabled: { color: '#98A2B3', fontWeight: '400' },
});
