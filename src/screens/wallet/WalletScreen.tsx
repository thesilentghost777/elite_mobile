import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../../constants/theme';
import { Card } from '../../components';
import { useWalletStore } from '../../store/walletStore';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

interface WalletScreenProps {
  navigation: any;
}

export const WalletScreen: React.FC<WalletScreenProps> = ({ navigation }) => {
  const {
    formations,
    totalFormations,
    transactions,
    fetchBalance,
    fetchTransactions,
    isLoading,
  } = useWalletStore();
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    await Promise.all([fetchBalance(), fetchTransactions()]);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const getTransactionIcon = (type: string) => {
    switch (type) {
      case 'depot':            return 'arrow-down-circle';
      case 'achat_pack':       return 'cart';
      case 'transfert_envoi':  return 'arrow-up-circle';
      case 'transfert_recu':   return 'arrow-down-circle';
      case 'parrainage':       return 'gift';
      case 'code_caisse':      return 'ticket';
      default:                 return 'swap-horizontal';
    }
  };

  const getTransactionColor = (type: string, montant: any) => {
    const m = parseFloat(String(montant ?? 0));
    if (m > 0 || type.includes('recu') || type === 'depot' || type === 'parrainage' || type === 'code_caisse') {
      return COLORS.success;
    }
    return COLORS.error;
  };

  // Progression moyenne
  const avgProgression =
    formations.length > 0
      ? Math.round(formations.reduce((s, f) => s + Number(f.progression), 0) / formations.length)
      : 0;

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.container}>
        <LinearGradient
          colors={[COLORS.primary, COLORS.primaryLight]}
          style={styles.header}
        >
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={24} color={COLORS.white} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Mes formations</Text>
          <View style={{ width: 24 }} />
        </LinearGradient>

        <ScrollView
          style={styles.content}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        >
          {/* ── Carte progression ──────────────────────────────── */}
          <Card style={styles.progressCard}>
            <View style={styles.progressHeader}>
              <View>
                <Text style={styles.progressLabel}>Formations actives</Text>
                <Text style={styles.progressValue}>{totalFormations}</Text>
              </View>
              <View style={styles.circleProgress}>
                <Text style={styles.circleProgressText}>{avgProgression}%</Text>
                <Text style={styles.circleProgressSub}>progression</Text>
              </View>
            </View>

            {formations.length > 0 ? (
              <>
                {formations.map((f) => (
                  <View key={f.pack_id} style={styles.formationRow}>
                    <Text style={styles.formationName} numberOfLines={1}>{f.pack_nom}</Text>
                    <View style={styles.progressBarRow}>
                      <View style={styles.progressBarBg}>
                        <View
                          style={[
                            styles.progressBarFill,
                            { width: `${Number(f.progression)}%` },
                          ]}
                        />
                      </View>
                      <Text style={styles.progressPercent}>{Math.round(Number(f.progression))}%</Text>
                    </View>
                  </View>
                ))}
              </>
            ) : (
              <Text style={styles.noFormation}>Aucune formation active</Text>
            )}

            {/* Actions */}
            <View style={styles.actionsRow}>
              <TouchableOpacity
                style={styles.actionButton}
                onPress={() => navigation.navigate('Deposit')}
              >
                <View style={[styles.actionIcon, { backgroundColor: `${COLORS.success}15` }]}>
                  <Ionicons name="add-circle" size={24} color={COLORS.success} />
                </View>
                <Text style={styles.actionText}>Recharger</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.actionButton}
                onPress={() => navigation.navigate('CashCode')}
              >
                <View style={[styles.actionIcon, { backgroundColor: `${COLORS.warning}15` }]}>
                  <Ionicons name="ticket" size={24} color={COLORS.warning} />
                </View>
                <Text style={styles.actionText}>Code Caisse</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.actionButton}
                onPress={() => navigation.navigate('Packs')}
              >
                <View style={[styles.actionIcon, { backgroundColor: `${COLORS.primary}15` }]}>
                  <Ionicons name="book" size={24} color={COLORS.primary} />
                </View>
                <Text style={styles.actionText}>Formations</Text>
              </TouchableOpacity>
            </View>
          </Card>

          {/* ── Prix formations ────────────────────────────────── */}
          <Card style={styles.priceInfoCard}>
            <View style={styles.priceInfoRow}>
              <Ionicons name="pricetag" size={22} color={COLORS.primary} />
              <View style={{ flex: 1 }}>
                <Text style={styles.priceInfoTitle}>Tarif unique par pack</Text>
                <Text style={styles.priceInfoValue}>10 000 FCFA</Text>
                <Text style={styles.priceInfoSub}>
                  Paiement via MoneyFusion — accès illimité à tout le contenu du pack
                </Text>
              </View>
            </View>
          </Card>

          {/* ── Transactions récentes ──────────────────────────── */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Transactions récentes</Text>
              <TouchableOpacity onPress={() => navigation.navigate('Transactions')}>
                <Text style={styles.seeAll}>Voir tout</Text>
              </TouchableOpacity>
            </View>

            {transactions.length === 0 ? (
              <Card style={styles.emptyCard}>
                <Ionicons name="receipt-outline" size={48} color={COLORS.gray300} />
                <Text style={styles.emptyText}>Aucune transaction</Text>
              </Card>
            ) : (
              transactions.slice(0, 5).map((transaction) => {
                const color = getTransactionColor(transaction.type, transaction.montant_fcfa);
                return (
                  <Card key={transaction.id} style={styles.transactionCard}>
                    <View style={[styles.transactionIcon, { backgroundColor: `${color}15` }]}>
                      <Ionicons name={getTransactionIcon(transaction.type) as any} size={20} color={color} />
                    </View>
                    <View style={styles.transactionInfo}>
                      <Text style={styles.transactionDescription}>{transaction.description}</Text>
                      <Text style={styles.transactionDate}>
                        {transaction.date || transaction.created_at || 'Date inconnue'}
                      </Text>
                    </View>
                    <Text style={[styles.transactionAmount, { color }]}>
                      {transaction.montant_fcfa
                        ? `${Number(transaction.montant_fcfa) > 0 ? '+' : ''}${Number(transaction.montant_fcfa).toLocaleString()} F`
                        : '-'}
                    </Text>
                  </Card>
                );
              })
            )}
          </View>
        </ScrollView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: SPACING.lg,
  },
  backButton: { padding: SPACING.xs },
  headerTitle: { fontSize: FONTS.sizes.xl, fontWeight: 'bold', color: COLORS.white },
  content: { flex: 1, padding: SPACING.lg },

  // Progress card
  progressCard: { marginBottom: SPACING.lg },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  progressLabel: { fontSize: FONTS.sizes.sm, color: COLORS.gray500 },
  progressValue: { fontSize: 40, fontWeight: 'bold', color: COLORS.primary, marginTop: 2 },
  circleProgress: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: `${COLORS.primary}12`,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: COLORS.primary,
  },
  circleProgressText: { fontSize: FONTS.sizes.lg, fontWeight: 'bold', color: COLORS.primary },
  circleProgressSub: { fontSize: 9, color: COLORS.gray500 },
  formationRow: { marginBottom: SPACING.sm },
  formationName: {
    fontSize: FONTS.sizes.sm,
    fontWeight: '600',
    color: COLORS.gray700,
    marginBottom: 4,
  },
  progressBarRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm },
  progressBarBg: {
    flex: 1,
    height: 8,
    backgroundColor: COLORS.gray100,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBarFill: { height: '100%', backgroundColor: COLORS.primary, borderRadius: 4 },
  progressPercent: {
    fontSize: FONTS.sizes.xs,
    fontWeight: 'bold',
    color: COLORS.primary,
    width: 34,
    textAlign: 'right',
  },
  noFormation: {
    fontSize: FONTS.sizes.md,
    color: COLORS.gray400,
    textAlign: 'center',
    marginBottom: SPACING.md,
  },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: SPACING.xl,
    paddingTop: SPACING.xl,
    borderTopWidth: 1,
    borderTopColor: COLORS.gray100,
  },
  actionButton: { alignItems: 'center' },
  actionIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.xs,
  },
  actionText: { fontSize: FONTS.sizes.sm, color: COLORS.gray600, fontWeight: '500' },

  // Price info
  priceInfoCard: { marginBottom: SPACING.xl },
  priceInfoRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md },
  priceInfoTitle: { fontSize: FONTS.sizes.sm, color: COLORS.gray500 },
  priceInfoValue: { fontSize: FONTS.sizes.xxl, fontWeight: 'bold', color: COLORS.primary },
  priceInfoSub: { fontSize: FONTS.sizes.xs, color: COLORS.gray400, marginTop: 2, lineHeight: 16 },

  // Transactions
  section: { marginTop: SPACING.sm },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  sectionTitle: { fontSize: FONTS.sizes.lg, fontWeight: 'bold', color: COLORS.black },
  seeAll: { fontSize: FONTS.sizes.md, color: COLORS.primary, fontWeight: '600' },
  emptyCard: { alignItems: 'center', paddingVertical: SPACING.xxl },
  emptyText: { fontSize: FONTS.sizes.md, color: COLORS.gray400, marginTop: SPACING.md },
  transactionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  transactionIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  transactionInfo: { flex: 1 },
  transactionDescription: {
    fontSize: FONTS.sizes.md,
    color: COLORS.black,
    fontWeight: '500',
  },
  transactionDate: { fontSize: FONTS.sizes.sm, color: COLORS.gray500, marginTop: 2 },
  transactionAmount: { fontSize: FONTS.sizes.md, fontWeight: 'bold' },
});