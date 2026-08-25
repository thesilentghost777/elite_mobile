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
import { COLORS, SPACING } from '../../constants/theme';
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
type RegMethod = 'telephone' | 'email';

const NIVEAUX = [
  { value: 'primaire',      label: 'Primaire',      icon: 'book-outline' as const },
  { value: 'secondaire',    label: 'Secondaire',    icon: 'school-outline' as const },
  { value: 'universitaire', label: 'Universitaire', icon: 'library-outline' as const },
];

const STEPS = [
  { icon: 'person-outline'      as const, label: 'Identité',  title: 'Informations personnelles' },
  { icon: 'school-outline'      as const, label: 'Parcours',  title: 'Études & localisation'     },
  { icon: 'lock-closed-outline' as const, label: 'Sécurité',  title: 'Mot de passe & parrainage' },
];

interface Props { navigation: any; }

export const RegisterScreen: React.FC<Props> = ({ navigation }) => {
  const { register, loginWithGoogle, loginWithApple } = useAuthStore();

  const [method,  setMethod]  = useState<RegMethod>('telephone');
  const [step,    setStep]    = useState(1);
  const [loading, setLoading] = useState(false);
  const [errors,  setErrors]  = useState<Record<string, string>>({});
  const [codeChecking, setCodeChecking] = useState(false);
  const [codeInfo, setCodeInfo] = useState<{ valid: boolean; label?: string; message?: string } | null>(null);

  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);
  const latestCodeRef = useRef<string>('');

  const [form, setForm] = useState({
    nom: '', prenom: '', telephone: '', email: '',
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

  const validateStep1 = () => {
    const e: Record<string, string> = {};
    if (!form.nom.trim())    e.nom    = 'Nom requis';
    if (!form.prenom.trim()) e.prenom = 'Prénom requis';
    if (method === 'telephone') {
      if (!form.telephone.trim()) e.telephone = 'Numéro requis';
    } else {
      if (!form.email.trim() || !form.email.includes('@')) e.email = 'Email invalide';
    }
    setErrors(e); return Object.keys(e).length === 0;
  };

  const validateStep2 = () => {
    const e: Record<string, string> = {};
    if (!form.dernier_diplome) e.dernier_diplome = 'Sélectionnez un niveau';
    if (!form.ville.trim())    e.ville           = 'Ville requise';
    setErrors(e); return Object.keys(e).length === 0;
  };

  const validateStep3 = () => {
    const e: Record<string, string> = {};
    if (!form.password || form.password.length < 6) e.password = 'Minimum 6 caractères';
    if (form.password !== form.password_confirmation) e.password_confirmation = 'Mots de passe différents';
    if (!form.referral_code.trim()) {
      e.referral_code = 'Code de parrainage ou de centre partenaire obligatoire';
    } else if (codeInfo && !codeInfo.valid) {
      e.referral_code = codeInfo.message || 'Code invalide ou centre partenaire introuvable';
    }
    setErrors(e); return Object.keys(e).length === 0;
  };

  const nextStep = () => {
    if (step === 1 && validateStep1()) setStep(2);
    else if (step === 2 && validateStep2()) setStep(3);
  };

  const handleRegister = async () => {
    if (loading) return;

    const refCode = form.referral_code.trim().toUpperCase();
    if (!refCode) {
      setErrors(e => ({ ...e, referral_code: 'Code de parrainage ou de centre partenaire obligatoire' }));
      return;
    }

    // Si le code n'est pas encore validé, on le vérifie immédiatement
    if (!codeInfo || !codeInfo.valid) {
      setLoading(true);
      try {
        const res = await api.checkReferralCode(refCode);
        if (!res.data?.data?.valid) {
          setErrors(e => ({ ...e, referral_code: res.data?.data?.message || 'Code invalide ou centre partenaire introuvable' }));
          setLoading(false);
          return;
        }
        setCodeInfo({ valid: true, label: res.data.data.label });
      } catch (err: any) {
        const msg = err?.response?.data?.data?.message || err?.response?.data?.message || 'Code invalide ou centre partenaire introuvable';
        setErrors(e => ({ ...e, referral_code: msg }));
        setLoading(false);
        return;
      }
    }

    if (!validateStep3()) {
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const payload: any = {
        nom: form.nom.trim(), prenom: form.prenom.trim(),
        dernier_diplome: form.dernier_diplome, ville: form.ville.trim(),
        password: form.password, password_confirmation: form.password_confirmation,
        referral_code: refCode,
      };
      if (method === 'telephone') payload.telephone = form.telephone.trim();
      else payload.email = form.email.trim().toLowerCase();

      const result = await register(payload);
      if (result.needsOtp && result.email)
        navigation.navigate('OtpVerification', { email: result.email });
    } catch (err: any) {
      Alert.alert('Erreur', err?.response?.data?.message || err.message || "Erreur d'inscription");
    } finally { setLoading(false); }
  };

  const handleGoogle = async () => {
    if (loading) return; setLoading(true);
    try { await loginWithGoogle(); }
    catch (err: any) { Alert.alert('Erreur Google', err.message || 'Connexion échouée'); }
    finally { setLoading(false); }
  };

  const handleApple = async () => {
    if (loading) return; setLoading(true);
    try { await loginWithApple(); }
    catch (err: any) { Alert.alert('Erreur Apple', err.message || 'Connexion échouée'); }
    finally { setLoading(false); }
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

  // ── Étape 1 ──────────────────────────────────────────────
  const renderStep1 = () => (
    <>
      {/* Toggle méthode */}
      <View style={s.toggle}>
        {(['telephone', 'email'] as RegMethod[]).map(m => (
          <TouchableOpacity
            key={m}
            style={[s.toggleBtn, method === m && s.toggleBtnActive]}
            onPress={() => { setMethod(m); setErrors({}); }}
            activeOpacity={0.8}
          >
            <Ionicons
              name={m === 'telephone' ? 'call-outline' : 'mail-outline'}
              size={14}
              color={method === m ? '#FFFFFF' : '#4A6FA8'}
            />
            <Text style={[s.toggleText, method === m && s.toggleTextActive]}>
              {m === 'telephone' ? 'Téléphone' : 'Email'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Nom + Prénom */}
      <View style={s.row}>
        <View style={{ flex: 1 }}>
          <Text style={s.fieldLabel}>Nom</Text>
          <View style={[s.inputWrap, errors.nom && s.inputErr]}>
            <View style={s.iconBox}><Ionicons name="person-outline" size={16} color="#2E6CB8" /></View>
            <TextInput style={s.input} placeholder="Dupont" placeholderTextColor="#A8C0E0"
              value={form.nom} onChangeText={v => update('nom', v)} editable={!loading} />
          </View>
          {errors.nom ? <View style={s.errorRow}><Ionicons name="alert-circle-outline" size={13} color="#E24B4A" /><Text style={s.errorText}>{errors.nom}</Text></View> : null}
        </View>
        <View style={{ width: 10 }} />
        <View style={{ flex: 1 }}>
          <Text style={s.fieldLabel}>Prénom</Text>
          <View style={[s.inputWrap, errors.prenom && s.inputErr]}>
            <View style={s.iconBox}><Ionicons name="person-outline" size={16} color="#2E6CB8" /></View>
            <TextInput style={s.input} placeholder="Jean" placeholderTextColor="#A8C0E0"
              value={form.prenom} onChangeText={v => update('prenom', v)} editable={!loading} />
          </View>
          {errors.prenom ? <View style={s.errorRow}><Ionicons name="alert-circle-outline" size={13} color="#E24B4A" /><Text style={s.errorText}>{errors.prenom}</Text></View> : null}
        </View>
      </View>

      {/* Identifiant */}
      <Text style={[s.fieldLabel, { marginTop: 8 }]}>
        {method === 'telephone' ? 'Téléphone' : 'Adresse email'}
      </Text>
      {method === 'telephone' ? (
        <View style={[s.inputWrap, errors.telephone && s.inputErr]}>
          <View style={s.phonePrefix}>
            <Text style={{ fontSize: 16 }}>🇨🇲</Text>
            <Text style={s.prefixCode}>+237</Text>
            <View style={s.prefixDivider} />
          </View>
          <TextInput style={s.input} placeholder="6XXXXXXXX" placeholderTextColor="#A8C0E0"
            value={form.telephone} onChangeText={v => update('telephone', v)}
            keyboardType="phone-pad" maxLength={9} editable={!loading} />
        </View>
      ) : (
        <View style={[s.inputWrap, errors.email && s.inputErr]}>
          <View style={s.iconBox}><Ionicons name="mail-outline" size={16} color="#2E6CB8" /></View>
          <TextInput style={s.input} placeholder="votre@email.com" placeholderTextColor="#A8C0E0"
            value={form.email} onChangeText={v => update('email', v)}
            keyboardType="email-address" autoCapitalize="none" editable={!loading} />
        </View>
      )}
      {(errors.telephone || errors.email) ? (
        <View style={s.errorRow}>
          <Ionicons name="alert-circle-outline" size={13} color="#E24B4A" />
          <Text style={s.errorText}>{errors.telephone || errors.email}</Text>
        </View>
      ) : null}

      {/* Social */}
      <View style={s.divider}>
        <View style={s.dividerLine} />
        <Text style={s.dividerLabel}>ou continuer avec</Text>
        <View style={s.dividerLine} />
      </View>
      <View style={s.socialRow}>
        <TouchableOpacity style={s.socialBtn} onPress={handleGoogle} disabled={loading} activeOpacity={0.8}>
          <Text style={s.googleG}>G</Text>
          <Text style={s.socialBtnText}>Google</Text>
        </TouchableOpacity>
        <TouchableOpacity style={s.socialBtn} onPress={handleApple} disabled={loading} activeOpacity={0.8}>
          <Ionicons name="logo-apple" size={16} color="#0A1535" />
          <Text style={s.socialBtnText}>Apple</Text>
        </TouchableOpacity>
      </View>
    </>
  );

  // ── Étape 2 ──────────────────────────────────────────────
  const renderStep2 = () => (
    <>
      <Text style={s.fieldLabel}>Niveau d'études</Text>
      <View style={s.diplomeGrid}>
        {NIVEAUX.map(n => {
          const active = form.dernier_diplome === n.value;
          return (
            <TouchableOpacity
              key={n.value}
              style={[s.diplomeItem, active && s.diplomeItemActive]}
              onPress={() => update('dernier_diplome', n.value)}
              disabled={loading}
              activeOpacity={0.8}
            >
              <Ionicons name={n.icon} size={18} color={active ? '#FFFFFF' : '#2E6CB8'} />
              <Text style={[s.diplomeText, active && s.diplomeTextActive]}>{n.label}</Text>
              {active && (
                <View style={s.checkBadge}>
                  <Ionicons name="checkmark" size={11} color="#1A3A8F" />
                </View>
              )}
            </TouchableOpacity>
          );
        })}
      </View>
      {errors.dernier_diplome ? (
        <View style={[s.errorRow, { marginBottom: 12 }]}>
          <Ionicons name="alert-circle-outline" size={13} color="#E24B4A" />
          <Text style={s.errorText}>{errors.dernier_diplome}</Text>
        </View>
      ) : <View style={{ height: 16 }} />}

      <Text style={s.fieldLabel}>Ville</Text>
      <View style={[s.inputWrap, errors.ville && s.inputErr]}>
        <View style={s.iconBox}><Ionicons name="location-outline" size={16} color="#2E6CB8" /></View>
        <TextInput style={s.input} placeholder="Douala, Yaoundé…" placeholderTextColor="#A8C0E0"
          value={form.ville} onChangeText={v => update('ville', v)} editable={!loading} />
      </View>
      {errors.ville ? (
        <View style={s.errorRow}>
          <Ionicons name="alert-circle-outline" size={13} color="#E24B4A" />
          <Text style={s.errorText}>{errors.ville}</Text>
        </View>
      ) : null}
    </>
  );

  // ── Étape 3 ──────────────────────────────────────────────
  const renderStep3 = () => (
    <>
      <Text style={s.fieldLabel}>Mot de passe</Text>
      <View style={[s.inputWrap, errors.password && s.inputErr]}>
        <View style={s.iconBox}><Ionicons name="lock-closed-outline" size={16} color="#2E6CB8" /></View>
        <TextInput style={s.input} placeholder="Minimum 6 caractères" placeholderTextColor="#A8C0E0"
          value={form.password} onChangeText={v => update('password', v)}
          secureTextEntry={!showPwd} editable={!loading} />
        <TouchableOpacity onPress={() => setShowPwd(p => !p)} style={s.eyeBtn}>
          <Ionicons name={showPwd ? 'eye-outline' : 'eye-off-outline'} size={16} color="#7FA5D0" />
        </TouchableOpacity>
      </View>
      {errors.password ? (
        <View style={[s.errorRow, { marginBottom: 12 }]}>
          <Ionicons name="alert-circle-outline" size={13} color="#E24B4A" />
          <Text style={s.errorText}>{errors.password}</Text>
        </View>
      ) : <View style={{ height: 12 }} />}

      <Text style={s.fieldLabel}>Confirmer le mot de passe</Text>
      <View style={[s.inputWrap, errors.password_confirmation && s.inputErr]}>
        <View style={s.iconBox}><Ionicons name="lock-closed-outline" size={16} color="#2E6CB8" /></View>
        <TextInput style={s.input} placeholder="Retapez votre mot de passe" placeholderTextColor="#A8C0E0"
          value={form.password_confirmation} onChangeText={v => update('password_confirmation', v)}
          secureTextEntry={!showPwd2} editable={!loading} />
        <TouchableOpacity onPress={() => setShowPwd2(p => !p)} style={s.eyeBtn}>
          <Ionicons name={showPwd2 ? 'eye-outline' : 'eye-off-outline'} size={16} color="#7FA5D0" />
        </TouchableOpacity>
      </View>
      {errors.password_confirmation ? (
        <View style={[s.errorRow, { marginBottom: 12 }]}>
          <Ionicons name="alert-circle-outline" size={13} color="#E24B4A" />
          <Text style={s.errorText}>{errors.password_confirmation}</Text>
        </View>
      ) : <View style={{ height: 12 }} />}

      <Text style={s.fieldLabel}>
        Code de parrainage / Centre partenaire <Text style={{ color: '#E24B4A' }}>*</Text>
      </Text>
      <View style={[s.inputWrap, (errors.referral_code || (codeInfo && !codeInfo.valid)) && s.inputErr]}>
        <View style={s.iconBox}><Ionicons name="people-outline" size={16} color="#2E6CB8" /></View>
        <TextInput
          style={s.input}
          placeholder="Ex: CFPAM-DLA ou code parrain"
          placeholderTextColor="#A8C0E0"
          value={form.referral_code}
          onChangeText={handleCodeChange}
          autoCapitalize="characters"
          editable={!loading}
        />
        {codeChecking ? (
          <ActivityIndicator size="small" color="#2E6CB8" style={{ marginRight: 12 }} />
        ) : form.referral_code ? (
          <TouchableOpacity onPress={() => { update('referral_code', ''); setCodeInfo(null); }} style={s.eyeBtn}>
            <Ionicons name="close-circle-outline" size={16} color="#7FA5D0" />
          </TouchableOpacity>
        ) : null}
      </View>

      {codeInfo?.valid && (
        <View style={s.successRow}>
          <Ionicons name="checkmark-circle" size={15} color="#16803C" />
          <Text style={s.successText}>{codeInfo.label}</Text>
        </View>
      )}

      {codeInfo && !codeInfo.valid && (
        <View style={s.errorRow}>
          <Ionicons name="alert-circle-outline" size={13} color="#E24B4A" />
          <Text style={s.errorText}>{codeInfo.message || 'Code invalide ou centre introuvable'}</Text>
        </View>
      )}

      {errors.referral_code ? (
        <View style={s.errorRow}>
          <Ionicons name="alert-circle-outline" size={13} color="#E24B4A" />
          <Text style={s.errorText}>{errors.referral_code}</Text>
        </View>
      ) : null}

      <Text style={s.hintText}>
        Entrez le code fourni par votre centre partenaire ou votre parrain pour rattacher votre compte et vos cours.
      </Text>
    </>
  );

  // ── Render principal ─────────────────────────────────────
  return (
    <KeyboardAvoidingView style={s.root} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <StatusBar barStyle="light-content" />

      {/* Fond bleu profond */}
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
      <View style={s.centerBlueGlow} />

      {/* ── HEADER ── */}
      <View style={s.header}>

        {/* Bouton retour */}
        <TouchableOpacity
          style={s.backBtn}
          onPress={() => step > 1 ? setStep(step - 1) : navigation.goBack()}
        >
          <View style={s.backCircle}>
            <Ionicons name="arrow-back" size={19} color="#FFFFFF" />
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
            <LinearGradient colors={['#1A3A8F', '#2E6CB8', '#4A90D9']} style={s.logoCircle}>
              <Ionicons name={STEPS[step - 1].icon} size={34} color="#FFFFFF" />
            </LinearGradient>
          </View>
          <Text style={s.headerTitle}>Inscription</Text>
          <Text style={s.headerSub}>{STEPS[step - 1].title}</Text>
        </View>

        {/* ── STEPPER ── */}
        <View style={s.stepper}>
          {STEPS.map((st, i) => {
            const idx    = i + 1;
            const done   = idx < step;
            const active = idx === step;
            return (
              <React.Fragment key={idx}>
                {i > 0 && (
                  <View style={[s.connector, done && s.connectorDone]} />
                )}
                {/*
                  Or à 3% : SEULEMENT l'anneau extérieur du step actif.
                  Tout le reste est bleu ou blanc.
                */}
                <View style={[s.dotRing, active && s.dotRingGold]}>
                  <View style={[s.dot, done && s.dotDone, active && s.dotActive]}>
                    {done
                      ? <Ionicons name="checkmark" size={11} color="#FFFFFF" />
                      : <Text style={[s.dotNum, active && s.dotNumActive]}>{idx}</Text>
                    }
                  </View>
                </View>
              </React.Fragment>
            );
          })}
        </View>

        {/* Labels */}
        <View style={s.stepLabels}>
          {STEPS.map((st, i) => (
            <Text key={i} style={[s.stepLabel, (i + 1) === step && s.stepLabelActive]}>
              {st.label}
            </Text>
          ))}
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
              <Text style={s.sectionStep}>Étape {step} sur 3</Text>
              <Text style={s.sectionTitle}>{STEPS[step - 1].title}</Text>
            </View>
          </View>
          <View style={s.sectionSep} />

          {step === 1 && renderStep1()}
          {step === 2 && renderStep2()}
          {step === 3 && renderStep3()}

          {/* ── BOUTON — bleu dominant, pas d'or ── */}
          <TouchableOpacity
            style={[s.btnWrap, loading && { opacity: 0.72 }]}
            onPress={step < 3 ? nextStep : handleRegister}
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
                      {step < 3 ? 'Continuer' : 'Créer mon compte'}
                    </Text>
                    <Ionicons
                      name={step < 3 ? 'arrow-forward' : 'checkmark-circle-outline'}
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
  root: { flex: 1, backgroundColor: '#040D24' },

  /* Décors fond */
  diagLeft: {
    position: 'absolute', top: 0, left: -80, width: W * 0.55, height: H * 0.52,
    backgroundColor: 'rgba(46,108,184,0.12)',
    transform: [{ skewX: '18deg' }], zIndex: 0,
  },
  diagRight: {
    position: 'absolute', top: 0, right: -80, width: W * 0.55, height: H * 0.52,
    backgroundColor: 'rgba(46,108,184,0.12)',
    transform: [{ skewX: '-18deg' }], zIndex: 0,
  },
  centerBlueGlow: {
    position: 'absolute', top: H * 0.04, left: W / 2 - 110, width: 220, height: 240,
    borderRadius: 120, backgroundColor: 'rgba(74,144,217,0.08)', zIndex: 0,
  },

  /* Header */
  header: {
    paddingTop: 52, paddingBottom: 20,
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
    position: 'absolute', width: 4, height: 4, borderRadius: 2,
    backgroundColor: '#FFFFFF',
  },

  /* Logo */
  headerContent: { alignItems: 'center', marginTop: 4, zIndex: 1 },
  logoRing: {
    width: 80, height: 80, borderRadius: 40,
    backgroundColor: 'rgba(255,255,255,0.08)',
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 12,
    borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.14)',
  },
  logoCircle: {
    width: 64, height: 64, borderRadius: 32,
    alignItems: 'center', justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 24, fontWeight: '800', color: '#FFFFFF',
    letterSpacing: 0.3, marginBottom: 3,
  },
  headerSub: {
    fontSize: 12, color: 'rgba(255,255,255,0.50)',
    letterSpacing: 0.2, marginBottom: 20,
  },

  /* Stepper */
  stepper: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  connector:     { width: 44, height: 1.5, backgroundColor: 'rgba(255,255,255,0.13)' },
  connectorDone: { backgroundColor: '#2E6CB8' },

  /* Anneau extérieur — or UNIQUEMENT sur le step actif */
  dotRing: {
    width: 32, height: 32, borderRadius: 16,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1.5, borderColor: 'transparent',
  },
  dotRingGold: { borderColor: '#F5A623' }, /* ← seul usage de l'or dans tout le fichier */

  dot: {
    width: 26, height: 26, borderRadius: 13,
    backgroundColor: 'rgba(255,255,255,0.08)',
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.16)',
  },
  dotActive: { backgroundColor: '#2E6CB8', borderColor: '#4A90D9' },
  dotDone:   { backgroundColor: '#1A3A8F', borderColor: '#2E6CB8' },
  dotNum:       { fontSize: 11, fontWeight: '700', color: 'rgba(255,255,255,0.40)' },
  dotNumActive: { color: '#FFFFFF' },

  stepLabels: { flexDirection: 'row', gap: 30 },
  stepLabel:       { fontSize: 10, color: 'rgba(255,255,255,0.32)', fontWeight: '600', letterSpacing: 0.4 },
  stepLabelActive: { color: 'rgba(255,255,255,0.82)', fontWeight: '800' },

  /* Carte */
  scroll: { flex: 1, zIndex: 2 },
  cardLine: {
    height: 3, backgroundColor: '#2E6CB8',
    shadowColor: '#4A90D9', shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.7, shadowRadius: 8, elevation: 6, zIndex: 2,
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

  /* Séparateur */
  divider:      { flexDirection: 'row', alignItems: 'center', gap: 12, marginVertical: 18 },
  dividerLine:  { flex: 1, height: 1, backgroundColor: '#EBF2FF' },
  dividerLabel: { fontSize: 12, color: '#A8C0E0', fontWeight: '500' },

  /* Social */
  socialRow: { flexDirection: 'row', gap: 12, marginBottom: 4 },
  socialBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center',
    justifyContent: 'center', gap: 8,
    backgroundColor: '#FFFFFF', borderRadius: 12,
    borderWidth: 1.5, borderColor: '#D4E3F5',
    paddingVertical: 13,
  },
  googleG:       { fontSize: 16, fontWeight: '800', color: '#4285F4' },
  socialBtnText: { fontSize: 14, fontWeight: '600', color: '#0A1535' },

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