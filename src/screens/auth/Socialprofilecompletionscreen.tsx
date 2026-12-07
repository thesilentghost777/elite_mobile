import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, KeyboardAvoidingView, Platform, ActivityIndicator, Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING } from '../../constants/theme';
import { api } from '../../services/api';
import { useAuthStore } from '../../store/authStore';

const NIVEAUX = [
  { value: 'primaire',      label: 'Primaire' },
  { value: 'secondaire',    label: 'Secondaire' },
  { value: 'universitaire', label: 'Universitaire' },
];

interface Props {
  navigation: any;
  onCompleted?: () => void;
}

export const SocialProfileCompletionScreen: React.FC<Props> = ({ navigation, onCompleted }) => {
  const { user, updateUser } = useAuthStore();
  const [loading, setLoading] = useState(false);
  const [errors,  setErrors]  = useState<Record<string, string>>({});
  const [codeChecking, setCodeChecking] = useState(false);
  const [codeInfo, setCodeInfo] = useState<{ valid: boolean; label?: string; message?: string } | null>(null);

  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);
  const latestCodeRef = useRef<string>('');

  const [form, setForm] = useState({
    nom:                   user?.nom    || '',
    prenom:                user?.prenom || '',
    dernier_diplome:       '',
    ville:                 user?.ville  || '',
    telephone:             user?.telephone || '',
    referral_code:         '',
    password:              '',
    password_confirmation: '',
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

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.nom.trim())      e.nom             = 'Nom requis';
    if (!form.prenom.trim())   e.prenom          = 'Prénom requis';
    if (!form.dernier_diplome) e.dernier_diplome = 'Niveau requis';
    if (!form.ville.trim())    e.ville           = 'Ville requise';
    if (!form.telephone.trim()) e.telephone = 'Numéro WhatsApp requis';
    if (!form.referral_code.trim()) {
      e.referral_code = 'Code de parrainage ou centre partenaire obligatoire';
    } else if (codeInfo && !codeInfo.valid) {
      e.referral_code = codeInfo.message || 'Code invalide ou centre introuvable';
    }
    if (form.password && form.password.length < 6)
      e.password = 'Minimum 6 caractères';
    if (form.password && form.password !== form.password_confirmation)
      e.password_confirmation = 'Mots de passe différents';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async () => {
    if (loading) return;

    const refCode = form.referral_code.trim().toUpperCase();
    if (!refCode) {
      setErrors(e => ({ ...e, referral_code: 'Code de parrainage ou centre partenaire obligatoire' }));
      return;
    }

    if (!codeInfo || !codeInfo.valid) {
      setLoading(true);
      try {
        const res = await api.checkReferralCode(refCode);
        if (!res.data?.data?.valid) {
          setErrors(e => ({ ...e, referral_code: res.data?.data?.message || 'Code invalide ou centre introuvable' }));
          setLoading(false);
          return;
        }
        setCodeInfo({ valid: true, label: res.data.data.label });
      } catch (err: any) {
        const msg = err?.response?.data?.data?.message || err?.response?.data?.message || 'Code invalide ou centre introuvable';
        setErrors(e => ({ ...e, referral_code: msg }));
        setLoading(false);
        return;
      }
    }

    if (!validate()) {
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const payload: any = {
        nom: form.nom.trim(),
        prenom: form.prenom.trim(),
        dernier_diplome: form.dernier_diplome,
        ville: form.ville.trim(),
        telephone: form.telephone.trim(),
        referral_code: refCode,
      };
      if (form.password) {
        payload.password = form.password;
        payload.password_confirmation = form.password_confirmation;
      }

      const response = await api.completeSocialProfile(payload);
      updateUser(response.data.data.user);

      if (response.data.data.needs_otp && response.data.data.telephone) {
        navigation.navigate('WhatsappOtpVerification', { telephone: response.data.data.telephone });
        return;
      }

      if (onCompleted) {
        onCompleted();
      } else {
        navigation.navigate('MainTabs');
      }
    } catch (err: any) {
      Alert.alert('Erreur', err?.response?.data?.message || 'Erreur lors de la mise à jour');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={s.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      {/* ── Header ── */}
      <LinearGradient colors={[COLORS.primary, '#7C3AED']} style={s.header}>
        <View style={s.headerContent}>
          <View style={s.iconBox}>
            <Ionicons name="person-add-outline" size={32} color={COLORS.primary} />
          </View>
          <Text style={s.title}>Complétez votre profil</Text>
          <Text style={s.subtitle}>Quelques informations supplémentaires</Text>
        </View>
      </LinearGradient>

      <ScrollView
        style={{ flex: 1 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={s.form}>

          {/* ── Prénom & Nom ── */}
          <View style={s.row}>
            <View style={{ flex: 1 }}>
              <Text style={s.label}>Prénom</Text>
              <View style={s.inputWrap}>
                <Ionicons name="person-outline" size={18} color="#9CA3AF" style={s.inputIcon} />
                <TextInput
                  style={s.input}
                  value={form.prenom}
                  onChangeText={v => update('prenom', v)}
                  placeholder="Jean"
                  placeholderTextColor="#9CA3AF"
                  editable={!loading}
                />
              </View>
              {errors.prenom ? <Text style={s.error}>{errors.prenom}</Text> : null}
            </View>
            <View style={{ width: 12 }} />
            <View style={{ flex: 1 }}>
              <Text style={s.label}>Nom</Text>
              <View style={s.inputWrap}>
                <Ionicons name="person-outline" size={18} color="#9CA3AF" style={s.inputIcon} />
                <TextInput
                  style={s.input}
                  value={form.nom}
                  onChangeText={v => update('nom', v)}
                  placeholder="Dupont"
                  placeholderTextColor="#9CA3AF"
                  editable={!loading}
                />
              </View>
              {errors.nom ? <Text style={s.error}>{errors.nom}</Text> : null}
            </View>
          </View>

          <Text style={[s.label, { marginTop: SPACING.md }]}>Téléphone WhatsApp</Text>
          <View style={[s.inputWrap, errors.telephone && { borderColor: '#EF4444' }]}>
            <Text style={s.phonePrefix}>+237</Text>
            <TextInput
              style={s.input}
              value={form.telephone}
              onChangeText={value => update('telephone', value.replace(/\D/g, ''))}
              placeholder="6XXXXXXXX"
              placeholderTextColor="#9CA3AF"
              keyboardType="phone-pad"
              maxLength={9}
              editable={!loading}
            />
          </View>
          {errors.telephone ? <Text style={s.error}>{errors.telephone}</Text> : null}
          <Text style={s.hintText}>Un code obligatoire sera envoyé sur WhatsApp pour sécuriser votre compte.</Text>

          {/* ── Niveau d'études ── */}
          <Text style={[s.label, { marginTop: SPACING.md }]}>Niveau d'études</Text>
          <View style={s.diplomeGrid}>
            {NIVEAUX.map(n => (
              <TouchableOpacity
                key={n.value}
                style={[s.diplomeItem, form.dernier_diplome === n.value && s.diplomeItemActive]}
                onPress={() => update('dernier_diplome', n.value)}
                disabled={loading}
              >
                <Ionicons
                  name={form.dernier_diplome === n.value ? 'checkmark-circle' : 'school-outline'}
                  size={18}
                  color={form.dernier_diplome === n.value ? '#fff' : COLORS.primary}
                />
                <Text style={[s.diplomeText, form.dernier_diplome === n.value && s.diplomeTextActive]}>
                  {n.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          {errors.dernier_diplome ? <Text style={s.error}>{errors.dernier_diplome}</Text> : null}

          {/* ── Ville ── */}
          <Text style={[s.label, { marginTop: SPACING.md }]}>Ville</Text>
          <View style={s.inputWrap}>
            <Ionicons name="location-outline" size={18} color="#9CA3AF" style={s.inputIcon} />
            <TextInput
              style={s.input}
              value={form.ville}
              onChangeText={v => update('ville', v)}
              placeholder="Douala, Yaoundé..."
              placeholderTextColor="#9CA3AF"
              editable={!loading}
            />
          </View>
          {errors.ville ? <Text style={s.error}>{errors.ville}</Text> : null}

          {/* ── Code de parrainage ── */}
          <Text style={[s.label, { marginTop: SPACING.md }]}>
            Code de parrainage / Centre partenaire <Text style={{ color: '#EF4444' }}>*</Text>
          </Text>
          <View style={[s.inputWrap, (errors.referral_code || (codeInfo && !codeInfo.valid)) && { borderColor: '#EF4444' }]}>
            <Ionicons name="people-outline" size={18} color="#9CA3AF" style={s.inputIcon} />
            <TextInput
              style={s.input}
              value={form.referral_code}
              onChangeText={handleCodeChange}
              placeholder="Ex: CFPAM-DLA ou code parrain"
              placeholderTextColor="#9CA3AF"
              autoCapitalize="characters"
              editable={!loading}
            />
            {codeChecking ? (
              <ActivityIndicator size="small" color={COLORS.primary} style={{ marginRight: 12 }} />
            ) : form.referral_code ? (
              <TouchableOpacity onPress={() => { update('referral_code', ''); setCodeInfo(null); }} style={s.eyeBtn}>
                <Ionicons name="close-circle-outline" size={18} color="#9CA3AF" />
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
            <Text style={s.error}>{codeInfo.message || 'Code invalide ou centre introuvable'}</Text>
          )}

          {errors.referral_code ? <Text style={s.error}>{errors.referral_code}</Text> : null}

          <Text style={s.hintText}>
            Renseignez le code fourni par votre centre de formation partenaire ou votre parrain.
          </Text>

          {/* ── Mot de passe (optionnel) ── */}
          <Text style={[s.label, { marginTop: SPACING.md }]}>
            Définir un mot de passe{' '}
            <Text style={{ color: '#9CA3AF', fontWeight: '400' }}>(optionnel)</Text>
          </Text>
          <View style={s.inputWrap}>
            <Ionicons name="lock-closed-outline" size={18} color="#9CA3AF" style={s.inputIcon} />
            <TextInput
              style={s.input}
              value={form.password}
              onChangeText={v => update('password', v)}
              placeholder="Minimum 6 caractères"
              placeholderTextColor="#9CA3AF"
              secureTextEntry={!showPwd}
              editable={!loading}
            />
            <TouchableOpacity onPress={() => setShowPwd(p => !p)} style={s.eyeBtn}>
              <Ionicons
                name={showPwd ? 'eye-outline' : 'eye-off-outline'}
                size={18}
                color="#9CA3AF"
              />
            </TouchableOpacity>
          </View>
          {errors.password ? <Text style={s.error}>{errors.password}</Text> : null}

          {/* ── Confirmation mot de passe ── */}
          {form.password.length > 0 && (
            <>
              <Text style={[s.label, { marginTop: SPACING.sm }]}>Confirmer le mot de passe</Text>
              <View style={s.inputWrap}>
                <Ionicons name="lock-closed-outline" size={18} color="#9CA3AF" style={s.inputIcon} />
                <TextInput
                  style={s.input}
                  value={form.password_confirmation}
                  onChangeText={v => update('password_confirmation', v)}
                  placeholder="Retapez le mot de passe"
                  placeholderTextColor="#9CA3AF"
                  secureTextEntry={!showPwd2}
                  editable={!loading}
                />
                <TouchableOpacity onPress={() => setShowPwd2(p => !p)} style={s.eyeBtn}>
                  <Ionicons
                    name={showPwd2 ? 'eye-outline' : 'eye-off-outline'}
                    size={18}
                    color="#9CA3AF"
                  />
                </TouchableOpacity>
              </View>
              {errors.password_confirmation
                ? <Text style={s.error}>{errors.password_confirmation}</Text>
                : null}
            </>
          )}

          {/* ── Bouton submit ── */}
          <TouchableOpacity
            style={[s.btnPrimary, loading && { opacity: 0.7 }]}
            onPress={handleSubmit}
            disabled={loading}
          >
            {loading
              ? <ActivityIndicator color="#fff" />
              : (
                <>
                  <Text style={s.btnPrimaryText}>Terminer mon profil</Text>
                  <Ionicons name="checkmark-circle-outline" size={20} color="#fff" style={{ marginLeft: 8 }} />
                </>
              )
            }
          </TouchableOpacity>

        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const s = StyleSheet.create({
  container:         { flex: 1, backgroundColor: '#F5F6FA' },
  header:            { paddingTop: 60, paddingBottom: 32, borderBottomLeftRadius: 28, borderBottomRightRadius: 28 },
  headerContent:     { alignItems: 'center' },
  iconBox:           { width: 72, height: 72, borderRadius: 36, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  title:             { fontSize: 22, fontWeight: '700', color: '#fff' },
  subtitle:          { fontSize: 14, color: 'rgba(255,255,255,.8)', marginTop: 4 },
  form:              { padding: 24 },
  row:               { flexDirection: 'row' },
  label:             { fontSize: 13, fontWeight: '600', color: '#374151', marginBottom: 6 },
  phonePrefix:       { color: '#344054', fontSize: 14, fontWeight: '600', paddingLeft: 14, paddingRight: 4 },
  inputWrap:         { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 14, borderWidth: 1.5, borderColor: '#E5E7EB', overflow: 'hidden' },
  inputIcon:         { paddingLeft: 14 },
  input:             { flex: 1, fontSize: 15, color: '#111827', paddingVertical: 14, paddingHorizontal: 12 },
  eyeBtn:            { paddingHorizontal: 14 },
  error:             { fontSize: 12, color: '#EF4444', marginTop: 4 },
  diplomeGrid:       { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  diplomeItem:       { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, paddingHorizontal: 14, borderRadius: 10, borderWidth: 2, borderColor: COLORS.primary, backgroundColor: '#fff', gap: 6 },
  diplomeItemActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  diplomeText:       { fontSize: 13, fontWeight: '600', color: COLORS.primary },
  diplomeTextActive: { color: '#fff' },
  noCodeBtn:         { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 8 },
  noCodeText:        { fontSize: 13, color: COLORS.primary, fontWeight: '500' },
  successRow:        { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 6, backgroundColor: '#EDFDF2', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8, borderWidth: 1, borderColor: '#B7F4C9' },
  successText:       { fontSize: 12, fontWeight: '700', color: '#16803C' },
  hintText:          { fontSize: 11, color: '#6B7280', marginTop: 4, lineHeight: 16 },
  btnPrimary:        { flexDirection: 'row', backgroundColor: COLORS.primary, borderRadius: 14, paddingVertical: 16, alignItems: 'center', justifyContent: 'center', marginTop: 28, marginBottom: 24 },
  btnPrimaryText:    { fontSize: 16, fontWeight: '600', color: '#fff' },
});