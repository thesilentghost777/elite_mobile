// screens/auth/RegisterScreen.tsx
// Design : Bleu marine & blanc · L'or n'apparaît QUE sur l'anneau du step actif (3%)

import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  KeyboardAvoidingView, Platform, TextInput, ActivityIndicator, Alert,
  StatusBar, Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../../store/authStore';
import { api } from '../../services/api';

// ─────────────────────────────────────────────────────────
//  PALETTE
//  Bleu nuit      #040D24  #0A1535  #0D2060
//  Bleu moyen     #1A3A8F  #2E6CB8  #4A90D9
//  Bleu pâle      #EBF2FF  #F0F5FF  #F8FAFF
//  Blanc          #FFFFFF
//  Or (3% max)    #F5A623  — uniquement : anneau step actif
// ─────────────────────────────────────────────────────────

const { width: W, height: H } = Dimensions.get('window');
const TOTAL_STEPS = 8;
const NIVEAUX = [
  { value: 'primaire',      label: 'Primaire',      icon: 'book-outline' as const },
  { value: 'secondaire',    label: 'Secondaire',    icon: 'school-outline' as const },
  { value: 'universitaire', label: 'Universitaire', icon: 'library-outline' as const },
];

const STEPS = [
  { icon: 'person-outline'      as const, label: 'Prénom',       title: 'Comment vous appelez-vous ?' },
  { icon: 'person-outline'      as const, label: 'Nom',          title: 'Quel est votre nom ?' },
  { icon: 'call-outline'        as const, label: 'WhatsApp',     title: 'Votre numéro WhatsApp' },
  { icon: 'school-outline'      as const, label: 'Études',       title: 'Votre niveau d’études' },
  { icon: 'location-outline'    as const, label: 'Ville',        title: 'Où habitez-vous ?' },
  { icon: 'lock-closed-outline' as const, label: 'Mot de passe', title: 'Choisissez un mot de passe' },
  { icon: 'lock-closed-outline' as const, label: 'Confirmation', title: 'Confirmez votre mot de passe' },
  { icon: 'people-outline'      as const, label: 'Parrainage',   title: 'Votre code de parrainage' },
];

interface Props { navigation: any; }

export const RegisterScreen: React.FC<Props> = ({ navigation }) => {
  const { register } = useAuthStore();

  const [step,    setStep]    = useState(1);
  const [loading, setLoading] = useState(false);
  const [errors,  setErrors]  = useState<Record<string, string>>({});
  const [codeChecking, setCodeChecking] = useState(false);
  const [codeInfo, setCodeInfo] = useState<{ valid: boolean; label?: string; message?: string } | null>(null);

  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);
  const latestCodeRef = useRef<string>('');

  const [form, setForm] = useState({
    nom: '', prenom: '', telephone: '',
    dernier_diplome: '', ville: '',
    password: '', password_confirmation: '', referral_code: '',
  });
  const [showPwd,  setShowPwd]  = useState(false);
  const [showPwd2, setShowPwd2] = useState(false);

  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    };
  }, []);

  const update = (key: string, val: string) => {
    setForm(f => ({ ...f, [key]: val }));
    if (errors[key]) setErrors(e => ({ ...e, [key]: '' }));
  };

  const handleCodeChange = (val: string) => {
    const code = val.toUpperCase().trim();
    update('referral_code', code);
    latestCodeRef.current = code;
    setCodeInfo(null);

    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    if (!code) {
      setCodeInfo(null);
      setCodeChecking(false);
      return;
    }

    if (code.length >= 3) {
      setCodeChecking(true);
      debounceTimerRef.current = setTimeout(async () => {
        try {
          const res = await api.checkReferralCode(code);
          if (latestCodeRef.current !== code) return;
          if (res.data?.data?.valid) {
            setCodeInfo({ valid: true, label: res.data.data.label });
            if (errors.referral_code) setErrors(e => ({ ...e, referral_code: '' }));
          } else {
            setCodeInfo({ valid: false, message: res.data?.data?.message || 'Code invalide ou centre introuvable' });
          }
        } catch (e: any) {
          if (latestCodeRef.current !== code) return;
          const msg = e?.response?.data?.data?.message || e?.response?.data?.message;
          if (msg) {
            setCodeInfo({ valid: false, message: msg });
          } else if (e?.message?.includes('Network') || !e.response) {
            setCodeInfo({ valid: false, message: 'Erreur réseau : impossible de vérifier le code' });
          } else {
            setCodeInfo({ valid: false, message: 'Code invalide ou centre introuvable' });
          }
        } finally {
          if (latestCodeRef.current === code) {
            setCodeChecking(false);
          }
        }
      }, 350);
    } else {
      setCodeInfo(null);
      setCodeChecking(false);
    }
  };

  const validateCurrentStep = () => {
    const e: Record<string, string> = {};
    switch (step) {
      case 1:
        if (!form.prenom.trim()) e.prenom = 'Prénom requis';
        break;
      case 2:
        if (!form.nom.trim()) e.nom = 'Nom requis';
        break;
      case 3:
        if (!/^\d{9}$/.test(form.telephone)) e.telephone = 'Saisissez les 9 chiffres de votre numéro WhatsApp';
        break;
      case 4:
        if (!form.dernier_diplome) e.dernier_diplome = 'Sélectionnez un niveau';
        break;
      case 5:
        if (!form.ville.trim()) e.ville = 'Ville requise';
        break;
      case 6:
        if (!form.password || form.password.length < 6) e.password = 'Minimum 6 caractères';
        break;
      case 7:
        if (form.password !== form.password_confirmation) e.password_confirmation = 'Les mots de passe ne correspondent pas';
        break;
      case 8:
        if (!form.referral_code.trim()) e.referral_code = 'Code de parrainage ou de centre partenaire obligatoire';
        break;
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const nextStep = () => {
    if (!validateCurrentStep()) return;
    if (step === TOTAL_STEPS) {
      handleRegister();
      return;
    }
    setStep(current => current + 1);
  };

  const handleRegister = async () => {
    if (loading || !validateCurrentStep()) return;

    const refCode = form.referral_code.trim().toUpperCase();
    setLoading(true);
    try {
      if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
      setCodeChecking(false);

      if (!codeInfo?.valid) {
        const response = await api.checkReferralCode(refCode);
        if (!response.data?.data?.valid) {
          const message = response.data?.data?.message || 'Code invalide ou centre partenaire introuvable';
          setCodeInfo({ valid: false, message });
          setErrors({ referral_code: message });
          return;
        }
        setCodeInfo({ valid: true, label: response.data.data.label });
      }

      const result = await register({
        nom: form.nom.trim(), prenom: form.prenom.trim(),
        dernier_diplome: form.dernier_diplome, ville: form.ville.trim(),
        password: form.password, password_confirmation: form.password_confirmation,
        referral_code: refCode,
        telephone: form.telephone.trim(),
      });
      if (result.needsWhatsappOtp && result.telephone)
        navigation.navigate('WhatsappOtpVerification', { telephone: result.telephone });
    } catch (err: any) {
      Alert.alert('Erreur', err?.response?.data?.message || err.message || "Erreur d'inscription");
    } finally { setLoading(false); }
  };

  // Silhouette Afrique — quasi invisible en fond d'en-tête
  const africaDots: [number, number][] = [
    [3,0],[4,0],[5,0],[2,1],[3,1],[4,1],[5,1],[6,1],
    [1,2],[2,2],[3,2],[4,2],[5,2],[6,2],[7,2],
    [1,3],[2,3],[3,3],[4,3],[5,3],[6,3],[7,3],
    [2,4],[3,4],[4,4],[5,4],[6,4],[7,4],
    [2,5],[3,5],[4,5],[5,5],[6,5],
    [3,6],[4,6],[5,6],[3,7],[4,7],[5,7],[4,8],[5,8],[4,9],
  ];

  const renderTextField = (
    field: 'prenom' | 'nom' | 'ville',
    label: string,
    placeholder: string,
    icon: 'person-outline' | 'location-outline',
  ) => (
    <>
      <Text style={s.fieldLabel}>{label}</Text>
      <View style={[s.inputWrap, errors[field] && s.inputErr]}>
        <View style={s.iconBox}><Ionicons name={icon} size={16} color="#2E6CB8" /></View>
        <TextInput
          style={s.input}
          placeholder={placeholder}
          placeholderTextColor="#A8C0E0"
          value={form[field]}
          onChangeText={value => update(field, value)}
          onSubmitEditing={nextStep}
          returnKeyType="next"
          editable={!loading}
          autoCapitalize="words"
        />
      </View>
      {errors[field] ? (
        <View style={s.errorRow}>
          <Ionicons name="alert-circle-outline" size={13} color="#E24B4A" />
          <Text style={s.errorText}>{errors[field]}</Text>
        </View>
      ) : null}
    </>
  );

  const renderCurrentStep = () => {
    switch (step) {
      case 1:
        return renderTextField('prenom', 'Prénom', 'Ex. : Jean', 'person-outline');
      case 2:
        return renderTextField('nom', 'Nom', 'Ex. : Dupont', 'person-outline');
      case 3:
        return (
          <>
            <Text style={s.fieldLabel}>Numéro WhatsApp</Text>
            <View style={[s.inputWrap, errors.telephone && s.inputErr]}>
              <View style={s.phonePrefix}>
                <Text style={{ fontSize: 16 }}>🇨🇲</Text>
                <Text style={s.prefixCode}>+237</Text>
                <View style={s.prefixDivider} />
              </View>
              <TextInput
                style={s.input}
                placeholder="6XXXXXXXX"
                placeholderTextColor="#A8C0E0"
                value={form.telephone}
                onChangeText={value => update('telephone', value.replace(/\D/g, '').slice(0, 9))}
                keyboardType="phone-pad"
                maxLength={9}
                returnKeyType="next"
                onSubmitEditing={nextStep}
                editable={!loading}
              />
            </View>
            {errors.telephone ? (
              <View style={s.errorRow}>
                <Ionicons name="alert-circle-outline" size={13} color="#E24B4A" />
                <Text style={s.errorText}>{errors.telephone}</Text>
              </View>
            ) : null}
          </>
        );
      case 4:
        return (
          <>
            <Text style={s.fieldLabel}>Niveau d’études</Text>
            <View style={s.diplomeGrid}>
              {NIVEAUX.map(level => {
                const active = form.dernier_diplome === level.value;
                return (
                  <TouchableOpacity
                    key={level.value}
                    style={[s.diplomeItem, active && s.diplomeItemActive]}
                    onPress={() => update('dernier_diplome', level.value)}
                    disabled={loading}
                    activeOpacity={0.8}
                  >
                    <Ionicons name={level.icon} size={18} color={active ? '#FFFFFF' : '#2E6CB8'} />
                    <Text style={[s.diplomeText, active && s.diplomeTextActive]}>{level.label}</Text>
                    {active && <Ionicons name="checkmark-circle" size={16} color="#FFFFFF" />}
                  </TouchableOpacity>
                );
              })}
            </View>
            {errors.dernier_diplome ? (
              <View style={s.errorRow}>
                <Ionicons name="alert-circle-outline" size={13} color="#E24B4A" />
                <Text style={s.errorText}>{errors.dernier_diplome}</Text>
              </View>
            ) : null}
          </>
        );
      case 5:
        return renderTextField('ville', 'Ville', 'Ex. : Douala', 'location-outline');
      case 6:
        return (
          <>
            <Text style={s.fieldLabel}>Mot de passe</Text>
            <View style={[s.inputWrap, errors.password && s.inputErr]}>
              <View style={s.iconBox}><Ionicons name="lock-closed-outline" size={16} color="#2E6CB8" /></View>
              <TextInput
                style={s.input}
                placeholder="Au moins 6 caractères"
                placeholderTextColor="#A8C0E0"
                value={form.password}
                onChangeText={value => update('password', value)}
                secureTextEntry={!showPwd}
                onSubmitEditing={nextStep}
                returnKeyType="next"
                editable={!loading}
              />
              <TouchableOpacity onPress={() => setShowPwd(value => !value)} style={s.eyeBtn}>
                <Ionicons name={showPwd ? 'eye-outline' : 'eye-off-outline'} size={16} color="#7FA5D0" />
              </TouchableOpacity>
            </View>
            {errors.password ? <Text style={s.errorText}>{errors.password}</Text> : null}
          </>
        );
      case 7:
        return (
          <>
            <Text style={s.fieldLabel}>Confirmer le mot de passe</Text>
            <View style={[s.inputWrap, errors.password_confirmation && s.inputErr]}>
              <View style={s.iconBox}><Ionicons name="lock-closed-outline" size={16} color="#2E6CB8" /></View>
              <TextInput
                style={s.input}
                placeholder="Retapez votre mot de passe"
                placeholderTextColor="#A8C0E0"
                value={form.password_confirmation}
                onChangeText={value => update('password_confirmation', value)}
                secureTextEntry={!showPwd2}
                onSubmitEditing={nextStep}
                returnKeyType="next"
                editable={!loading}
              />
              <TouchableOpacity onPress={() => setShowPwd2(value => !value)} style={s.eyeBtn}>
                <Ionicons name={showPwd2 ? 'eye-outline' : 'eye-off-outline'} size={16} color="#7FA5D0" />
              </TouchableOpacity>
            </View>
            {errors.password_confirmation ? <Text style={s.errorText}>{errors.password_confirmation}</Text> : null}
          </>
        );
      default:
        return (
          <>
            <Text style={s.fieldLabel}>Code de parrainage / centre partenaire</Text>
            <View style={[s.inputWrap, errors.referral_code && s.inputErr]}>
              <View style={s.iconBox}><Ionicons name="people-outline" size={16} color="#2E6CB8" /></View>
              <TextInput
                style={s.input}
                placeholder="Ex. : CFPAM-DLA"
                placeholderTextColor="#A8C0E0"
                value={form.referral_code}
                onChangeText={handleCodeChange}
                autoCapitalize="characters"
                editable={!loading}
              />
              {codeChecking ? (
                <ActivityIndicator size="small" color="#2E6CB8" style={{ marginRight: 12 }} />
              ) : null}
            </View>
            {codeInfo?.valid ? (
              <View style={s.successRow}>
                <Ionicons name="checkmark-circle" size={15} color="#16803C" />
                <Text style={s.successText}>{codeInfo.label}</Text>
              </View>
            ) : null}
            {errors.referral_code || (codeInfo && !codeInfo.valid) ? (
              <View style={s.errorRow}>
                <Ionicons name="alert-circle-outline" size={13} color="#E24B4A" />
                <Text style={s.errorText}>{errors.referral_code || codeInfo?.message}</Text>
              </View>
            ) : null}
            <Text style={s.hintText}>Ce code relie votre compte à votre centre ou à votre parrain.</Text>
          </>
        );
    }
  };

  // ── Render principal ─────────────────────────────────────
  return (
    <KeyboardAvoidingView style={s.root} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <StatusBar barStyle="dark-content" />

      {/* Fond bleu profond */}
      <LinearGradient
        colors={['#F7F8FA', '#F7F8FA', '#F7F8FA', '#F7F8FA']}
        start={{ x: 0.5, y: 1 }}
        end={{ x: 0.5, y: 0 }}
        style={StyleSheet.absoluteFill}
      />
      {/* Panneaux latéraux bleu ciel */}
      <View style={s.diagLeft} />
      <View style={s.diagRight} />
      {/* Halo bleu central */}
      <View style={s.centerBlueGlow} />

      {/* ── HEADER ── */}
      <View style={s.header}>

        {/* Bouton retour */}
        <TouchableOpacity
          style={s.backBtn}
          onPress={() => step > 1 ? setStep(step - 1) : navigation.goBack()}
        >
          <View style={s.backCircle}>
            <Ionicons name="arrow-back" size={19} color="#344054" />
          </View>
        </TouchableOpacity>

        {/* Afrique en filigrane blanc ultra-léger */}
        <View style={s.africaWrap} pointerEvents="none">
          {africaDots.map(([col, row], i) => (
            <View key={i} style={[s.africaDot, { left: col * 10 + 10, top: row * 9 }]} />
          ))}
        </View>

        {/* Logo bleu */}
        <View style={s.headerContent}>
          <View style={s.logoRing}>
            <LinearGradient colors={['#E9EDF5', '#E9EDF5', '#E9EDF5']} style={s.logoCircle}>
              <Ionicons name="person-add-outline" size={23} color="#314B83" />
            </LinearGradient>
          </View>
          <Text style={s.headerTitle}>Inscription</Text>
          <Text style={s.headerSub}>Une question à la fois</Text>
        </View>

        <View style={s.progressMeta}>
          <Text style={s.progressMessage}>
            {step === TOTAL_STEPS
              ? 'Dernière étape avant le code WhatsApp.'
              : step >= 6
                ? `C’est presque fini ! Encore ${TOTAL_STEPS - step} étape${TOTAL_STEPS - step > 1 ? 's' : ''} après celle-ci.`
                : 'On avance tranquillement, une question à la fois.'}
          </Text>
          <Text style={s.progressCount}>{step}/{TOTAL_STEPS}</Text>
        </View>
        <View style={s.progressTrack}>
          <View style={[s.progressFill, { width: `${(step / TOTAL_STEPS) * 100}%` }]} />
        </View>
      </View>

      {/* ── FORMULAIRE ── */}
      <ScrollView
        style={s.scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 40 }}
      >
        {/* Liseré bleu vif en haut de carte */}
        <View style={s.cardLine} />

        <View style={s.card}>

          {/* En-tête de section */}
          <View style={s.sectionHead}>
            <View style={s.sectionIconWrap}>
              <Ionicons name={STEPS[step - 1].icon} size={17} color="#2E6CB8" />
            </View>
            <View>
              <Text style={s.sectionStep}>Étape {step} sur {TOTAL_STEPS}</Text>
              <Text style={s.sectionTitle}>{STEPS[step - 1].title}</Text>
            </View>
          </View>
          <View style={s.sectionSep} />

          {renderCurrentStep()}

          {/* ── BOUTON — bleu dominant, pas d'or ── */}
          <TouchableOpacity
            style={[s.btnWrap, loading && { opacity: 0.72 }]}
            onPress={nextStep}
            disabled={loading}
            activeOpacity={0.85}
          >
            <LinearGradient
              colors={['#0A1535', '#1A3A8F', '#2E6CB8']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={s.btn}
            >
              {loading
                ? <ActivityIndicator color="#FFFFFF" />
                : <>
                    <Text style={s.btnText}>
                      {step < TOTAL_STEPS ? 'Continuer' : 'Recevoir mon code WhatsApp'}
                    </Text>
                    <Ionicons
                      name={step < TOTAL_STEPS ? 'arrow-forward' : 'logo-whatsapp'}
                      size={18} color="#FFFFFF"
                      style={{ marginLeft: 8 }}
                    />
                  </>
              }
            </LinearGradient>
          </TouchableOpacity>

          {/* Lien connexion */}
          <TouchableOpacity
            style={s.loginRow}
            onPress={() => navigation.navigate('Login')}
            activeOpacity={0.7}
          >
            <Text style={s.loginText}>Déjà inscrit ? </Text>
            <Text style={s.loginLink}>Se connecter</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

// ─────────────────────────────────────────────────────────────────
//  STYLES
// ─────────────────────────────────────────────────────────────────
const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F7F8FA' },

  /* Décors fond */
  diagLeft: {
    position: 'absolute', top: 0, left: -80, width: W * 0.55, height: H * 0.52,
    backgroundColor: 'transparent',
    transform: [{ skewX: '18deg' }], zIndex: 0,
  },
  diagRight: {
    position: 'absolute', top: 0, right: -80, width: W * 0.55, height: H * 0.52,
    backgroundColor: 'transparent',
    transform: [{ skewX: '-18deg' }], zIndex: 0,
  },
  centerBlueGlow: {
    position: 'absolute', top: H * 0.04, left: W / 2 - 110, width: 220, height: 240,
    borderRadius: 120, backgroundColor: 'transparent', zIndex: 0,
  },

  /* Header */
  header: {
    paddingTop: 18, paddingBottom: 12,
    alignItems: 'center', position: 'relative', zIndex: 1,
  },
  backBtn:    { position: 'absolute', top: 16, left: 16, zIndex: 20 },
  backCircle: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: '#F2F4F7',
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 0, borderColor: 'transparent',
  },

  /* Afrique filigrane */
  africaWrap: {
    position: 'absolute', top: 50, left: W / 2 - 55,
    width: 110, height: 100, opacity: 0.06, zIndex: 0,
  },
  africaDot: {
    position: 'absolute', width: 4, height: 4, borderRadius: 2,
    backgroundColor: '#FFFFFF',
  },

  /* Logo */
  headerContent: { alignItems: 'center', marginTop: 0, zIndex: 1 },
  logoRing: {
    width: 48, height: 48, borderRadius: 24,
    backgroundColor: 'transparent',
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 6,
    borderWidth: 0, borderColor: 'transparent',
  },
  logoCircle: {
    width: 36, height: 36, borderRadius: 18,
    alignItems: 'center', justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 20, fontWeight: '700', color: '#172033',
    letterSpacing: 0.3, marginBottom: 3,
  },
  headerSub: {
    fontSize: 12, color: '#667085',
    letterSpacing: 0.2, marginBottom: 8,
  },

  progressMeta: {
    width: '100%', flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between', paddingHorizontal: 22, marginTop: 12,
  },
  progressMessage: { flex: 1, color: '#667085', fontSize: 12, marginRight: 12 },
  progressCount: { color: '#314B83', fontSize: 12, fontWeight: '700' },
  progressTrack: {
    width: '100%', height: 4, backgroundColor: '#E8EBF0',
    borderRadius: 2, marginTop: 8, overflow: 'hidden',
  },
  progressFill: { height: '100%', backgroundColor: '#2E6CB8', borderRadius: 2 },

  /* Carte */
  scroll: { flex: 1, zIndex: 2 },
  cardLine: {
    height: 1, backgroundColor: '#EAECF0',
    shadowColor: '#4A90D9', shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0, shadowRadius: 0, elevation: 0, zIndex: 2,
  },
  card: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 22, paddingTop: 22, zIndex: 2,
  },

  /* En-tête section */
  sectionHead: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 14 },
  sectionIconWrap: {
    width: 38, height: 38, borderRadius: 10,
    backgroundColor: '#EBF2FF',
    alignItems: 'center', justifyContent: 'center',
  },
  sectionStep:  { fontSize: 11, color: '#7FA5D0', fontWeight: '600', marginBottom: 1 },
  sectionTitle: { fontSize: 16, fontWeight: '800', color: '#0A1535' },
  sectionSep:   { height: 1, backgroundColor: '#EBF2FF', marginBottom: 20 },

  /* Toggle */
  toggle: {
    flexDirection: 'row', backgroundColor: '#EBF2FF',
    borderRadius: 11, padding: 4, marginBottom: 20,
  },
  toggleBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center',
    justifyContent: 'center', paddingVertical: 10,
    borderRadius: 8, gap: 6,
  },
  toggleBtnActive: { backgroundColor: '#1A3A8F' },
  toggleText:       { fontSize: 13, fontWeight: '500', color: '#4A6FA8' },
  toggleTextActive: { color: '#FFFFFF', fontWeight: '700' },

  /* Champs */
  row: { flexDirection: 'row', marginBottom: 0 },
  fieldLabel: {
    fontSize: 11, fontWeight: '700', color: '#1A3A8F',
    letterSpacing: 0.9, textTransform: 'uppercase', marginBottom: 7,
  },
  optionalTag: {
    fontSize: 10, color: '#7FA5D0', fontWeight: '500',
    textTransform: 'none', letterSpacing: 0,
  },
  inputWrap: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#F8FAFF',
    borderRadius: 12, borderWidth: 1.5, borderColor: '#D4E3F5',
    overflow: 'hidden', marginBottom: 5,
  },
  inputErr: { borderColor: '#E24B4A', backgroundColor: '#FDF5F5' },
  iconBox: {
    width: 42, alignSelf: 'stretch',
    alignItems: 'center', justifyContent: 'center',
    backgroundColor: '#EBF2FF',
  },
  phonePrefix: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 10, gap: 5, backgroundColor: '#EBF2FF',
  },
  prefixCode:    { fontSize: 12, fontWeight: '700', color: '#1A3A8F' },
  prefixDivider: { width: 1, height: 20, backgroundColor: '#D4E3F5', marginLeft: 4 },
  input: {
    flex: 1, fontSize: 15, color: '#0A1535',
    paddingVertical: 14, paddingHorizontal: 12,
  },
  eyeBtn: { paddingHorizontal: 12 },

  errorRow:  { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 6 },
  errorText: { fontSize: 12, color: '#E24B4A' },
  successRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 6, backgroundColor: '#EDFDF2', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8, borderWidth: 1, borderColor: '#B7F4C9' },
  successText: { fontSize: 12, fontWeight: '700', color: '#16803C' },
  hintText: { fontSize: 11, color: '#7FA5D0', marginTop: 4, marginBottom: 8, lineHeight: 16 },

  /* Diplômes */
  diplomeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 9, marginBottom: 4 },
  diplomeItem: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    paddingVertical: 12, paddingHorizontal: 16,
    borderRadius: 11, borderWidth: 1.5, borderColor: '#D4E3F5',
    backgroundColor: '#F8FAFF',
  },
  diplomeItemActive: { backgroundColor: '#1A3A8F', borderColor: '#1A3A8F' },
  diplomeText:       { fontSize: 13, fontWeight: '700', color: '#1A3A8F' },
  diplomeTextActive: { color: '#FFFFFF' },
  checkBadge: {
    width: 18, height: 18, borderRadius: 9,
    backgroundColor: 'rgba(255,255,255,0.20)',
    alignItems: 'center', justifyContent: 'center',
  },

  /* Code parrain */
  noCodeRow: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'center', gap: 5, paddingVertical: 8,
  },
  noCodeText: { fontSize: 12, color: '#7FA5D0', fontWeight: '500' },

  /* Bouton principal */
  btnWrap: {
    borderRadius: 14, marginTop: 22, marginBottom: 16,
    shadowColor: '#1A3A8F', shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.32, shadowRadius: 14, elevation: 10,
  },
  btn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    paddingVertical: 17, borderRadius: 14,
  },
  btnText: { fontSize: 16, fontWeight: '900', color: '#FFFFFF', letterSpacing: 0.4 },

  /* Lien connexion */
  loginRow:  { flexDirection: 'row', justifyContent: 'center', paddingVertical: 4, paddingBottom: 10 },
  loginText: { fontSize: 14, color: '#7FA5D0' },
  loginLink: { fontSize: 14, fontWeight: '900', color: '#1A3A8F' },
});