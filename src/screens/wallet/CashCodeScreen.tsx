// screens/wallet/CashCodeScreen.tsx
// Identité visuelle cohérente : bleu profond & blanc · or à 3% (input actif uniquement)

import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Alert,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useWalletStore } from '../../store/walletStore';

// ─────────────────────────────────────────────────────────
//  PALETTE (identique OtpVerificationScreen)
//  Bleu nuit   #040D24  #0A1535  #0D2060
//  Bleu moyen  #1A3A8F  #2E6CB8  #4A90D9
//  Bleu pâle   #EBF2FF  #F0F5FF  #F8FAFF
//  Blanc       #FFFFFF
//  Or (3%)     #F5A623 — uniquement : bordure input en saisie active
// ─────────────────────────────────────────────────────────

const { width: W, height: H } = Dimensions.get('window');

interface CashCodeScreenProps {
  navigation: any;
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

export const CashCodeScreen: React.FC<CashCodeScreenProps> = ({ navigation }) => {
  const { useCashCode, isLoading } = useWalletStore();
  const [code, setCode]       = useState('');
  const [focused, setFocused] = useState(false);
  const inputRef = useRef<TextInput>(null);

  const handleSubmit = async () => {
    if (!code.trim()) {
      Alert.alert('Erreur', 'Veuillez entrer un code caisse');
      return;
    }
    try {
      const result = await useCashCode(code.trim());
      const message = result.message || `Code validé avec succès !${result.points_credites ? `\nVous avez reçu +${result.points_credites} points.` : ''}`;
      Alert.alert(
        'Code Validé 🎉',
        message,
        [{ text: 'Super !', onPress: () => navigation.goBack() }]
      );
    } catch (error: any) {
      const msg =
        error?.response?.data?.errors?.code?.[0] ||
        error?.response?.data?.message ||
        'Code caisse invalide ou déjà utilisé';
      Alert.alert('Erreur', msg);
    }
  };

  const isActive = !!code.trim();

  return (
    <KeyboardAvoidingView
      style={s.root}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <StatusBar barStyle="light-content" />

      {/* ── FOND bleu profond ── */}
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
            <View key={i} style={[s.africaDot, { left: col * 10 + 10, top: row * 9 }]} />
          ))}
        </View>

        {/* Logo + titre */}
        <View style={s.headerContent}>
          <View style={s.logoRing}>
            <LinearGradient
              colors={['#1A3A8F', '#2E6CB8', '#4A90D9']}
              style={s.logoCircle}
            >
              <Ionicons name="ticket-outline" size={34} color="#FFFFFF" />
            </LinearGradient>
          </View>

          <Text style={s.headerTitle}>Code Caisse</Text>
          <Text style={s.headerSub}>Rechargez votre compte en points</Text>

          <View style={s.badgePill}>
            <Ionicons name="flash-outline" size={13} color="#4A90D9" />
            <Text style={s.badgePillText}>Utilisation unique par code</Text>
          </View>
        </View>
      </View>

      {/* ── Liseré bleu vif en haut de carte ── */}
      <View style={s.cardLine} />

      {/* ── CARTE ── */}
      <View style={s.card}>

        <Text style={s.hint}>
          Entrez le code fourni par{' '}
          <Text style={s.hintBold}>l'administration</Text>
        </Text>

        {/* Champ de saisie */}
        <TouchableOpacity
          activeOpacity={1}
          style={[
            s.inputWrapper,
            focused && !isActive && s.inputWrapperFocused,
            isActive && s.inputWrapperFilled,
          ]}
          onPress={() => inputRef.current?.focus()}
        >
          <Ionicons
            name="barcode-outline"
            size={20}
            color={isActive ? '#1A3A8F' : focused ? '#F5A623' : '#A0B8D8'}
          />
          <TextInput
            ref={inputRef}
            style={s.input}
            value={code}
            onChangeText={t => setCode(t.toUpperCase())}
            placeholder="CASH-XXXXXXXX"
            placeholderTextColor="#A0B8D8"
            autoCapitalize="characters"
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            editable={!isLoading}
          />
          {isActive && (
            <TouchableOpacity onPress={() => setCode('')} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
              <Ionicons name="close-circle" size={18} color="#7FA5D0" />
            </TouchableOpacity>
          )}
        </TouchableOpacity>

        {/* Infobox */}
        <View style={s.infoBox}>
          <Ionicons name="information-circle-outline" size={18} color="#4A90D9" />
          <Text style={s.infoText}>
            Chaque code caisse ne peut être utilisé <Text style={{ fontWeight: '800' }}>qu'une seule fois</Text> et est lié à votre compte.
          </Text>
        </View>

        {/* Séparateur */}
        <View style={s.sep} />

        {/* Bouton valider */}
        <TouchableOpacity
          style={[s.submitBtn, (!isActive || isLoading) && s.submitBtnDisabled]}
          onPress={handleSubmit}
          disabled={!isActive || isLoading}
          activeOpacity={0.8}
        >
          {isLoading ? (
            <ActivityIndicator color="#FFFFFF" size="small" />
          ) : (
            <>
              <Ionicons name="checkmark-circle-outline" size={19} color="#FFFFFF" />
              <Text style={s.submitBtnText}>Valider le code</Text>
            </>
          )}
        </TouchableOpacity>

        {/* Retour */}
        <TouchableOpacity
          style={s.backToLink}
          onPress={() => navigation.goBack()}
          activeOpacity={0.7}
        >
          <Ionicons name="arrow-back" size={13} color="#7FA5D0" />
          <Text style={s.backToLinkText}>Retour au portefeuille</Text>
        </TouchableOpacity>

      </View>

      {/* Points de progression */}
      <View style={s.progressHint}>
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

  /* Pilule badge */
  badgePill: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: 'rgba(255,255,255,0.09)',
    paddingHorizontal: 14, paddingVertical: 6,
    borderRadius: 20, borderWidth: 1, borderColor: 'rgba(255,255,255,0.14)',
  },
  badgePillText: {
    fontSize: 13, fontWeight: '600', color: 'rgba(255,255,255,0.80)',
    letterSpacing: 0.2,
  },

  /* ── Liseré + Carte ── */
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
    lineHeight: 20, marginBottom: 24, width: '100%',
  },
  hintBold: { fontWeight: '800', color: '#1A3A8F' },

  /* ── Champ de saisie ── */
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    width: '100%',
    borderRadius: 14,
    borderWidth: 2,
    borderColor: '#D4E3F5',
    backgroundColor: '#F8FAFF',
    paddingVertical: 16,
    paddingHorizontal: 18,
    marginBottom: 20,
  },
  /* Or à 3% : SEULEMENT la bordure quand focus + vide */
  inputWrapperFocused: {
    borderColor: '#F5A623',
    backgroundColor: '#FFFBF0',
  },
  /* Bleu quand rempli */
  inputWrapperFilled: {
    borderColor: '#1A3A8F',
    backgroundColor: '#EBF2FF',
  },
  input: {
    flex: 1,
    fontSize: 18,
    fontWeight: '800',
    color: '#0A1535',
    letterSpacing: 3,
    textAlign: 'center',
  },

  /* Infobox */
  infoBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    width: '100%',
    backgroundColor: 'rgba(74,144,217,0.08)',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: 'rgba(74,144,217,0.20)',
    marginBottom: 8,
  },
  infoText: {
    flex: 1, fontSize: 13, color: '#4A6FA8', lineHeight: 18,
  },

  /* Séparateur */
  sep: {
    width: '100%', height: 1,
    backgroundColor: '#EBF2FF',
    marginTop: 16, marginBottom: 24,
  },

  /* ── Bouton valider ── */
  submitBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    backgroundColor: '#1A3A8F', borderRadius: 14,
    paddingVertical: 15, paddingHorizontal: 24,
    width: '100%',
    shadowColor: '#1A3A8F', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.30, shadowRadius: 10, elevation: 6,
    marginBottom: 8,
  },
  submitBtnDisabled: {
    backgroundColor: '#F0F5FF',
    shadowOpacity: 0,
    elevation: 0,
  },
  submitBtnText: { fontSize: 15, fontWeight: '700', color: '#FFFFFF' },

  /* Retour */
  backToLink: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    marginTop: 16, paddingVertical: 6,
  },
  backToLinkText: { fontSize: 13, color: '#7FA5D0', fontWeight: '500' },

  /* ── Points de progression ── */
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