// screens/wallet/TransferScreen.tsx
// Identité visuelle cohérente : bleu profond & blanc · palette OTP

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useWalletStore } from '../../store/walletStore';

const { width: W, height: H } = Dimensions.get('window');

interface TransferScreenProps {
  navigation: any;
}

const STEPS = ['phone', 'amount', 'confirm'] as const;
type Step = typeof STEPS[number];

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

const STEP_LABELS = ['Destinataire', 'Montant', 'Confirmation'];
const STEP_ICONS  = ['person-outline', 'cash-outline', 'checkmark-circle-outline'];

export const TransferScreen: React.FC<TransferScreenProps> = ({ navigation }) => {
  const { findUser, transfer, balance, isLoading } = useWalletStore();
  const [step,      setStep]      = useState<Step>('phone');
  const [phone,     setPhone]     = useState('');
  const [points,    setPoints]    = useState('');
  const [motif,     setMotif]     = useState('');
  const [recipient, setRecipient] = useState<any>(null);
  const [searching, setSearching] = useState(false);

  const [phoneFocused, setPhoneFocused] = useState(false);
  const [pointsFocused, setPointsFocused] = useState(false);
  const [motifFocused,  setMotifFocused]  = useState(false);

  const stepIndex = STEPS.indexOf(step);

  const handleBack = () => {
    if (step === 'phone') navigation.goBack();
    else if (step === 'amount') setStep('phone');
    else setStep('amount');
  };

  const handleSearchUser = async () => {
    if (!phone.trim()) {
      Alert.alert('Erreur', 'Veuillez entrer un numéro de téléphone');
      return;
    }
    try {
      setSearching(true);
      const user = await findUser(phone.trim());
      setRecipient(user);
      setStep('amount');
    } catch (error: any) {
      Alert.alert('Erreur', error.response?.data?.message || 'Utilisateur non trouvé');
    } finally {
      setSearching(false);
    }
  };

  const handleContinue = () => {
    const amount = parseInt(points);
    if (!amount || amount <= 0) {
      Alert.alert('Erreur', 'Veuillez entrer un montant valide');
      return;
    }
    if (amount > balance) {
      Alert.alert('Erreur', 'Solde insuffisant');
      return;
    }
    setStep('confirm');
  };

  const handleTransfer = async () => {
    try {
      await transfer(phone, parseInt(points), motif);
      Alert.alert(
        'Succès',
        `Transfert de ${points} points effectué vers ${recipient.prenom} ${recipient.nom}`,
        [{ text: 'OK', onPress: () => navigation.goBack() }]
      );
    } catch (error: any) {
      Alert.alert('Erreur', error.response?.data?.message || 'Erreur lors du transfert');
    }
  };

  const headerIcon =
    step === 'phone'   ? 'call-outline'   :
    step === 'amount'  ? 'cash-outline'   :
                         'send-outline';
  const headerTitle =
    step === 'phone'   ? 'Transfert'      :
    step === 'amount'  ? 'Montant'        :
                         'Confirmation';
  const headerSub =
    step === 'phone'   ? 'Recherchez le destinataire' :
    step === 'amount'  ? 'Combien souhaitez-vous envoyer ?' :
                         'Vérifiez les détails';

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
      <View style={s.diagLeft} />
      <View style={s.diagRight} />
      <View style={s.centerGlow} />

      {/* ── HEADER ── */}
      <View style={s.header}>
        <TouchableOpacity style={s.backBtn} onPress={handleBack}>
          <View style={s.backCircle}>
            <Ionicons name="arrow-back" size={19} color="#FFFFFF" />
          </View>
        </TouchableOpacity>

        <View style={s.africaWrap} pointerEvents="none">
          {AFRICA_DOTS.map(([col, row], i) => (
            <View key={i} style={[s.africaDot, { left: col * 10 + 10, top: row * 9 }]} />
          ))}
        </View>

        <View style={s.headerContent}>
          <View style={s.logoRing}>
            <LinearGradient colors={['#1A3A8F', '#2E6CB8', '#4A90D9']} style={s.logoCircle}>
              <Ionicons name={headerIcon as any} size={32} color="#FFFFFF" />
            </LinearGradient>
          </View>
          <Text style={s.headerTitle}>{headerTitle}</Text>
          <Text style={s.headerSub}>{headerSub}</Text>
        </View>
      </View>

      {/* ── Liseré ── */}
      <View style={s.cardLine} />

      {/* ── CARTE BLANCHE ── */}
      <ScrollView
        style={s.card}
        contentContainerStyle={s.cardContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >

        {/* Stepper */}
        <View style={s.stepper}>
          {STEP_LABELS.map((label, i) => {
            const done    = i < stepIndex;
            const current = i === stepIndex;
            return (
              <React.Fragment key={i}>
                <View style={s.stepItem}>
                  <View style={[
                    s.stepDot,
                    done    && s.stepDotDone,
                    current && s.stepDotCurrent,
                  ]}>
                    {done ? (
                      <Ionicons name="checkmark" size={13} color="#FFFFFF" />
                    ) : (
                      <Ionicons
                        name={STEP_ICONS[i] as any}
                        size={13}
                        color={current ? '#FFFFFF' : '#A0B8D8'}
                      />
                    )}
                  </View>
                  <Text style={[s.stepLabel, current && s.stepLabelActive]}>{label}</Text>
                </View>
                {i < STEP_LABELS.length - 1 && (
                  <View style={[s.stepLine, done && s.stepLineDone]} />
                )}
              </React.Fragment>
            );
          })}
        </View>

        {/* ── ÉTAPE 1 : Téléphone ── */}
        {step === 'phone' && (
          <View style={s.section}>
            <Text style={s.hint}>
              Entrez le numéro de téléphone du{' '}
              <Text style={s.hintBold}>destinataire</Text>
            </Text>

            <View style={[
              s.inputWrapper,
              phoneFocused && !phone && s.inputWrapperFocused,
              !!phone && s.inputWrapperFilled,
            ]}>
              <Ionicons
                name="call-outline"
                size={19}
                color={!!phone ? '#1A3A8F' : phoneFocused ? '#F5A623' : '#A0B8D8'}
              />
              <TextInput
                style={s.textInput}
                value={phone}
                onChangeText={setPhone}
                placeholder="6XXXXXXXX"
                placeholderTextColor="#A0B8D8"
                keyboardType="phone-pad"
                onFocus={() => setPhoneFocused(true)}
                onBlur={() => setPhoneFocused(false)}
              />
              {!!phone && (
                <TouchableOpacity onPress={() => setPhone('')} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                  <Ionicons name="close-circle" size={17} color="#7FA5D0" />
                </TouchableOpacity>
              )}
            </View>

            <View style={s.sep} />

            <TouchableOpacity
              style={[s.submitBtn, (!phone.trim() || searching) && s.submitBtnDisabled]}
              onPress={handleSearchUser}
              disabled={!phone.trim() || searching}
              activeOpacity={0.8}
            >
              {searching ? (
                <ActivityIndicator color="#FFFFFF" size="small" />
              ) : (
                <>
                  <Ionicons name="search-outline" size={18} color="#FFFFFF" />
                  <Text style={s.submitBtnText}>Rechercher</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        )}

        {/* ── ÉTAPE 2 : Montant ── */}
        {step === 'amount' && recipient && (
          <View style={s.section}>
            {/* Carte destinataire */}
            <View style={s.recipientCard}>
              <View style={s.recipientAvatar}>
                <Text style={s.recipientInitials}>
                  {recipient.prenom?.charAt(0)}{recipient.nom?.charAt(0)}
                </Text>
              </View>
              <View style={s.recipientInfo}>
                <Text style={s.recipientName}>{recipient.prenom} {recipient.nom}</Text>
                <Text style={s.recipientCity}>{recipient.ville}</Text>
              </View>
              <View style={s.verifiedBadge}>
                <Ionicons name="checkmark" size={13} color="#FFFFFF" />
              </View>
            </View>

            <Text style={s.hint}>
              Montant à <Text style={s.hintBold}>transférer</Text>
            </Text>

            {/* Champ points */}
            <View style={[
              s.inputWrapper,
              pointsFocused && !points && s.inputWrapperFocused,
              !!points && s.inputWrapperFilled,
            ]}>
              <Ionicons
                name="diamond-outline"
                size={19}
                color={!!points ? '#1A3A8F' : pointsFocused ? '#F5A623' : '#A0B8D8'}
              />
              <TextInput
                style={[s.textInput, s.textInputLarge]}
                value={points}
                onChangeText={setPoints}
                placeholder="0"
                placeholderTextColor="#A0B8D8"
                keyboardType="numeric"
                onFocus={() => setPointsFocused(true)}
                onBlur={() => setPointsFocused(false)}
              />
              <Text style={s.unit}>pts</Text>
            </View>

            <Text style={s.balanceHint}>
              Solde disponible :{' '}
              <Text style={{ fontWeight: '800', color: '#1A3A8F' }}>{balance.toFixed(2)} pts</Text>
            </Text>

            {/* Motif */}
            <Text style={[s.hint, { marginTop: 20, marginBottom: 10 }]}>
              Motif <Text style={{ color: '#A0B8D8', fontWeight: '400' }}>(optionnel)</Text>
            </Text>
            <View style={[
              s.inputWrapper,
              s.inputWrapperMulti,
              motifFocused && !motif && s.inputWrapperFocused,
              !!motif && s.inputWrapperFilled,
            ]}>
              <TextInput
                style={[s.textInput, s.textInputMotif]}
                value={motif}
                onChangeText={setMotif}
                placeholder="Ex: Aide pour formation"
                placeholderTextColor="#A0B8D8"
                multiline
                onFocus={() => setMotifFocused(true)}
                onBlur={() => setMotifFocused(false)}
              />
            </View>

            <View style={s.sep} />

            <TouchableOpacity
              style={[s.submitBtn, (!points || parseInt(points) <= 0) && s.submitBtnDisabled]}
              onPress={handleContinue}
              disabled={!points || parseInt(points) <= 0}
              activeOpacity={0.8}
            >
              <Ionicons name="arrow-forward-outline" size={18} color="#FFFFFF" />
              <Text style={s.submitBtnText}>Continuer</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* ── ÉTAPE 3 : Confirmation ── */}
        {step === 'confirm' && recipient && (
          <View style={s.section}>
            <Text style={s.hint}>
              Vérifiez les détails avant de{' '}
              <Text style={s.hintBold}>confirmer</Text>
            </Text>

            {/* Récap */}
            <View style={s.confirmCard}>
              {/* Destinataire */}
              <View style={s.confirmAvatarRow}>
                <View style={s.confirmAvatar}>
                  <Text style={s.confirmAvatarText}>
                    {recipient.prenom?.charAt(0)}{recipient.nom?.charAt(0)}
                  </Text>
                </View>
                <View>
                  <Text style={s.confirmAvatarName}>{recipient.prenom} {recipient.nom}</Text>
                  <Text style={s.confirmAvatarCity}>{recipient.ville}</Text>
                </View>
              </View>

              <View style={s.confirmSep} />

              {[
                { label: 'Téléphone',  value: phone },
                { label: 'Montant',    value: `${parseInt(points).toLocaleString()} points`, highlight: true },
                ...(motif ? [{ label: 'Motif', value: motif }] : []),
              ].map((row, i) => (
                <View key={i} style={s.confirmRow}>
                  <Text style={s.confirmLabel}>{row.label}</Text>
                  <Text style={[s.confirmValue, (row as any).highlight && s.confirmValueHighlight]}>
                    {row.value}
                  </Text>
                </View>
              ))}
            </View>

            <View style={s.infoBox}>
              <Ionicons name="information-circle-outline" size={17} color="#4A90D9" />
              <Text style={s.infoText}>
                Cette opération est <Text style={{ fontWeight: '800' }}>irréversible</Text>. Vérifiez bien les informations.
              </Text>
            </View>

            <View style={s.sep} />

            <TouchableOpacity
              style={[s.submitBtn, isLoading && s.submitBtnDisabled]}
              onPress={handleTransfer}
              disabled={isLoading}
              activeOpacity={0.8}
            >
              {isLoading ? (
                <ActivityIndicator color="#FFFFFF" size="small" />
              ) : (
                <>
                  <Ionicons name="send-outline" size={18} color="#FFFFFF" />
                  <Text style={s.submitBtnText}>Confirmer le transfert</Text>
                </>
              )}
            </TouchableOpacity>

            <TouchableOpacity style={s.backToLink} onPress={() => setStep('amount')} activeOpacity={0.7}>
              <Ionicons name="arrow-back" size={13} color="#7FA5D0" />
              <Text style={s.backToLinkText}>Modifier le montant</Text>
            </TouchableOpacity>
          </View>
        )}

      </ScrollView>

      {/* Points de progression */}
      <View style={s.progressHint}>
        {STEPS.map((_, i) => (
          <View
            key={i}
            style={[
              s.progressDot,
              i <= stepIndex ? s.progressDotDone : s.progressDotIdle,
              i === stepIndex && s.progressDotActive,
            ]}
          />
        ))}
      </View>

    </KeyboardAvoidingView>
  );
};

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#040D24' },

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
    position: 'absolute', top: H * 0.04, left: W / 2 - 110, width: 220, height: 200,
    borderRadius: 120, backgroundColor: 'rgba(74,144,217,0.08)', zIndex: 0,
  },

  /* Header */
  header: {
    paddingTop: 52, paddingBottom: 24,
    alignItems: 'center', position: 'relative', zIndex: 1,
  },
  backBtn:    { position: 'absolute', top: 52, left: 16, zIndex: 20 },
  backCircle: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.10)',
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.18)',
  },
  africaWrap: {
    position: 'absolute', top: 50, left: W / 2 - 55,
    width: 110, height: 100, opacity: 0.06, zIndex: 0,
  },
  africaDot: {
    position: 'absolute', width: 4, height: 4,
    borderRadius: 2, backgroundColor: '#FFFFFF',
  },
  headerContent: { alignItems: 'center', zIndex: 1 },
  logoRing: {
    width: 78, height: 78, borderRadius: 39,
    backgroundColor: 'rgba(255,255,255,0.08)',
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 12,
    borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.14)',
  },
  logoCircle: {
    width: 60, height: 60, borderRadius: 30,
    alignItems: 'center', justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 22, fontWeight: '800', color: '#FFFFFF', letterSpacing: 0.3, marginBottom: 3,
  },
  headerSub: { fontSize: 13, color: 'rgba(255,255,255,0.45)' },

  /* Liseré + Carte */
  cardLine: {
    height: 3, backgroundColor: '#2E6CB8',
    shadowColor: '#4A90D9', shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.70, shadowRadius: 8, elevation: 6, zIndex: 2,
  },
  card: { flex: 1, backgroundColor: '#FFFFFF', zIndex: 2 },
  cardContent: { paddingHorizontal: 24, paddingTop: 28, paddingBottom: 20 },

  /* Stepper */
  stepper: {
    flexDirection: 'row', alignItems: 'center',
    marginBottom: 28,
  },
  stepItem: { alignItems: 'center', zIndex: 1 },
  stepLine: {
    flex: 1, height: 2,
    backgroundColor: '#D4E3F5', marginBottom: 18,
  },
  stepLineDone: { backgroundColor: '#1A3A8F' },
  stepDot: {
    width: 32, height: 32, borderRadius: 16,
    backgroundColor: '#EBF2FF',
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 2, borderColor: '#D4E3F5',
    marginBottom: 5,
  },
  stepDotDone: {
    backgroundColor: '#1A3A8F', borderColor: '#1A3A8F',
  },
  stepDotCurrent: {
    backgroundColor: '#2E6CB8', borderColor: '#2E6CB8',
    shadowColor: '#2E6CB8', shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.35, shadowRadius: 6, elevation: 5,
  },
  stepLabel:       { fontSize: 10, color: '#A0B8D8', fontWeight: '600', textAlign: 'center', maxWidth: 64 },
  stepLabelActive: { color: '#1A3A8F', fontWeight: '800' },

  /* Section contenu */
  section: { width: '100%' },

  /* Instruction */
  hint: {
    fontSize: 14, color: '#4A6FA8', lineHeight: 20, marginBottom: 16,
  },
  hintBold: { fontWeight: '800', color: '#1A3A8F' },

  /* Input wrapper */
  inputWrapper: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    borderRadius: 14, borderWidth: 2, borderColor: '#D4E3F5',
    backgroundColor: '#F8FAFF',
    paddingVertical: 14, paddingHorizontal: 16,
    marginBottom: 10,
  },
  inputWrapperMulti: { alignItems: 'flex-start', paddingVertical: 12 },
  inputWrapperFocused: { borderColor: '#F5A623', backgroundColor: '#FFFBF0' },
  inputWrapperFilled:  { borderColor: '#1A3A8F', backgroundColor: '#EBF2FF' },
  textInput: {
    flex: 1, fontSize: 15, fontWeight: '600', color: '#0A1535',
  },
  textInputLarge: {
    fontSize: 28, fontWeight: '800', textAlign: 'center',
  },
  textInputMotif: {
    fontSize: 14, fontWeight: '500', minHeight: 60, textAlignVertical: 'top',
  },
  unit: { fontSize: 14, fontWeight: '700', color: '#4A6FA8' },
  balanceHint: { fontSize: 12, color: '#7FA5D0', textAlign: 'right', marginBottom: 4 },

  /* Destinataire */
  recipientCard: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#EBF2FF', borderRadius: 16,
    padding: 14, marginBottom: 20,
    borderWidth: 1.5, borderColor: '#D4E3F5',
  },
  recipientAvatar: {
    width: 46, height: 46, borderRadius: 23,
    backgroundColor: '#1A3A8F',
    alignItems: 'center', justifyContent: 'center',
    marginRight: 12,
  },
  recipientInitials: { fontSize: 16, fontWeight: '800', color: '#FFFFFF' },
  recipientInfo: { flex: 1 },
  recipientName: { fontSize: 15, fontWeight: '800', color: '#0A1535' },
  recipientCity: { fontSize: 12, color: '#7FA5D0', marginTop: 2 },
  verifiedBadge: {
    width: 26, height: 26, borderRadius: 13,
    backgroundColor: '#1A6B3C',
    alignItems: 'center', justifyContent: 'center',
  },

  /* Confirmation */
  confirmCard: {
    backgroundColor: '#F8FAFF', borderRadius: 16,
    padding: 18, marginBottom: 14,
    borderWidth: 1.5, borderColor: '#D4E3F5',
  },
  confirmAvatarRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    marginBottom: 16,
  },
  confirmAvatar: {
    width: 46, height: 46, borderRadius: 23,
    backgroundColor: '#1A3A8F',
    alignItems: 'center', justifyContent: 'center',
  },
  confirmAvatarText: { fontSize: 16, fontWeight: '800', color: '#FFFFFF' },
  confirmAvatarName: { fontSize: 15, fontWeight: '800', color: '#0A1535' },
  confirmAvatarCity: { fontSize: 12, color: '#7FA5D0', marginTop: 2 },
  confirmSep: { height: 1, backgroundColor: '#D4E3F5', marginBottom: 14 },
  confirmRow: {
    flexDirection: 'row', justifyContent: 'space-between',
    paddingVertical: 9,
    borderBottomWidth: 1, borderBottomColor: '#EBF2FF',
  },
  confirmLabel:          { fontSize: 13, color: '#7FA5D0' },
  confirmValue:          { fontSize: 13, fontWeight: '700', color: '#0A1535' },
  confirmValueHighlight: { color: '#1A3A8F', fontSize: 15 },

  /* Infobox */
  infoBox: {
    flexDirection: 'row', alignItems: 'flex-start', gap: 9,
    backgroundColor: 'rgba(74,144,217,0.08)',
    borderRadius: 12, padding: 13,
    borderWidth: 1, borderColor: 'rgba(74,144,217,0.20)',
    marginBottom: 6,
  },
  infoText: { flex: 1, fontSize: 12, color: '#4A6FA8', lineHeight: 17 },

  /* Séparateur */
  sep: { height: 1, backgroundColor: '#EBF2FF', marginVertical: 18 },

  /* Bouton */
  submitBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    backgroundColor: '#1A3A8F', borderRadius: 14,
    paddingVertical: 15, paddingHorizontal: 24, width: '100%',
    shadowColor: '#1A3A8F', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.30, shadowRadius: 10, elevation: 6,
    marginBottom: 6,
  },
  submitBtnDisabled: { backgroundColor: '#F0F5FF', shadowOpacity: 0, elevation: 0 },
  submitBtnText: { fontSize: 15, fontWeight: '700', color: '#FFFFFF' },

  /* Retour */
  backToLink: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    marginTop: 10, paddingVertical: 6, justifyContent: 'center',
  },
  backToLinkText: { fontSize: 13, color: '#7FA5D0', fontWeight: '500' },

  /* Points de progression */
  progressHint: {
    flexDirection: 'row', justifyContent: 'center',
    gap: 6, paddingVertical: 14,
    backgroundColor: '#FFFFFF', zIndex: 2,
  },
  progressDot:       { height: 6, borderRadius: 3 },
  progressDotIdle:   { width: 6, backgroundColor: '#D4E3F5' },
  progressDotDone:   { width: 6, backgroundColor: '#1A3A8F' },
  progressDotActive: { width: 18, backgroundColor: '#2E6CB8' },
});