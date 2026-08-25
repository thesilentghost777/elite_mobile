import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Alert,
  RefreshControl,
  StatusBar,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { UserPaymentInstallment, useWalletStore } from '../../store/walletStore';

const { width: W } = Dimensions.get('window');

interface InstallmentsScreenProps {
  navigation: any;
}

const DEFAULT_TRANCHES = [
  { ordre: 1, libelle: 'Tranche 1 - Inscription', montant_fcfa: 10000, desc: 'Frais de dossier et inscription initiale' },
  { ordre: 2, libelle: 'Tranche 2 - Frais Scolaires', montant_fcfa: 200000, desc: 'Scolarité et accès aux cours théoriques & pratiques' },
  { ordre: 3, libelle: 'Tranche 3 - Matière d\'œuvre (Pack)', montant_fcfa: 135000, desc: 'Achat du pack de formation et équipement d\'atelier' },
  { ordre: 4, libelle: 'Tranche 4 - Inscription Examens', montant_fcfa: 55000, desc: 'Frais de dossier et inscription aux examens officiels' },
  { ordre: 5, libelle: 'Tranche 5 - Stage et Soutenance', montant_fcfa: 55000, desc: 'Encadrement de stage et frais de jury de soutenance' },
];

export const InstallmentsScreen: React.FC<InstallmentsScreenProps> = ({ navigation }) => {
  const {
    points,
    soldeFcfa,
    tauxConversion,
    installments,
    fetchBalance,
    fetchInstallments,
    payInstallment,
    useCashCode,
    isPayingInstallmentId,
  } = useWalletStore();

  const [refreshing, setRefreshing] = useState(false);
  const [cashCodeInput, setCashCodeInput] = useState('');
  const [isSubmittingCode, setIsSubmittingCode] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    await Promise.all([fetchBalance(), fetchInstallments()]);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  // Calculs synthétiques
  const totalAmount = installments.length > 0
    ? installments.reduce((sum, item) => sum + Number(item.montant_fcfa || 0), 0)
    : 455000;

  const paidAmount = installments.reduce((sum, item) => {
    return item.statut === 'paye' ? sum + Number(item.montant_fcfa || 0) : sum;
  }, 0);

  const remainingAmount = Math.max(0, totalAmount - paidAmount);
  const paidCount = installments.filter((item) => item.statut === 'paye').length;
  const progressPercent = totalAmount > 0 ? Math.min(100, Math.round((paidAmount / totalAmount) * 100)) : 0;

  const handlePay = async (installment: UserPaymentInstallment) => {
    const montant = Number(installment.montant_fcfa);
    const requiredPoints = Math.ceil(montant / Math.max(1, tauxConversion));

    if (points < requiredPoints) {
      Alert.alert(
        'Solde insuffisant',
        `Cette tranche nécessite ${montant.toLocaleString()} FCFA (${requiredPoints.toLocaleString()} points).\nVotre solde actuel est de ${points.toLocaleString()} points.`,
        [
          { text: 'Annuler', style: 'cancel' },
          {
            text: 'Recharger mon compte',
            onPress: () => navigation.navigate('Deposit'),
          },
        ]
      );
      return;
    }

    const trancheName = installment.plan_installment?.libelle || `Tranche #${installment.id}`;
    const isTranche3 = installment.plan_installment?.ordre === 3 || montant === 135000;

    Alert.alert(
      'Confirmer le règlement',
      `Régler "${trancheName}" pour ${montant.toLocaleString()} FCFA (${requiredPoints.toLocaleString()} points) ?${isTranche3 ? '\n\nCela débloquera immédiatement votre pack de formation et le 1er module.' : ''}`,
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Confirmer & Payer',
          onPress: async () => {
            try {
              await payInstallment(installment.id);
              Alert.alert(
                'Paiement Réussi 🎉',
                `La tranche "${trancheName}" a été réglée avec succès.${isTranche3 ? '\nVotre pack de formation est activé.' : ''}`
              );
            } catch (error: any) {
              Alert.alert(
                'Erreur de paiement',
                error?.response?.data?.message || error?.message || 'Impossible de régler cette tranche.'
              );
            }
          },
        },
      ]
    );
  };

  const handleApplyCashCode = async () => {
    const code = cashCodeInput.trim().toUpperCase();
    if (!code) {
      Alert.alert('Code requis', 'Veuillez saisir votre code caisse.');
      return;
    }

    try {
      setIsSubmittingCode(true);
      const res = await useCashCode(code);
      setIsSubmittingCode(false);
      setCashCodeInput('');

      await loadData();

      const message = res?.message || 'Code caisse validé avec succès !';
      Alert.alert('Félicitations 🎉', message);
    } catch (error: any) {
      setIsSubmittingCode(false);
      const msg =
        error?.response?.data?.errors?.code?.[0] ||
        error?.response?.data?.message ||
        'Code caisse invalide ou déjà utilisé.';
      Alert.alert('Erreur', msg);
    }
  };

  // Liste d'affichage
  const displayItems = installments.length > 0
    ? installments
    : DEFAULT_TRANCHES.map((t, idx) => ({
        id: idx + 1,
        user_pack_id: 0,
        plan_installment_id: idx + 1,
        montant_fcfa: t.montant_fcfa,
        due_at: '',
        paid_at: null,
        statut: 'en_attente',
        plan_installment: {
          id: idx + 1,
          libelle: t.libelle,
          montant_fcfa: t.montant_fcfa,
          delai_jours: 0,
          ordre: t.ordre,
        },
      } as UserPaymentInstallment));

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.root}>
        <StatusBar barStyle="light-content" />

        {/* ── FOND BLEU ── */}
        <LinearGradient
          colors={['#040D24', '#0A1535', '#0D2060', '#1A3A8F']}
          start={{ x: 0.5, y: 1 }}
          end={{ x: 0.5, y: 0 }}
          style={StyleSheet.absoluteFill}
        />

        {/* ── HEADER ── */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
            <View style={styles.backCircle}>
              <Ionicons name="arrow-back" size={19} color="#FFFFFF" />
            </View>
          </TouchableOpacity>

          <View style={styles.headerContent}>
            <View style={styles.logoCircle}>
              <Ionicons name="school-outline" size={26} color="#FFFFFF" />
            </View>
            <Text style={styles.headerTitle}>Paiement des Tranches</Text>
            <Text style={styles.headerSub}>Les 5 Paiements Obligatoires de Formation</Text>
          </View>
        </View>

        {/* ── CONTENU SCROLLABLE ── */}
        <ScrollView
          style={styles.card}
          contentContainerStyle={styles.cardContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={['#1E40AF']}
              tintColor="#1E40AF"
            />
          }
        >
          {/* ── SYNTHÈSE GLOBALE (455 000 FCFA) ── */}
          <View style={styles.summaryCard}>
            <View style={styles.summaryTop}>
              <View>
                <Text style={styles.summaryLabel}>Total Formation (5 Tranches)</Text>
                <Text style={styles.summaryTotal}>{totalAmount.toLocaleString()} FCFA</Text>
              </View>
              <View style={styles.progressBadge}>
                <Text style={styles.progressBadgeText}>
                  {paidCount}/5 Tranche{paidCount > 1 ? 's' : ''}
                </Text>
              </View>
            </View>

            {/* Barre de progression */}
            <View style={styles.progressSection}>
              <View style={styles.progressHeaderRow}>
                <Text style={styles.progressStatusText}>
                  {paidCount === 5 ? 'Formation 100% Réglée' : `${progressPercent}% Réglé`}
                </Text>
                <Text style={styles.progressPointsNote}>
                  Solde : {points.toLocaleString()} pts ({soldeFcfa.toLocaleString()} F)
                </Text>
              </View>
              <View style={styles.progressBarBg}>
                <View style={[styles.progressBarFill, { width: `${progressPercent}%` }]} />
              </View>
            </View>

            <View style={styles.amountsRow}>
              <View style={styles.amountCol}>
                <Text style={styles.amountColLabel}>Montant Réglé</Text>
                <Text style={[styles.amountColValue, { color: '#059669' }]}>
                  {paidAmount.toLocaleString()} FCFA
                </Text>
              </View>
              <View style={[styles.amountCol, { alignItems: 'flex-end' }]}>
                <Text style={styles.amountColLabel}>Reste à Payer</Text>
                <Text style={[styles.amountColValue, { color: remainingAmount > 0 ? '#DC2626' : '#059669' }]}>
                  {remainingAmount.toLocaleString()} FCFA
                </Text>
              </View>
            </View>
          </View>

          {/* ── ZONE CODE CAISSE RECHARGEMENT ── */}
          <View style={styles.cashCodeSection}>
            <View style={styles.cashCodeHeader}>
              <View style={styles.cashCodeIconWrap}>
                <Ionicons name="ticket" size={18} color="#C0730A" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.cashCodeTitle}>Recharger par Code Caisse</Text>
                <Text style={styles.cashCodeSub}>
                  Reçu de votre école partenaire ou de l'administration
                </Text>
              </View>
            </View>

            <View style={styles.cashCodeInputRow}>
              <TextInput
                style={styles.cashCodeInput}
                placeholder="Ex: CASH-XXXXXXXX"
                placeholderTextColor="#94A3B8"
                value={cashCodeInput}
                onChangeText={(text) => setCashCodeInput(text.toUpperCase())}
                autoCapitalize="characters"
                autoCorrect={false}
              />
              <TouchableOpacity
                style={[styles.cashCodeBtn, isSubmittingCode && styles.cashCodeBtnDisabled]}
                onPress={handleApplyCashCode}
                disabled={isSubmittingCode}
                activeOpacity={0.8}
              >
                {isSubmittingCode ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Text style={styles.cashCodeBtnText}>Valider</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>

          {/* ── TITRE SECTION TRANCHES ── */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Détail des 5 Tranches</Text>
            <Text style={styles.sectionSub}>Obligatoires et identiques pour tous les candidats</Text>
          </View>

          {/* ── LES 5 TRANCHES DÉTAILLÉES ── */}
          <View style={styles.tranchesList}>
            {displayItems.map((item, index) => {
              const isPaid = item.statut === 'paye';
              const isLate = item.statut === 'en_retard';
              const isPaying = isPayingInstallmentId === item.id;
              const montant = Number(item.montant_fcfa || 0);
              const pointsEquiv = Math.ceil(montant / Math.max(1, tauxConversion));
              const ordre = item.plan_installment?.ordre || index + 1;
              const isTranche3 = ordre === 3 || montant === 135000;

              let paidDateFormatted = '';
              if (item.paid_at) {
                try {
                  paidDateFormatted = new Date(item.paid_at).toLocaleDateString('fr-FR', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric',
                  });
                } catch (e) {
                  paidDateFormatted = item.paid_at;
                }
              }

              let dueDateFormatted = '';
              if (item.due_at) {
                try {
                  dueDateFormatted = new Date(item.due_at).toLocaleDateString('fr-FR', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric',
                  });
                } catch (e) {
                  dueDateFormatted = item.due_at;
                }
              }

              const defaultInfo = DEFAULT_TRANCHES[ordre - 1] || DEFAULT_TRANCHES[0];

              return (
                <View
                  key={item.id || index}
                  style={[
                    styles.trancheCard,
                    isPaid && styles.trancheCardPaid,
                    isLate && styles.trancheCardLate,
                    isTranche3 && !isPaid && styles.trancheCardPackHighlight,
                  ]}
                >
                  {/* Badge Étape */}
                  <View style={styles.trancheCardTop}>
                    <View style={[styles.stepCircle, isPaid && styles.stepCirclePaid, isLate && styles.stepCircleLate]}>
                      {isPaid ? (
                        <Ionicons name="checkmark" size={16} color="#FFFFFF" />
                      ) : (
                        <Text style={[styles.stepText, isLate && { color: '#FFFFFF' }]}>{ordre}</Text>
                      )}
                    </View>

                    <View style={{ flex: 1 }}>
                      <View style={styles.trancheTitleRow}>
                        <Text style={styles.trancheTitle}>
                          {item.plan_installment?.libelle || defaultInfo.libelle}
                        </Text>
                        {isTranche3 && (
                          <View style={styles.packBadge}>
                            <Text style={styles.packBadgeText}>Pack de Formation</Text>
                          </View>
                        )}
                      </View>
                      <Text style={styles.trancheDesc}>
                        {isTranche3
                          ? 'Correspond à l\'achat de votre pack de formation (135 000 FCFA).'
                          : defaultInfo.desc}
                      </Text>
                    </View>
                  </View>

                  {/* Prix & Points */}
                  <View style={styles.trancheCardBottom}>
                    <View>
                      <Text style={styles.trancheAmount}>{montant.toLocaleString()} FCFA</Text>
                      <Text style={styles.tranchePoints}>({pointsEquiv.toLocaleString()} points requis)</Text>
                    </View>

                    <View style={styles.trancheActionWrap}>
                      {isPaid ? (
                        <View style={styles.paidStatusWrap}>
                          <Ionicons name="checkmark-circle" size={18} color="#059669" />
                          <Text style={styles.paidStatusText}>
                            {isTranche3 ? 'Pack Débloqué ✅' : 'Payé'}
                          </Text>
                          {paidDateFormatted ? (
                            <Text style={styles.paidDateText}>le {paidDateFormatted}</Text>
                          ) : null}
                        </View>
                      ) : (
                        <TouchableOpacity
                          style={[styles.payTrancheBtn, isPaying && styles.payTrancheBtnDisabled]}
                          onPress={() => handlePay(item)}
                          disabled={isPaying}
                          activeOpacity={0.8}
                        >
                          {isPaying ? (
                            <ActivityIndicator size="small" color="#FFFFFF" />
                          ) : (
                            <>
                              <Text style={styles.payTrancheBtnText}>
                                {isTranche3 ? 'Acheter Pack' : 'Régler Tranche'}
                              </Text>
                              <Ionicons name="arrow-forward" size={14} color="#FFFFFF" />
                            </>
                          )}
                        </TouchableOpacity>
                      )}
                    </View>
                  </View>

                  {/* Échéance si non payé */}
                  {!isPaid && dueDateFormatted ? (
                    <View style={styles.dueDateRow}>
                      <Ionicons name="time-outline" size={12} color={isLate ? '#DC2626' : '#64748B'} />
                      <Text style={[styles.dueDateText, isLate && { color: '#DC2626', fontWeight: '700' }]}>
                        Échéance : {dueDateFormatted} {isLate ? '(En retard)' : ''}
                      </Text>
                    </View>
                  ) : null}
                </View>
              );
            })}
          </View>

          {/* ── RECHARGER LE SOLDE PORTEFEUILLE ── */}
          <View style={styles.rechargeBanner}>
            <View style={{ flex: 1 }}>
              <Text style={styles.rechargeTitle}>Besoin de points pour régler vos tranches ?</Text>
              <Text style={styles.rechargeSub}>
                Rechargez votre compte en toute sécurité par Mobile Money (Orange Money, MTN MoMo).
              </Text>
            </View>
            <TouchableOpacity
              style={styles.rechargeBtn}
              onPress={() => navigation.navigate('Deposit')}
              activeOpacity={0.8}
            >
              <Ionicons name="add-circle" size={18} color="#FFFFFF" />
              <Text style={styles.rechargeBtnText}>Recharger</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#040D24' },

  header: {
    paddingTop: 12,
    paddingBottom: 20,
    alignItems: 'center',
    position: 'relative',
  },
  backBtn: {
    position: 'absolute',
    top: 12,
    left: 16,
    zIndex: 20,
  },
  backCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  headerContent: {
    alignItems: 'center',
  },
  logoCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#1E40AF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 2,
  },
  headerSub: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.7)',
  },

  card: { flex: 1, backgroundColor: '#FFFFFF' },
  cardContent: { padding: 18, paddingBottom: 40 },

  /* Synthèse */
  summaryCard: {
    backgroundColor: '#0F172A',
    borderRadius: 18,
    padding: 18,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
  summaryTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 14,
  },
  summaryLabel: {
    fontSize: 12,
    color: '#94A3B8',
    fontWeight: '600',
    marginBottom: 4,
  },
  summaryTotal: {
    fontSize: 24,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  progressBadge: {
    backgroundColor: 'rgba(59,130,246,0.2)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#3B82F6',
  },
  progressBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#60A5FA',
  },
  progressSection: {
    marginBottom: 14,
  },
  progressHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  progressStatusText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#38BDF8',
  },
  progressPointsNote: {
    fontSize: 11,
    color: '#94A3B8',
  },
  progressBarBg: {
    height: 8,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 999,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#10B981',
    borderRadius: 999,
  },
  amountsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.1)',
  },
  amountCol: {},
  amountColLabel: {
    fontSize: 11,
    color: '#94A3B8',
    marginBottom: 2,
  },
  amountColValue: {
    fontSize: 14,
    fontWeight: '800',
  },

  /* Zone Code Caisse */
  cashCodeSection: {
    backgroundColor: '#FFFBEB',
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1.5,
    borderColor: '#FDE68A',
  },
  cashCodeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 12,
  },
  cashCodeIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FEF3C7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cashCodeTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#92400E',
  },
  cashCodeSub: {
    fontSize: 11,
    color: '#B45309',
    marginTop: 1,
  },
  cashCodeInputRow: {
    flexDirection: 'row',
    gap: 10,
  },
  cashCodeInput: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 14,
    fontWeight: '700',
    color: '#1E293B',
    borderWidth: 1,
    borderColor: '#FCD34D',
    letterSpacing: 1,
  },
  cashCodeBtn: {
    backgroundColor: '#D97706',
    paddingHorizontal: 18,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cashCodeBtnDisabled: {
    opacity: 0.6,
  },
  cashCodeBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },

  /* Sections */
  sectionHeader: {
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0F172A',
  },
  sectionSub: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },

  /* Tranches Cards */
  tranchesList: {
    gap: 12,
    marginBottom: 20,
  },
  trancheCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  trancheCardPaid: {
    backgroundColor: '#F0FDF4',
    borderColor: '#BBF7D0',
  },
  trancheCardLate: {
    backgroundColor: '#FEF2F2',
    borderColor: '#FECACA',
  },
  trancheCardPackHighlight: {
    borderColor: '#93C5FD',
    backgroundColor: '#F8FAFC',
  },
  trancheCardTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    marginBottom: 12,
  },
  stepCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#EBF2FF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#93C5FD',
  },
  stepCirclePaid: {
    backgroundColor: '#10B981',
    borderColor: '#059669',
  },
  stepCircleLate: {
    backgroundColor: '#EF4444',
    borderColor: '#DC2626',
  },
  stepText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#1E40AF',
  },
  trancheTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
    marginBottom: 3,
  },
  trancheTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#0F172A',
    flex: 1,
  },
  packBadge: {
    backgroundColor: '#DBEAFE',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
  },
  packBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#1E40AF',
  },
  trancheDesc: {
    fontSize: 11,
    color: '#64748B',
    lineHeight: 15,
  },
  trancheCardBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  trancheAmount: {
    fontSize: 15,
    fontWeight: '900',
    color: '#0F172A',
  },
  tranchePoints: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 1,
  },
  trancheActionWrap: {},
  paidStatusWrap: {
    alignItems: 'flex-end',
  },
  paidStatusText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#059669',
  },
  paidDateText: {
    fontSize: 10,
    color: '#64748B',
  },
  payTrancheBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#1E40AF',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
  },
  payTrancheBtnDisabled: {
    opacity: 0.6,
  },
  payTrancheBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  dueDateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 8,
  },
  dueDateText: {
    fontSize: 11,
    color: '#64748B',
  },

  /* Recharge Banner */
  rechargeBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#EFF6FF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1.5,
    borderColor: '#BFDBFE',
  },
  rechargeTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#1E40AF',
    marginBottom: 3,
  },
  rechargeSub: {
    fontSize: 11,
    color: '#64748B',
    lineHeight: 15,
  },
  rechargeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#1E40AF',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
  },
  rechargeBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
});
