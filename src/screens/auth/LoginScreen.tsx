// screens/auth/LoginScreen.tsx
// Identité visuelle : bleu profond unifié — cohérent avec OtpVerificationScreen

import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  KeyboardAvoidingView, Platform, TextInput, ActivityIndicator, Alert,
  StatusBar, Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONTS, SPACING, RADIUS } from '../../constants/theme';
import { useAuthStore } from '../../store/authStore';

// ─────────────────────────────────────────────────────────
//  PALETTE (identique OtpVerificationScreen)
//  Bleu nuit   #040D24  #0A1535  #0D2060
//  Bleu moyen  #1A3A8F  #2E6CB8  #4A90D9
//  Bleu pâle   #EBF2FF  #F0F5FF  #F8FAFF
//  Blanc       #FFFFFF
//  Or (3%)     #F5A623 — uniquement : bordure input en saisie active
// ─────────────────────────────────────────────────────────

const { width: W, height: H } = Dimensions.get('window');

type LoginMethod = 'telephone' | 'email';
interface Props { navigation: any; }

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

export const LoginScreen: React.FC<Props> = ({ navigation }) => {
  const {
    login, loginWithGoogle, loginWithApple, loginWithBiometric,
    biometricAvailable, biometricEnabled, initBiometric,
  } = useAuthStore();

  const [method,     setMethod]   = useState<LoginMethod>('telephone');
  const [telephone,  setTel]      = useState('');
  const [email,      setEmail]    = useState('');
  const [password,   setPassword] = useState('');
  const [showPwd,    setShowPwd]  = useState(false);
  const [loading,    setLoading]  = useState(false);
  const [errors,     setErrors]   = useState<Record<string, string>>({});
  const [focusedField, setFocused] = useState<string | null>(null);
  const bioTriggered = useRef(false);

  useEffect(() => { initBiometric().then(() => {}); }, []);

  useEffect(() => {
    if (biometricEnabled && !bioTriggered.current) {
      bioTriggered.current = true;
      const t = setTimeout(() => handleBiometric(), 500);
      return () => clearTimeout(t);
    }
  }, [biometricEnabled]);

  const validate = (): boolean => {
    const e: Record<string, string> = {};
    if (method === 'telephone') {
      if (!telephone.trim()) e.identifier = 'Numéro requis';
    } else {
      if (!email.trim() || !email.includes('@')) e.identifier = 'Email invalide';
    }
    if (!password.trim()) e.password = 'Mot de passe requis';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleLogin = async () => {
    if (!validate() || loading) return;
    setLoading(true);
    try {
      const identifier = method === 'telephone' ? telephone.trim() : email.trim();
      const result = await login(identifier, password.trim());
      if (result.needsOtp && result.email)
        navigation.navigate('OtpVerification', { email: result.email });
    } catch (err: any) {
      Alert.alert('Erreur', err?.response?.data?.message || err.message || 'Identifiants incorrects');
    } finally { setLoading(false); }
  };

  const handleGoogle = async () => {
    if (loading) return; setLoading(true);
    try {
      const result = await loginWithGoogle();
      if (result.needsCompletion) navigation.navigate('SocialProfileCompletion');
    } catch (err: any) {
      Alert.alert('Erreur Google', err.message || 'Connexion Google échouée');
    } finally { setLoading(false); }
  };

  const handleApple = async () => {
    if (loading) return; setLoading(true);
    try {
      const result = await loginWithApple();
      if (result.needsCompletion) navigation.navigate('SocialProfileCompletion');
    } catch (err: any) {
      Alert.alert('Erreur Apple', err.message || 'Connexion Apple échouée');
    } finally { setLoading(false); }
  };

  const handleBiometric = async () => {
    if (loading) return; setLoading(true);
    try { await loginWithBiometric(); }
    catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  return (
    <KeyboardAvoidingView
      style={s.root}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <StatusBar barStyle="light-content" />

      {/* ── FOND bleu profond (identique OTP) ── */}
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

        {/* Bouton retour — blanc translucide comme OTP */}
        <TouchableOpacity style={s.backBtn} onPress={() => navigation.goBack()}>
          <View style={s.backCircle}>
            <Ionicons name="arrow-back" size={19} color="#FFFFFF" />
          </View>
        </TouchableOpacity>

        {/* Afrique filigrane blanc ultra-léger */}
        <View style={s.africaWrap} pointerEvents="none">
          {AFRICA_DOTS.map(([col, row], i) => (
            <View
              key={i}
              style={[s.africaDot, { left: col * 10 + 10, top: row * 9 }]}
            />
          ))}
        </View>

        {/* Logo bleu — cohérent avec OTP */}
        <View style={s.headerContent}>
          <View style={s.logoRing}>
            <LinearGradient
              colors={['#1A3A8F', '#2E6CB8', '#4A90D9']}
              style={s.logoCircle}
            >
              <Ionicons name="school" size={34} color="#FFFFFF" />
            </LinearGradient>
          </View>
          <Text style={s.headerTitle}>Connexion</Text>
          <Text style={s.headerSub}>Accédez à votre espace Elite 2.0</Text>
        </View>
      </View>

      {/* ── LISERÉ BLEU (identique OTP) ── */}
      <View style={s.cardLine} />

      {/* ── FORMULAIRE ── */}
      <ScrollView
        style={s.scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 40 }}
      >
        <View style={s.card}>

          {/* ── BIOMÉTRIE ── */}
          {biometricEnabled && (
            <TouchableOpacity
              style={s.bioBanner}
              onPress={handleBiometric}
              disabled={loading}
              activeOpacity={0.8}
            >
              <LinearGradient
                colors={['#0D2060', '#1A3A8F']}
                style={s.bioBannerInner}
              >
                <View style={s.bioIconBox}>
                  <Ionicons name="finger-print" size={28} color="#4A90D9" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={s.bioTitle}>Connexion biométrique</Text>
                  <Text style={s.bioSub}>Touchez pour vous connecter rapidement</Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color="#4A90D9" />
              </LinearGradient>
            </TouchableOpacity>
          )}

          {/* ── TOGGLE MÉTHODE ── */}
          <View style={s.methodToggle}>
            {(['telephone', 'email'] as LoginMethod[]).map((m) => (
              <TouchableOpacity
                key={m}
                style={[s.methodBtn, method === m && s.methodBtnActive]}
                onPress={() => { setMethod(m); setErrors({}); }}
                activeOpacity={0.8}
              >
                {method === m ? (
                  <LinearGradient
                    colors={['#1A3A8F', '#2E6CB8', '#4A90D9']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={s.methodBtnGrad}
                  >
                    <Ionicons
                      name={m === 'telephone' ? 'call-outline' : 'mail-outline'}
                      size={14}
                      color="#FFFFFF"
                    />
                    <Text style={[s.methodBtnText, s.methodBtnTextActive]}>
                      {m === 'telephone' ? 'Téléphone' : 'Email'}
                    </Text>
                  </LinearGradient>
                ) : (
                  <View style={s.methodBtnGrad}>
                    <Ionicons
                      name={m === 'telephone' ? 'call-outline' : 'mail-outline'}
                      size={14}
                      color="#7FA5D0"
                    />
                    <Text style={s.methodBtnText}>
                      {m === 'telephone' ? 'Téléphone' : 'Email'}
                    </Text>
                  </View>
                )}
              </TouchableOpacity>
            ))}
          </View>

          {/* ── IDENTIFIANT ── */}
          <Text style={s.sectionLabel}>Identifiant</Text>

          {method === 'telephone' ? (
            <View style={[
              s.inputWrap,
              errors.identifier    && s.inputError,
              focusedField === 'identifier' && !errors.identifier && s.inputFocused,
            ]}>
              <View style={s.phonePrefix}>
                <Text style={{ fontSize: 17 }}>🇨🇲</Text>
                <Text style={s.prefixCode}>+237</Text>
                <View style={s.prefixDivider} />
              </View>
              <TextInput
                style={s.input}
                placeholder="6XXXXXXXX"
                placeholderTextColor="#7FA5D0"
                value={telephone}
                onChangeText={v => { setTel(v); setErrors(p => ({ ...p, identifier: '' })); }}
                onFocus={() => setFocused('identifier')}
                onBlur={() => setFocused(null)}
                keyboardType="phone-pad"
                maxLength={9}
                editable={!loading}
              />
            </View>
          ) : (
            <View style={[
              s.inputWrap,
              errors.identifier    && s.inputError,
              focusedField === 'identifier' && !errors.identifier && s.inputFocused,
            ]}>
              <View style={s.inputIconBox}>
                <Ionicons name="mail-outline" size={17} color="#4A90D9" />
              </View>
              <TextInput
                style={s.input}
                placeholder="votre@email.com"
                placeholderTextColor="#7FA5D0"
                value={email}
                onChangeText={v => { setEmail(v); setErrors(p => ({ ...p, identifier: '' })); }}
                onFocus={() => setFocused('identifier')}
                onBlur={() => setFocused(null)}
                keyboardType="email-address"
                autoCapitalize="none"
                editable={!loading}
              />
            </View>
          )}
          {errors.identifier ? (
            <View style={s.errorRow}>
              <Ionicons name="alert-circle-outline" size={13} color="#E24B4A" />
              <Text style={s.errorText}>{errors.identifier}</Text>
            </View>
          ) : null}

          {/* ── MOT DE PASSE ── */}
          <Text style={[s.sectionLabel, { marginTop: 20 }]}>Mot de passe</Text>
          <View style={[
            s.inputWrap,
            errors.password    && s.inputError,
            focusedField === 'password' && !errors.password && s.inputFocused,
          ]}>
            <View style={s.inputIconBox}>
              <Ionicons name="lock-closed-outline" size={17} color="#4A90D9" />
            </View>
            <TextInput
              style={s.input}
              placeholder="••••••••"
              placeholderTextColor="#7FA5D0"
              value={password}
              onChangeText={v => { setPassword(v); setErrors(p => ({ ...p, password: '' })); }}
              onFocus={() => setFocused('password')}
              onBlur={() => setFocused(null)}
              secureTextEntry={!showPwd}
              editable={!loading}
            />
            <TouchableOpacity onPress={() => setShowPwd(p => !p)} style={s.eyeBtn}>
              <Ionicons
                name={showPwd ? 'eye-outline' : 'eye-off-outline'}
                size={17}
                color="#7FA5D0"
              />
            </TouchableOpacity>
          </View>
          {errors.password ? (
            <View style={s.errorRow}>
              <Ionicons name="alert-circle-outline" size={13} color="#E24B4A" />
              <Text style={s.errorText}>{errors.password}</Text>
            </View>
          ) : null}

          <TouchableOpacity style={s.forgotRow} disabled={loading}>
            <Text style={s.forgotText}>Mot de passe oublié ?</Text>
          </TouchableOpacity>

          {/* ── BOUTON CONNEXION — bleu profond comme OTP ── */}
          <TouchableOpacity
            style={[s.btnWrapper, loading && { opacity: 0.75 }]}
            onPress={handleLogin}
            disabled={loading}
            activeOpacity={0.85}
          >
            <LinearGradient
              colors={['#1A3A8F', '#2454B4', '#2E6CB8']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={s.btn}
            >
              {loading
                ? <ActivityIndicator color="#FFFFFF" />
                : <>
                    <Text style={s.btnText}>Se connecter</Text>
                    <Ionicons name="arrow-forward" size={18} color="#FFFFFF" style={{ marginLeft: 8 }} />
                  </>
              }
            </LinearGradient>
          </TouchableOpacity>

          {/* ── SÉPARATEUR ── */}
          <View style={s.divider}>
            <View style={s.dividerLine} />
            <Text style={s.dividerLabel}>ou continuer avec</Text>
            <View style={s.dividerLine} />
          </View>

          {/* ── SOCIAL ── */}
          <View style={s.socialRow}>
            <TouchableOpacity
              style={s.socialBtn}
              onPress={handleGoogle}
              disabled={loading}
              activeOpacity={0.8}
            >
              <Text style={s.googleG}>G</Text>
              <Text style={s.socialBtnText}>Google</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={s.socialBtn}
              onPress={handleApple}
              disabled={loading}
              activeOpacity={0.8}
            >
              <Ionicons name="logo-apple" size={17} color="#EDF3FF" />
              <Text style={s.socialBtnText}>Apple</Text>
            </TouchableOpacity>
          </View>

          {/* ── INSCRIPTION ── */}
          <TouchableOpacity
            style={s.registerRow}
            onPress={() => navigation.navigate('Register')}
            activeOpacity={0.7}
          >
            <Text style={s.registerText}>Pas encore de compte ? </Text>
            <Text style={s.registerLink}>Créer un compte</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* ── POINTS DE PROGRESSION (cohérence avec OTP / Register) ── */}
      <View style={s.progressHint}>
        <View style={[s.progressDot, s.progressDotDone]} />
        <View style={[s.progressDot, s.progressDotActive]} />
        <View style={[s.progressDot, s.progressDotNext]} />
      </View>

    </KeyboardAvoidingView>
  );
};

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

  /* Afrique filigrane blanc ultra-léger */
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
    fontSize: 26, fontWeight: '800', color: '#FFFFFF',
    letterSpacing: 0.4, marginBottom: 5,
  },
  headerSub: {
    fontSize: 13, color: 'rgba(255,255,255,0.50)',
  },

  /* ── Liseré bleu (identique OTP) ── */
  cardLine: {
    height: 3, backgroundColor: '#2E6CB8',
    shadowColor: '#4A90D9', shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.70, shadowRadius: 8, elevation: 6, zIndex: 2,
  },

  /* ── Carte ── */
  card: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 22, paddingTop: 26,
    zIndex: 2,
  },
  scroll: { flex: 1, zIndex: 2 },

  sectionLabel: {
    fontSize: 11, fontWeight: '700',
    color: '#1A3A8F', letterSpacing: 1,
    textTransform: 'uppercase', marginBottom: 8,
  },

  /* ── Biométrie ── */
  bioBanner: {
    borderRadius: 14, marginBottom: 20, overflow: 'hidden',
    shadowColor: '#1A3A8F', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.22, shadowRadius: 8, elevation: 5,
  },
  bioBannerInner: {
    flexDirection: 'row', alignItems: 'center', padding: 14, gap: 12,
    borderRadius: 14, borderWidth: 1, borderColor: 'rgba(74,144,217,0.28)',
  },
  bioIconBox: {
    width: 46, height: 46, borderRadius: 12,
    backgroundColor: 'rgba(74,144,217,0.12)',
    alignItems: 'center', justifyContent: 'center',
  },
  bioTitle: { fontSize: 14, fontWeight: '700', color: '#FFFFFF', marginBottom: 2 },
  bioSub:   { fontSize: 12, color: 'rgba(74,144,217,0.85)' },

  /* ── Toggle méthode ── */
  methodToggle: {
    flexDirection: 'row',
    backgroundColor: '#EBF2FF',
    borderRadius: 12, padding: 4, marginBottom: 20,
  },
  methodBtn:       { flex: 1, borderRadius: 9, overflow: 'hidden' },
  methodBtnActive: {},
  methodBtnGrad: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    paddingVertical: 11, gap: 6,
  },
  methodBtnText:       { fontSize: 13, fontWeight: '500', color: '#7FA5D0' },
  methodBtnTextActive: { color: '#FFFFFF', fontWeight: '800' },

  /* ── Inputs ── */
  inputWrap: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#F8FAFF',
    borderRadius: 13, borderWidth: 1.5, borderColor: '#D4E3F5',
    overflow: 'hidden',
    shadowColor: '#1A3A8F', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05, shadowRadius: 4, elevation: 1,
    marginBottom: 5,
  },
  inputError:   { borderColor: '#E24B4A', backgroundColor: '#FFF5F5' },
  /*
   * Or à 3% : SEULEMENT la bordure du champ en cours de saisie (focus + sans erreur).
   * Cohérent avec la boîte OTP active.
   */
  inputFocused: { borderColor: '#F5A623', backgroundColor: '#FFFBF0' },

  phonePrefix: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 12, gap: 6,
    backgroundColor: '#EBF2FF',
  },
  prefixCode:    { fontSize: 13, fontWeight: '700', color: '#1A3A8F' },
  prefixDivider: { width: 1, height: 22, backgroundColor: '#D4E3F5', marginLeft: 4 },
  inputIconBox:  {
    width: 44, alignItems: 'center', justifyContent: 'center',
    backgroundColor: '#EBF2FF', alignSelf: 'stretch',
  },
  input:  { flex: 1, fontSize: 15, color: '#0A1535', paddingVertical: 15, paddingHorizontal: 12 },
  eyeBtn: { paddingHorizontal: 14 },

  errorRow:  { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 4 },
  errorText: { fontSize: 12, color: '#E24B4A' },

  forgotRow: { alignSelf: 'flex-end', marginVertical: 13 },
  forgotText: { fontSize: 13, color: '#2E6CB8', fontWeight: '600' },

  /* ── Bouton connexion — bleu profond comme OTP ── */
  btnWrapper: {
    borderRadius: 14,
    shadowColor: '#1A3A8F', shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.40, shadowRadius: 12, elevation: 8,
    marginBottom: 22,
  },
  btn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    paddingVertical: 17, borderRadius: 14,
  },
  btnText: { fontSize: 16, fontWeight: '900', color: '#FFFFFF', letterSpacing: 0.4 },

  /* ── Séparateur ── */
  divider:      { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 16 },
  dividerLine:  { flex: 1, height: 1, backgroundColor: '#EBF2FF' },
  dividerLabel: { fontSize: 12, color: '#7FA5D0', fontWeight: '500' },

  /* ── Social ── */
  socialRow: { flexDirection: 'row', gap: 12, marginBottom: 24 },
  socialBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    backgroundColor: '#0D2060', borderRadius: 13,
    borderWidth: 1.5, borderColor: 'rgba(74,144,217,0.25)',
    paddingVertical: 14,
    shadowColor: '#1A3A8F', shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.18, shadowRadius: 6, elevation: 4,
  },
  googleG:       { fontSize: 16, fontWeight: '800', color: '#4285F4' },
  socialBtnText: { fontSize: 14, fontWeight: '600', color: '#EDF3FF' },

  /* ── Inscription ── */
  registerRow:  { flexDirection: 'row', justifyContent: 'center', paddingVertical: 4, paddingBottom: 8 },
  registerText: { fontSize: 14, color: '#7FA5D0' },
  registerLink: { fontSize: 14, fontWeight: '900', color: '#2E6CB8' },

  /* ── Points de progression (cohérence OTP / Register) ── */
  progressHint: {
    flexDirection: 'row', justifyContent: 'center',
    gap: 6, paddingVertical: 14,
    backgroundColor: '#FFFFFF',
    zIndex: 2,
  },
  progressDot:       { width: 6, height: 6, borderRadius: 3 },
  progressDotDone:   { backgroundColor: '#1A3A8F' },
  progressDotActive: { backgroundColor: '#2E6CB8', width: 18 },
  progressDotNext:   { backgroundColor: '#D4E3F5' },
});