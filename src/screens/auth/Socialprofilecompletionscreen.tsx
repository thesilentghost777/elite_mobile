// screens/auth/SocialProfileCompletionScreen.tsx
import React, { useState } from 'react';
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

  const [form, setForm] = useState({
    nom:                   user?.nom    || '',
    prenom:                user?.prenom || '',
    dernier_diplome:       '',
    ville:                 user?.ville  || '',
    referral_code:         '',
    password:              '',
    password_confirmation: '',
  });
  const [showPwd,  setShowPwd]  = useState(false);
  const [showPwd2, setShowPwd2] = useState(false);

  const update = (key: string, val: string) => {
    setForm(f => ({ ...f, [key]: val }));
    if (errors[key]) setErrors(e => ({ ...e, [key]: '' }));
  };

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.nom.trim())      e.nom             = 'Nom requis';
    if (!form.prenom.trim())   e.prenom          = 'Prénom requis';
    if (!form.dernier_diplome) e.dernier_diplome = 'Niveau requis';
    if (!form.ville.trim())    e.ville           = 'Ville requise';
    if (form.password && form.password.length < 6)
      e.password = 'Minimum 6 caractères';
    if (form.password && form.password !== form.password_confirmation)
      e.password_confirmation = 'Mots de passe différents';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate() || loading) return;
    setLoading(true);
    try {
      const payload: any = { ...form };
      if (!payload.referral_code)   payload.referral_code = 'ELITE2026';
      if (!payload.password) {
        delete payload.password;
        delete payload.password_confirmation;
      }

      const response = await api.completeSocialProfile(payload);
      updateUser(response.data.data.user);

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
          <Text style={[s.label, { marginTop: SPACING.md }]}>Code de parrainage</Text>
          <View style={s.inputWrap}>
            <Ionicons name="people-outline" size={18} color="#9CA3AF" style={s.inputIcon} />
            <TextInput
              style={s.input}
              value={form.referral_code}
              onChangeText={v => update('referral_code', v.toUpperCase())}
              placeholder="Laisser vide = ELITE2026"
              placeholderTextColor="#9CA3AF"
              autoCapitalize="characters"
              editable={!loading}
            />
          </View>
          <TouchableOpacity
            style={s.noCodeBtn}
            onPress={() => update('referral_code', '')}
            disabled={loading}
          >
            <Ionicons name="help-circle-outline" size={16} color={COLORS.primary} />
            <Text style={s.noCodeText}>Je n'ai pas de code parrain</Text>
          </TouchableOpacity>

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
  btnPrimary:        { flexDirection: 'row', backgroundColor: COLORS.primary, borderRadius: 14, paddingVertical: 16, alignItems: 'center', justifyContent: 'center', marginTop: 28, marginBottom: 24 },
  btnPrimaryText:    { fontSize: 16, fontWeight: '600', color: '#fff' },
});