// screens/auth/OtpVerificationScreen.tsx
// Identité visuelle cohérente : bleu profond & blanc · or à 3% (boîte OTP active uniquement)

import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, TextInput,
  KeyboardAvoidingView, Platform, ActivityIndicator, Alert,
  StatusBar, Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING } from '../../constants/theme';
import { api } from '../../services/api';
import { useAuthStore } from '../../store/authStore';
import * as SecureStore from 'expo-secure-store';

// ─────────────────────────────────────────────────────────
//  PALETTE (identique LoginScreen / RegisterScreen)
//  Bleu nuit   #040D24  #0A1535  #0D2060
//  Bleu moyen  #1A3A8F  #2E6CB8  #4A90D9
//  Bleu pâle   #EBF2FF  #F0F5FF  #F8FAFF
//  Blanc       #FFFFFF
//  Or (3%)     #F5A623 — uniquement : bordure boîte OTP en saisie active
// ─────────────────────────────────────────────────────────

const { width: W, height: H } = Dimensions.get('window');

interface Props {
  navigation: any;
  route: { params: { email: string } };
}

// ── Silhouette Afrique (identique aux autres screens) ────
const AFRICA_DOTS: [number, number][] = [
  [3,0],[4,0],[5,0],
  [2,1],[3,1],[4,1],[5,1],[6,1],
  [1,2],[2,2],[3,2],[4,2],[5,2],[6,2],[7,2],
  [1,3],[2,3],[3,3],[4,3],[5,3],[6,3],[7,3],
  [2,4],[3,4],[4,4],[5,4],[6,4],[7,4],
  [2,5],[3,5],[4,5],[5,5],[6,5],
  [3,6],[4,6],[5,6],
  [3,7],[4,7],[5,7],
  [4,8],[5,8],
  [4,9],
];

export const OtpVerificationScreen: React.FC<Props> = ({ navigation, route }) => {
  const { email } = route.params;
  const { updateUser } = useAuthStore();

  const [otp,       setOtp]      = useState(['', '', '', '', '', '']);
  const [focused,   setFocused]  = useState<number | null>(null);
  const [loading,   setLoading]  = useState(false);
  const [verified,  setVerified] = useState(false);
  const [resending, setResending] = useState(false);
  const [countdown, setCountdown] = useState(60);
  const [canResend, setCanResend] = useState(false);
  const inputs = useRef<(TextInput | null)[]>([]);

  // ── Décompte renvoi ──────────────────────────────────────
  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown(c => {
        if (c <= 1) { clearInterval(timer); setCanResend(true); return 0; }
        return c - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Focus automatique sur le 1er champ au montage
  useEffect(() => {
    const t = setTimeout(() => inputs.current[0]?.focus(), 300);
    return () => clearTimeout(t);
  }, []);

  const handleChange = (val: string, idx: number) => {
    if (!/^\d?$/.test(val)) return;
    const next = [...otp];
    next[idx] = val;
    setOtp(next);
    if (val && idx < 5) {
      inputs.current[idx + 1]?.focus();
    }
    if (next.every(d => d !== '')) {
      verifyCode(next.join(''));
    }
  };

  const handleKeyPress = (e: any, idx: number) => {
    if (e.nativeEvent.key === 'Backspace' && !otp[idx] && idx > 0) {
      const next = [...otp];
      next[idx - 1] = '';
      setOtp(next);
      inputs.current[idx - 1]?.focus();
    }
  };

  // ── Vérification ─────────────────────────────────────────
  const verifyCode = async (code: string) => {
    setLoading(true);
    try {
      const response = await api.verifyEmailOtp(email, code);
      const data     = response.data.data;
      await SecureStore.setItemAsync('auth_token', data.token);
      useAuthStore.setState({
        user: data.user, token: data.token, isAuthenticated: true, isLoading: false,
      });
      setVerified(true);
    } catch (err: any) {
      setOtp(['', '', '', '', '', '']);
      inputs.current[0]?.focus();
      Alert.alert(
        'Code incorrect',
        err?.response?.data?.message || 'Le code saisi est invalide.',
      );
    } finally {
      setLoading(false);
    }
  };

  // ── Renvoi ───────────────────────────────────────────────
  const handleResend = async () => {
    if (!canResend || resending) return;
    setResending(true);
    try {
      await api.resendEmailOtp(email);
      setOtp(['', '', '', '', '', '']);
      setCountdown(60);
      setCanResend(false);
      inputs.current[0]?.focus();
      const timer = setInterval(() => {
        setCountdown(c => {
          if (c <= 1) { clearInterval(timer); setCanResend(true); return 0; }
          return c - 1;
        });
      }, 1000);
    } catch {
      Alert.alert('Erreur', 'Impossible de renvoyer le code.');
    } finally {
      setResending(false);
    }
  };

  // Masquage partiel de l'email
  const maskedEmail = (() => {
    const [local, domain] = email.split('@');
    if (!domain) return email;
    const visible = local.length > 3 ? local.slice(0, 3) : local.slice(0, 1);
    return `${visible}${'•'.repeat(Math.max(2, local.length - 3))}@${domain}`;
  })();

  return (
    <KeyboardAvoidingView
      style={s.root}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <StatusBar barStyle="light-content" />

      {/* ── FOND bleu profond (même que Login/Register) ── */}
      <LinearGradient
        colors={['#040D24', '#0A1535', '#0D2060', '#1A3A8F']}
        start={{ x: 0.5, y: 1 }}
        end={{ x: 0.5, y: 0 }}
        style={StyleSheet.absoluteFill}
      />

      {/* Panneaux latéraux bleu ciel */}
      <View style={s.diagLeft} />
      <View style={s.diagRight} />

      {/* Halo bleu central */}
      <View style={s.centerGlow} />

      {/* ── HEADER ── */}
      <View style={s.header}>

        {/* Bouton retour */}
        <TouchableOpacity style={s.backBtn} onPress={() => navigation.goBack()}>
          <View style={s.backCircle}>
            <Ionicons name="arrow-back" size={19} color="#FFFFFF" />
          </View>
        </TouchableOpacity>

        {/* Afrique en filigrane blanc ultra-léger */}
        <View style={s.africaWrap} pointerEvents="none">
          {AFRICA_DOTS.map(([col, row], i) => (
            <View
              key={i}
              style={[s.africaDot, { left: col * 10 + 10, top: row * 9 }]}
            />
          ))}
        </View>

        {/* Logo */}
        <View style={s.headerContent}>
          <View style={s.logoRing}>
            <LinearGradient
              colors={['#1A3A8F', '#2E6CB8', '#4A90D9']}
              style={s.logoCircle}
            >
              {verified
                ? <Ionicons name="checkmark-circle" size={36} color="#FFFFFF" />
                : <Ionicons name="mail-open-outline" size={34} color="#FFFFFF" />
              }
            </LinearGradient>
          </View>

          <Text style={s.headerTitle}>
            {verified ? 'Email vérifié !' : 'Vérification email'}
          </Text>
          <Text style={s.headerSub}>
            {verified
              ? 'Votre compte est maintenant actif'
              : 'Code envoyé à'
            }
          </Text>
          {!verified && (
            <View style={s.emailPill}>
              <Ionicons name="mail-outline" size={13} color="#4A90D9" />
              <Text style={s.emailPillText}>{maskedEmail}</Text>
            </View>
          )}
        </View>
      </View>

      {/* ── CARTE OTP ── */}
      {/* Liseré bleu vif en haut de carte */}
      <View style={s.cardLine} />

      <View style={s.card}>

        {/* Instruction */}
        {!verified && (
          <Text style={s.hint}>
            Entrez le code à <Text style={s.hintBold}>6 chiffres</Text> reçu par email
          </Text>
        )}

        {/* ── BOÎTES OTP ── */}
        <View style={s.otpRow}>
          {otp.map((digit, idx) => {
            const isFocused = focused === idx;
            const isFilled  = digit !== '';

            return (
              <TextInput
                key={idx}
                ref={r => { inputs.current[idx] = r; }}
                style={[
                  s.otpBox,
                  isFilled  && s.otpBoxFilled,
                  /*
                   * Or à 3% : SEULEMENT la bordure de la boîte en cours de saisie.
                   * Toutes les autres boîtes restent bleues ou neutres.
                   */
                  isFocused && !isFilled && s.otpBoxFocused,
                ]}
                value={digit}
                onChangeText={v => handleChange(v, idx)}
                onKeyPress={e => handleKeyPress(e, idx)}
                onFocus={() => setFocused(idx)}
                onBlur={() => setFocused(null)}
                keyboardType="number-pad"
                maxLength={1}
                selectTextOnFocus
                editable={!loading && !verified}
                caretHidden
              />
            );
          })}
        </View>

        {/* Indicateur de chargement */}
        {loading && (
          <View style={s.loadingRow}>
            <ActivityIndicator color="#2E6CB8" size="small" />
            <Text style={s.loadingText}>Vérification en cours…</Text>
          </View>
        )}

        {/* Message succès */}
        {verified && (
          <View style={s.successBanner}>
            <View style={s.successIcon}>
              <Ionicons name="checkmark" size={16} color="#2E6CB8" />
            </View>
            <Text style={s.successText}>Authentification réussie</Text>
          </View>
        )}

        {/* Séparateur */}
        {!verified && <View style={s.sep} />}

        {/* Renvoi du code */}
        {!verified && (
          <View style={s.resendBlock}>
            <Text style={s.resendHint}>Vous n'avez pas reçu le code ?</Text>
            <TouchableOpacity
              style={[s.resendBtn, (!canResend || resending) && s.resendBtnDisabled]}
              onPress={handleResend}
              disabled={!canResend || resending}
              activeOpacity={0.75}
            >
              {resending ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : canResend ? (
                <>
                  <Ionicons name="refresh-outline" size={15} color="#FFFFFF" />
                  <Text style={s.resendBtnText}>Renvoyer le code</Text>
                </>
              ) : (
                <>
                  <Ionicons name="time-outline" size={15} color="#7FA5D0" />
                  <Text style={s.resendTimer}>
                    Renvoyer dans <Text style={s.resendTimerBold}>{countdown}s</Text>
                  </Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        )}

        {/* Retour connexion */}
        <TouchableOpacity
          style={s.backToLogin}
          onPress={() => navigation.navigate('Login')}
          activeOpacity={0.7}
        >
          <Ionicons name="arrow-back" size={13} color="#7FA5D0" />
          <Text style={s.backToLoginText}>Retour à la connexion</Text>
        </TouchableOpacity>

      </View>

      {/* Aide visuelle — points de progression sous la carte */}
      <View style={s.progressHint}>
        <View style={[s.progressDot, s.progressDotDone]} />
        <View style={[s.progressDot, s.progressDotDone]} />
        <View style={[s.progressDot, s.progressDotActive]} />
      </View>

    </KeyboardAvoidingView>
  );
};

// ─────────────────────────────────────────────────────────────────
//  STYLES
// ─────────────────────────────────────────────────────────────────
const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#040D24' },

  /* ── Décors fond ── */
  diagLeft: {
    position: 'absolute', top: 0, left: -80, width: W * 0.55, height: H * 0.55,
    backgroundColor: 'rgba(46,108,184,0.12)',
    transform: [{ skewX: '18deg' }], zIndex: 0,
  },
  diagRight: {
    position: 'absolute', top: 0, right: -80, width: W * 0.55, height: H * 0.55,
    backgroundColor: 'rgba(46,108,184,0.12)',
    transform: [{ skewX: '-18deg' }], zIndex: 0,
  },
  centerGlow: {
    position: 'absolute', top: H * 0.05, left: W / 2 - 110, width: 220, height: 240,
    borderRadius: 120, backgroundColor: 'rgba(74,144,217,0.08)', zIndex: 0,
  },

  /* ── Header ── */
  header: {
    paddingTop: 52, paddingBottom: 28,
    alignItems: 'center', position: 'relative', zIndex: 1,
  },
  backBtn:    { position: 'absolute', top: 52, left: 16, zIndex: 20 },
  backCircle: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.10)',
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.18)',
  },

  /* Afrique filigrane */
  africaWrap: {
    position: 'absolute', top: 50, left: W / 2 - 55,
    width: 110, height: 100, opacity: 0.06, zIndex: 0,
  },
  africaDot: {
    position: 'absolute', width: 4, height: 4,
    borderRadius: 2, backgroundColor: '#FFFFFF',
  },

  /* Logo */
  headerContent: { alignItems: 'center', zIndex: 1 },
  logoRing: {
    width: 86, height: 86, borderRadius: 43,
    backgroundColor: 'rgba(255,255,255,0.08)',
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 16,
    borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.14)',
  },
  logoCircle: {
    width: 68, height: 68, borderRadius: 34,
    alignItems: 'center', justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 24, fontWeight: '800', color: '#FFFFFF',
    letterSpacing: 0.3, marginBottom: 4,
  },
  headerSub: {
    fontSize: 13, color: 'rgba(255,255,255,0.50)',
    marginBottom: 10,
  },

  /* Pilule email */
  emailPill: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: 'rgba(255,255,255,0.09)',
    paddingHorizontal: 14, paddingVertical: 6,
    borderRadius: 20, borderWidth: 1, borderColor: 'rgba(255,255,255,0.14)',
  },
  emailPillText: {
    fontSize: 13, fontWeight: '600', color: 'rgba(255,255,255,0.80)',
    letterSpacing: 0.2,
  },

  /* ── Carte ── */
  cardLine: {
    height: 3, backgroundColor: '#2E6CB8',
    shadowColor: '#4A90D9', shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.70, shadowRadius: 8, elevation: 6, zIndex: 2,
  },
  card: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 28, paddingTop: 32,
    zIndex: 2,
    alignItems: 'center',
  },

  /* Instruction */
  hint: {
    fontSize: 14, color: '#4A6FA8', textAlign: 'center',
    lineHeight: 20, marginBottom: 28,
  },
  hintBold: { fontWeight: '800', color: '#1A3A8F' },

  /* ── Boîtes OTP ── */
  otpRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 28,
  },
  otpBox: {
    width: 46, height: 58,
    borderRadius: 14,
    borderWidth: 2, borderColor: '#D4E3F5',
    backgroundColor: '#F8FAFF',
    textAlign: 'center',
    fontSize: 24, fontWeight: '800', color: '#0A1535',
  },
  /* Boîte remplie → bleu */
  otpBoxFilled: {
    borderColor: '#1A3A8F',
    backgroundColor: '#EBF2FF',
  },
  /*
   * Or à 3% : SEULEMENT la boîte en cours de saisie (focus + vide).
   * Partout ailleurs : bleu ou neutre.
   */
  otpBoxFocused: {
    borderColor: '#F5A623',
    backgroundColor: '#FFFBF0',
  },

  /* Chargement */
  loadingRow: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    marginBottom: 8,
  },
  loadingText: { fontSize: 14, color: '#4A6FA8', fontWeight: '500' },

  /* Succès */
  successBanner: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: '#EBF2FF', borderRadius: 12,
    paddingHorizontal: 18, paddingVertical: 12,
    borderWidth: 1.5, borderColor: '#D4E3F5',
    marginBottom: 24,
  },
  successIcon: {
    width: 28, height: 28, borderRadius: 14,
    backgroundColor: '#FFFFFF',
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1.5, borderColor: '#D4E3F5',
  },
  successText: { fontSize: 14, fontWeight: '700', color: '#1A3A8F' },

  /* Séparateur */
  sep: {
    width: '100%', height: 1,
    backgroundColor: '#EBF2FF',
    marginBottom: 24,
  },

  /* ── Renvoi ── */
  resendBlock: { alignItems: 'center', gap: 12, width: '100%', marginBottom: 8 },
  resendHint:  { fontSize: 13, color: '#7FA5D0' },
  resendBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7,
    backgroundColor: '#1A3A8F', borderRadius: 12,
    paddingVertical: 13, paddingHorizontal: 24,
    width: '100%',
    shadowColor: '#1A3A8F', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.28, shadowRadius: 10, elevation: 6,
  },
  resendBtnDisabled: {
    backgroundColor: '#F0F5FF',
    shadowOpacity: 0,
    elevation: 0,
  },
  resendBtnText: { fontSize: 14, fontWeight: '700', color: '#FFFFFF' },
  resendTimer: { fontSize: 14, color: '#7FA5D0' },
  resendTimerBold: { fontWeight: '800', color: '#4A6FA8' },

  /* Retour connexion */
  backToLogin: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    marginTop: 20, paddingVertical: 6,
  },
  backToLoginText: { fontSize: 13, color: '#7FA5D0', fontWeight: '500' },

  /* ── Points de progression (cohérence avec Register) ── */
  progressHint: {
    flexDirection: 'row', justifyContent: 'center',
    gap: 6, paddingVertical: 14,
    backgroundColor: '#FFFFFF',
    zIndex: 2,
  },
  progressDot: {
    width: 6, height: 6, borderRadius: 3,
  },
  progressDotDone:   { backgroundColor: '#1A3A8F' },
  progressDotActive: { backgroundColor: '#2E6CB8', width: 18 },
});