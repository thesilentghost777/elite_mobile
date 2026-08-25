import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { UserPaymentInstallment, useWalletStore } from '../store/walletStore';

interface FiveInstallmentsCardProps {
  installments: UserPaymentInstallment[];
  points: number;
  soldeFcfa: number;
  tauxConversion?: number;
  onPay?: (installmentId: number) => Promise<void>;
  onNavigateDeposit?: () => void;
  onNavigateInstallments?: () => void;
}

const DEFAULT_TRANCHES = [
  { ordre: 1, libelle: 'Tranche 1 - Inscription', montant_fcfa: 10000 },
  { ordre: 2, libelle: 'Tranche 2 - Frais Scolaires', montant_fcfa: 200000 },
  { ordre: 3, libelle: 'Tranche 3 - Matière d\'œuvre (Pack)', montant_fcfa: 135000 },
  { ordre: 4, libelle: 'Tranche 4 - Inscription Examens', montant_fcfa: 55000 },
  { ordre: 5, libelle: 'Tranche 5 - Stage et Soutenance', montant_fcfa: 55000 },
];

export const FiveInstallmentsCard: React.FC<FiveInstallmentsCardProps> = ({
  installments,
  points,
  soldeFcfa,
  tauxConversion = 1,
  onPay,
  onNavigateDeposit,
  onNavigateInstallments,
}) => {
  const { payInstallment, isPayingInstallmentId } = useWalletStore();

  const handlePay = async (installment: UserPaymentInstallment) => {
    const montant = Number(installment.montant_fcfa);
    const requiredPoints = Math.ceil(montant / Math.max(1, tauxConversion));

    if (points < requiredPoints) {
      Alert.alert(
        'Solde de points insuffisant',
        `Cette tranche nécessite ${montant.toLocaleString()} FCFA (${requiredPoints.toLocaleString()} points).\nVotre solde actuel est de ${points.toLocaleString()} points.`,
        [
          { text: 'Annuler', style: 'cancel' },
          {
            text: 'Recharger mon compte',
            onPress: () => {
              if (onNavigateDeposit) onNavigateDeposit();
            },
          },
        ]
      );
      return;
    }

    Alert.alert(
      'Confirmer le paiement',
      `Régler la tranche "${installment.plan_installment?.libelle || `Tranche #${installment.id}`}" pour un montant de ${montant.toLocaleString()} FCFA (${requiredPoints.toLocaleString()} points) ?`,
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Payer maintenant',
          onPress: async () => {
            try {
              if (onPay) {
                await onPay(installment.id);
              } else {
                await payInstallment(installment.id);
              }
              Alert.alert('Succès 🎉', 'Votre tranche a été payée avec succès.');
            } catch (error: any) {
              Alert.alert(
                'Erreur',
                error?.response?.data?.message || 'Impossible de régler cette tranche.'
              );
            }
          },
        },
      ]
    );
  };

  // Calculs de synthèse
  const totalAmount = installments.length > 0
    ? installments.reduce((sum, item) => sum + Number(item.montant_fcfa || 0), 0)
    : 455000;

  const paidAmount = installments.reduce((sum, item) => {
    return item.statut === 'paye' ? sum + Number(item.montant_fcfa || 0) : sum;
  }, 0);

  const remainingAmount = Math.max(0, totalAmount - paidAmount);
  const paidCount = installments.filter((item) => item.statut === 'paye').length;
  const progressPercent = totalAmount > 0 ? Math.min(100, Math.round((paidAmount / totalAmount) * 100)) : 0;

  // Affichage même si l'utilisateur n'a pas encore de plan assigné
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
    <View style={styles.cardContainer}>
      {/* Header */}
      <TouchableOpacity 
        style={styles.headerRow}
        onPress={() => {
          if (onNavigateInstallments) onNavigateInstallments();
        }}
        activeOpacity={0.7}
      >
        <View style={styles.headerIcon}>
          <Ionicons name="layers-outline" size={22} color="#1E40AF" />
        </View>
        <View style={{ flex: 1 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Text style={styles.headerTitle}>Échéancier en 5 Tranches</Text>
            <Ionicons name="open-outline" size={15} color="#1E40AF" />
          </View>
          <Text style={styles.headerSubtitle}>
            Zone dédiée aux 5 paiements de formation
          </Text>
        </View>
        <View style={styles.statusBadge}>
          <Text style={styles.statusBadgeText}>
            {paidCount}/5 Payé{paidCount > 1 ? 's' : ''}
          </Text>
        </View>
      </TouchableOpacity>

      {/* Barre de Progression Globale */}
      <View style={styles.progressSection}>
        <View style={styles.progressMeta}>
          <Text style={styles.progressLabel}>Progression du règlement</Text>
          <Text style={styles.progressPercent}>{progressPercent}%</Text>
        </View>
        <View style={styles.progressBarBg}>
          <View style={[styles.progressBarFill, { width: `${progressPercent}%` }]} />
        </View>

        <View style={styles.amountsRow}>
          <View>
            <Text style={styles.amountSmallLabel}>Réglé</Text>
            <Text style={[styles.amountValue, { color: '#059669' }]}>
              {paidAmount.toLocaleString()} FCFA
            </Text>
          </View>
          <View style={{ alignItems: 'flex-end' }}>
            <Text style={styles.amountSmallLabel}>Reste à payer</Text>
            <Text style={[styles.amountValue, { color: remainingAmount > 0 ? '#DC2626' : '#059669' }]}>
              {remainingAmount.toLocaleString()} FCFA
            </Text>
          </View>
        </View>
      </View>

      {/* Liste des 5 Tranches (Timeline) */}
      <View style={styles.timelineList}>
        {displayItems.map((item, index) => {
          const isPaid = item.statut === 'paye';
          const isLate = item.statut === 'en_retard';
          const isPaying = isPayingInstallmentId === item.id;
          const montant = Number(item.montant_fcfa || 0);
          const pointsEquiv = Math.ceil(montant / Math.max(1, tauxConversion));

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

          return (
            <View
              key={item.id || index}
              style={[
                styles.trancheCard,
                isPaid && styles.trancheCardPaid,
                isLate && styles.trancheCardLate,
              ]}
            >
              {/* Step indicator */}
              <View
                style={[
                  styles.stepBadge,
                  isPaid && styles.stepBadgePaid,
                  isLate && styles.stepBadgeLate,
                ]}
              >
                {isPaid ? (
                  <Ionicons name="checkmark" size={16} color="#FFFFFF" />
                ) : (
                  <Text
                    style={[
                      styles.stepNumber,
                      isLate && { color: '#FFFFFF' },
                    ]}
                  >
                    {item.plan_installment?.ordre || index + 1}
                  </Text>
                )}
              </View>

              {/* Tranche Details */}
              <View style={styles.trancheDetails}>
                <Text style={styles.trancheName} numberOfLines={1}>
                  {item.plan_installment?.libelle || `Tranche #${index + 1}`}
                </Text>

                <View style={styles.priceRow}>
                  <Text style={styles.tranchePrice}>
                    {montant.toLocaleString()} FCFA
                  </Text>
                  <Text style={styles.pointsPill}>
                    {pointsEquiv.toLocaleString()} pts
                  </Text>
                </View>

                {isPaid && paidDateFormatted ? (
                  <Text style={styles.dateLabelPaid}>
                    <Ionicons name="checkmark-circle-outline" size={12} /> Réglé le {paidDateFormatted}
                  </Text>
                ) : dueDateFormatted ? (
                  <Text style={[styles.dateLabelPending, isLate && styles.dateLabelLate]}>
                    <Ionicons name="time-outline" size={12} /> Échéance : {dueDateFormatted}
                  </Text>
                ) : null}
              </View>

              {/* Action Button */}
              <View style={styles.actionWrap}>
                {isPaid ? (
                  <View style={styles.paidBadge}>
                    <Ionicons name="checkmark-circle" size={16} color="#10B981" />
                    <Text style={styles.paidBadgeText}>Payé</Text>
                  </View>
                ) : installments.length > 0 ? (
                  <TouchableOpacity
                    style={[styles.payButton, isPaying && styles.payButtonDisabled]}
                    onPress={() => handlePay(item)}
                    disabled={isPaying}
                    activeOpacity={0.8}
                  >
                    {isPaying ? (
                      <ActivityIndicator size="small" color="#FFFFFF" />
                    ) : (
                      <Text style={styles.payButtonText}>Payer</Text>
                    )}
                  </TouchableOpacity>
                ) : (
                  <View style={styles.pendingBadge}>
                    <Text style={styles.pendingBadgeText}>À venir</Text>
                  </View>
                )}
              </View>
            </View>
          );
        })}
      </View>

      {/* Note d'information */}
      <View style={styles.infoFooter}>
        <Ionicons name="information-circle-outline" size={16} color="#1E40AF" />
        <Text style={styles.infoFooterText}>
          Le règlement des tranches s'effectue automatiquement par déduction de vos points portefeuille ({tauxConversion} FCFA / pt).
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  cardContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 18,
    marginBottom: 20,
    borderWidth: 1.5,
    borderColor: '#D4E3F5',
    shadowColor: '#1A3A8F',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 3,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  headerIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#EBF2FF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0A1535',
  },
  headerSubtitle: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },
  statusBadge: {
    backgroundColor: '#EBF2FF',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#93C5FD',
  },
  statusBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#1E40AF',
  },
  progressSection: {
    backgroundColor: '#F8FAFF',
    borderRadius: 14,
    padding: 14,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  progressMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  progressLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#475569',
  },
  progressPercent: {
    fontSize: 14,
    fontWeight: '800',
    color: '#1E40AF',
  },
  progressBarBg: {
    height: 8,
    backgroundColor: '#E2E8F0',
    borderRadius: 999,
    overflow: 'hidden',
    marginBottom: 12,
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#1E40AF',
    borderRadius: 999,
  },
  amountsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#EDF2F7',
  },
  amountSmallLabel: {
    fontSize: 11,
    color: '#64748B',
    marginBottom: 2,
  },
  amountValue: {
    fontSize: 13,
    fontWeight: '800',
  },
  timelineList: {
    gap: 10,
  },
  trancheCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    gap: 12,
  },
  trancheCardPaid: {
    backgroundColor: '#F0FDF4',
    borderColor: '#BBF7D0',
  },
  trancheCardLate: {
    backgroundColor: '#FEF2F2',
    borderColor: '#FECACA',
  },
  stepBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#EBF2FF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#93C5FD',
  },
  stepBadgePaid: {
    backgroundColor: '#10B981',
    borderColor: '#059669',
  },
  stepBadgeLate: {
    backgroundColor: '#EF4444',
    borderColor: '#DC2626',
  },
  stepNumber: {
    fontSize: 13,
    fontWeight: '800',
    color: '#1E40AF',
  },
  trancheDetails: {
    flex: 1,
  },
  trancheName: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1E293B',
    marginBottom: 3,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 2,
  },
  tranchePrice: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0A1535',
  },
  pointsPill: {
    fontSize: 10,
    fontWeight: '600',
    color: '#1E40AF',
    backgroundColor: '#EBF2FF',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  dateLabelPaid: {
    fontSize: 11,
    color: '#059669',
    fontWeight: '500',
  },
  dateLabelPending: {
    fontSize: 11,
    color: '#64748B',
  },
  dateLabelLate: {
    color: '#DC2626',
    fontWeight: '600',
  },
  actionWrap: {
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  paidBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: '#D1FAE5',
  },
  paidBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#065F46',
  },
  pendingBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: '#F1F5F9',
  },
  pendingBadgeText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#64748B',
  },
  payButton: {
    backgroundColor: '#1E40AF',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 8,
    minWidth: 64,
    alignItems: 'center',
    shadowColor: '#1E40AF',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 2,
  },
  payButtonDisabled: {
    opacity: 0.6,
  },
  payButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  infoFooter: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  infoFooterText: {
    flex: 1,
    fontSize: 11,
    color: '#1E40AF',
    lineHeight: 15,
  },
});
