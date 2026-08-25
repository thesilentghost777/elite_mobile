// screens/wallet/WalletScreen.tsx
// Identité visuelle : Bleu profond & blanc avec palette harmonisée

import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  StatusBar,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useWalletStore } from '../../store/walletStore';
import { FiveInstallmentsCard } from '../../components/FiveInstallmentsCard';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

const { width: W, height: H } = Dimensions.get('window');

interface WalletScreenProps {
  navigation: any;
}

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

export const WalletScreen: React.FC<WalletScreenProps> = ({ navigation }) => {
  const {
    formations,
    totalFormations,
    transactions,
    points,
    soldeFcfa,
    equivalentFcfa,
    tauxConversion,
    installments,
    fetchBalance,
    fetchTransactions,
    fetchInstallments,
    isLoading,
  } = useWalletStore();

  const [refreshing, setRefreshing] = useState(false);
  const [activeTxTab, setActiveTxTab] = useState<'all' | 'depot' | 'achat' | 'transfert'>('all');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    await Promise.all([
      fetchBalance(),
      fetchTransactions(),
      fetchInstallments(),
    ]);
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

  const isCredit = (type: string, montant: any) => {
    const m = parseFloat(String(montant ?? 0));
    return m > 0 || (type && type.includes('recu')) || type === 'depot' || type === 'parrainage' || type === 'code_caisse';
  };

  const avgProgression =
    formations.length > 0
      ? Math.round(formations.reduce((s, f) => s + Number(f.progression), 0) / formations.length)
      : 0;

  const filteredTransactions = transactions.filter((t) => {
    if (activeTxTab === 'all') return true;
    const tt = (t.type || '').toLowerCase();
    if (activeTxTab === 'depot') return tt.includes('depot') || tt.includes('code_caisse');
    if (activeTxTab === 'achat') return tt.includes('achat');
    if (activeTxTab === 'transfert') return tt.includes('transfert');
    return true;
  });

  return (
    <SafeAreaProvider>
      <SafeAreaView style={s.root}>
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
          <TouchableOpacity style={s.backBtn} onPress={() => navigation.goBack()}>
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
                <Ionicons name="wallet-outline" size={30} color="#FFFFFF" />
              </LinearGradient>
            </View>
            <Text style={s.headerTitle}>Mon Portefeuille</Text>
            <Text style={s.headerSub}>Solde & Échéancier 5 Tranches</Text>

            {/* Stat pill */}
            <View style={s.statPill}>
              <Ionicons name="sparkles" size={13} color="#F59E0B" />
              <Text style={s.statPillText}>
                Taux dynamique : 1 point = {tauxConversion} FCFA
              </Text>
            </View>
          </View>
        </View>

        {/* ── Liseré ── */}
        <View style={s.cardLine} />

        {/* ── CARTE BLANCHE CONTENU ── */}
        <ScrollView
          style={s.card}
          contentContainerStyle={s.cardContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={['#2E6CB8']}
              tintColor="#2E6CB8"
            />
          }
        >
          {/* ── Solde Wallet Principal ── */}
          <View style={s.balanceCard}>
            <View style={s.balanceTop}>
              <View>
                <Text style={s.balanceLabel}>Solde disponible</Text>
                <Text style={s.balancePoints}>{points.toLocaleString()} pts</Text>
              </View>
              <View style={s.balanceBadge}>
                <Ionicons name="shield-checkmark" size={14} color="#059669" />
                <Text style={s.balanceBadgeText}>Sécurisé</Text>
              </View>
            </View>

            <View style={s.balanceDivider} />

            <View style={s.balanceBottom}>
              <View style={s.balanceEquivalentWrap}>
                <Text style={s.balanceEquivalentLabel}>Valeur monétaire</Text>
                <Text style={s.balanceEquivalentValue}>
                  {(equivalentFcfa || soldeFcfa).toLocaleString()} FCFA
                </Text>
              </View>
              <TouchableOpacity
                style={s.quickDepositBtn}
                onPress={() => navigation.navigate('Deposit')}
                activeOpacity={0.85}
              >
                <Ionicons name="add-circle" size={16} color="#FFFFFF" />
                <Text style={s.quickDepositText}>Recharger</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* ── Actions Rapides ── */}
          <View style={s.actionsRow}>
            {[
              { label: '5 Tranches', icon: 'layers-outline', route: 'Installments', color: '#1E40AF', bg: 'rgba(30,64,175,0.12)' },
              { label: 'Recharger', icon: 'add-circle-outline', route: 'Deposit', color: '#1A6B3C', bg: 'rgba(26,107,60,0.10)' },
              { label: 'Code Caisse', icon: 'ticket-outline', route: 'CashCode', color: '#C0730A', bg: 'rgba(192,115,10,0.10)' },
              { label: 'Formations', icon: 'book-outline', route: 'Packs', color: '#0F172A', bg: 'rgba(15,23,42,0.08)' },
            ].map((action) => (
              <TouchableOpacity
                key={action.route}
                style={s.actionBtn}
                onPress={() => navigation.navigate(action.route)}
                activeOpacity={0.75}
              >
                <View style={[s.actionIconWrap, { backgroundColor: action.bg, borderColor: action.color + '30' }]}>
                  <Ionicons name={action.icon as any} size={22} color={action.color} />
                </View>
                <Text style={s.actionLabel}>{action.label}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* ── COMPOSANT DÉDIÉ : Échéancier 5 Tranches & Prix Dynamiques ── */}
          <FiveInstallmentsCard
            installments={installments}
            points={points}
            soldeFcfa={soldeFcfa}
            tauxConversion={tauxConversion}
            onNavigateDeposit={() => navigation.navigate('Deposit')}
            onNavigateInstallments={() => navigation.navigate('Installments')}
          />

          {/* ── Progression Formations ── */}
          <View style={s.progressBlock}>
            <View style={s.progressBlockHeader}>
              <View style={{ flex: 1 }}>
                <Text style={s.progressBlockLabel}>Progression globale d'apprentissage</Text>
                <Text style={s.progressBlockValue}>{avgProgression}%</Text>
              </View>
              <View style={s.circleOuter}>
                <Text style={s.circleText}>{avgProgression}%</Text>
                <Text style={s.circleSub}>moy.</Text>
              </View>
            </View>

            {formations.length > 0 ? (
              formations.map((f) => (
                <View key={f.pack_id} style={s.formationRow}>
                  <Text style={s.formationName} numberOfLines={1}>{f.pack_nom}</Text>
                  <View style={s.progressBarRow}>
                    <View style={s.progressBarBg}>
                      <View style={[s.progressBarFill, { width: `${Number(f.progression)}%` }]} />
                    </View>
                    <Text style={s.progressPercent}>{Math.round(Number(f.progression))}%</Text>
                  </View>
                </View>
              ))
            ) : (
              <View style={s.noFormWrap}>
                <Ionicons name="book-outline" size={28} color="#A0B8D8" />
                <Text style={s.noFormText}>Aucune formation active pour l'instant</Text>
              </View>
            )}
          </View>

          {/* ── Bannière Tarif Unique Pack ── */}
          <View style={s.priceBanner}>
            <View style={s.priceBannerIcon}>
              <Ionicons name="pricetag-outline" size={18} color="#1E40AF" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={s.priceBannerTitle}>Pack E-Learning Complet</Text>
              <Text style={s.priceBannerValue}>10 000 FCFA <Text style={{ fontSize: 13, fontWeight: 'normal', color: '#64748B' }}>(10 000 pts)</Text></Text>
              <Text style={s.priceBannerSub}>
                Accès direct et illimité aux 3 parties de cours & quiz 1M FCFA
              </Text>
            </View>
            <TouchableOpacity
              style={s.priceBannerBtn}
              onPress={() => navigation.navigate('Packs')}
              activeOpacity={0.8}
            >
              <Ionicons name="arrow-forward" size={16} color="#FFFFFF" />
            </TouchableOpacity>
          </View>

          {/* ── Transactions Récentes avec Filtres ── */}
          <View style={s.txSection}>
            <View style={s.txSectionHeader}>
              <Text style={s.txSectionTitle}>Historique des transactions</Text>
              <TouchableOpacity
                onPress={() => navigation.navigate('Transactions')}
                style={s.seeAllBtn}
                activeOpacity={0.75}
              >
                <Text style={s.seeAllText}>Voir tout</Text>
                <Ionicons name="chevron-forward" size={14} color="#1E40AF" />
              </TouchableOpacity>
            </View>

            {/* Filter Chips */}
            <View style={s.filterRow}>
              {[
                { id: 'all', label: 'Toutes' },
                { id: 'depot', label: 'Recharges' },
                { id: 'achat', label: 'Achats' },
                { id: 'transfert', label: 'Transferts' },
              ].map((chip) => (
                <TouchableOpacity
                  key={chip.id}
                  style={[s.filterChip, activeTxTab === chip.id && s.filterChipActive]}
                  onPress={() => setActiveTxTab(chip.id as any)}
                >
                  <Text style={[s.filterChipText, activeTxTab === chip.id && s.filterChipTextActive]}>
                    {{ all: 'Toutes', depot: 'Recharges', achat: 'Achats', transfert: 'Transferts' }[chip.id]}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {filteredTransactions.length === 0 ? (
              <View style={s.emptyTx}>
                <View style={s.emptyTxIcon}>
                  <Ionicons name="receipt-outline" size={28} color="#A0B8D8" />
                </View>
                <Text style={s.emptyTxText}>Aucune transaction correspondante</Text>
              </View>
            ) : (
              filteredTransactions.slice(0, 5).map((tx, idx) => {
                const credit = isCredit(tx.type, tx.montant_fcfa);
                return (
                  <View key={tx.id} style={[s.txRow, idx > 0 && s.txRowBorder]}>
                    <View style={[s.txIconWrap, credit ? s.txIconCredit : s.txIconDebit]}>
                      <Ionicons
                        name={getTransactionIcon(tx.type) as any}
                        size={18}
                        color={credit ? '#059669' : '#DC2626'}
                      />
                    </View>
                    <View style={s.txInfo}>
                      <Text style={s.txDesc} numberOfLines={1}>
                        {tx.description || tx.type_label || 'Transaction'}
                      </Text>
                      <Text style={s.txDate}>
                        {tx.date || tx.created_at || 'Date inconnue'}
                      </Text>
                    </View>
                    <Text style={[s.txAmount, credit ? s.txCredit : s.txDebit]}>
                      {tx.montant_fcfa
                        ? `${Number(tx.montant_fcfa) > 0 ? '+' : ''}${Number(tx.montant_fcfa).toLocaleString()} F`
                        : `${tx.points} pts`}
                    </Text>
                  </View>
                );
              })
            )}
          </View>
        </ScrollView>
      </SafeAreaView>
    </SafeAreaProvider>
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
  backBtn: { position: 'absolute', top: 52, left: 16, zIndex: 20 },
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
    width: 76, height: 76, borderRadius: 38,
    backgroundColor: 'rgba(255,255,255,0.08)',
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 10,
    borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.14)',
  },
  logoCircle: {
    width: 58, height: 58, borderRadius: 29,
    alignItems: 'center', justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 22, fontWeight: '800', color: '#FFFFFF', letterSpacing: 0.3, marginBottom: 2,
  },
  headerSub: { fontSize: 13, color: 'rgba(255,255,255,0.6)', marginBottom: 10 },
  statPill: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: 'rgba(255,255,255,0.10)',
    paddingHorizontal: 14, paddingVertical: 6,
    borderRadius: 20, borderWidth: 1, borderColor: 'rgba(255,255,255,0.16)',
  },
  statPillText: {
    fontSize: 12, fontWeight: '700', color: '#FFFFFF', letterSpacing: 0.2,
  },

  /* Liseré + Carte */
  cardLine: {
    height: 3, backgroundColor: '#2E6CB8',
    shadowColor: '#4A90D9', shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.70, shadowRadius: 8, elevation: 6, zIndex: 2,
  },
  card: { flex: 1, backgroundColor: '#FFFFFF', zIndex: 2 },
  cardContent: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 30 },

  /* Carte Solde */
  balanceCard: {
    backgroundColor: '#0F172A',
    borderRadius: 18,
    padding: 18,
    marginBottom: 20,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 5,
  },
  balanceTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  balanceLabel: {
    fontSize: 12,
    color: '#94A3B8',
    fontWeight: '600',
    marginBottom: 4,
  },
  balancePoints: {
    fontSize: 28,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  balanceBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(16,185,129,0.15)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(16,185,129,0.3)',
  },
  balanceBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#34D399',
  },
  balanceDivider: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.12)',
    marginVertical: 14,
  },
  balanceBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  balanceEquivalentWrap: {},
  balanceEquivalentLabel: {
    fontSize: 11,
    color: '#94A3B8',
    marginBottom: 2,
  },
  balanceEquivalentValue: {
    fontSize: 16,
    fontWeight: '800',
    color: '#38BDF8',
  },
  quickDepositBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#2563EB',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
  },
  quickDepositText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
  },

  /* Actions */
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  actionBtn: { alignItems: 'center', flex: 1 },
  actionIconWrap: {
    width: 52, height: 52, borderRadius: 26,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 6, borderWidth: 1.5,
  },
  actionLabel: { fontSize: 11, fontWeight: '600', color: '#4A6FA8', textAlign: 'center' },

  /* Progression Block */
  progressBlock: {
    backgroundColor: '#F8FAFF', borderRadius: 18,
    padding: 18, marginBottom: 20,
    borderWidth: 1.5, borderColor: '#D4E3F5',
  },
  progressBlockHeader: {
    flexDirection: 'row', alignItems: 'center', marginBottom: 16,
  },
  progressBlockLabel: { fontSize: 12, color: '#64748B', marginBottom: 4 },
  progressBlockValue: { fontSize: 32, fontWeight: '800', color: '#0A1535' },
  circleOuter: {
    width: 64, height: 64, borderRadius: 32,
    backgroundColor: '#EBF2FF',
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 3, borderColor: '#1E40AF',
  },
  circleText: { fontSize: 14, fontWeight: '800', color: '#1E40AF' },
  circleSub: { fontSize: 9, color: '#64748B' },
  formationRow: { marginBottom: 12 },
  formationName: { fontSize: 13, fontWeight: '700', color: '#1E293B', marginBottom: 6 },
  progressBarRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  progressBarBg: {
    flex: 1, height: 7, backgroundColor: '#D4E3F5', borderRadius: 4, overflow: 'hidden',
  },
  progressBarFill: { height: '100%', backgroundColor: '#1E40AF', borderRadius: 4 },
  progressPercent: { fontSize: 11, fontWeight: '800', color: '#1E40AF', width: 32, textAlign: 'right' },
  noFormWrap: { alignItems: 'center', paddingVertical: 16, gap: 6 },
  noFormText: { fontSize: 13, color: '#94A3B8' },

  /* Pack Price Banner */
  priceBanner: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: '#EFF6FF', borderRadius: 16,
    padding: 14, marginBottom: 20,
    borderWidth: 1.5, borderColor: '#BFDBFE',
  },
  priceBannerIcon: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: '#DBEAFE',
    alignItems: 'center', justifyContent: 'center',
  },
  priceBannerTitle: { fontSize: 12, color: '#1E40AF', fontWeight: '600' },
  priceBannerValue: { fontSize: 18, fontWeight: '800', color: '#0F172A', marginVertical: 2 },
  priceBannerSub: { fontSize: 11, color: '#64748B', lineHeight: 15 },
  priceBannerBtn: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: '#1E40AF',
    alignItems: 'center', justifyContent: 'center',
  },

  /* Transactions Section */
  txSection: { marginBottom: 10 },
  txSectionHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    marginBottom: 12,
  },
  txSectionTitle: { fontSize: 15, fontWeight: '800', color: '#0A1535' },
  seeAllBtn: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  seeAllText: { fontSize: 13, fontWeight: '700', color: '#1E40AF' },

  filterRow: {
    flexDirection: 'row', gap: 8, marginBottom: 14,
  },
  filterChip: {
    paddingHorizontal: 12, paddingVertical: 6,
    borderRadius: 20, backgroundColor: '#F1F5F9',
  },
  filterChipActive: {
    backgroundColor: '#1E40AF',
  },
  filterChipText: {
    fontSize: 12, fontWeight: '600', color: '#64748B',
  },
  filterChipTextActive: {
    color: '#FFFFFF',
  },

  emptyTx: {
    alignItems: 'center', paddingVertical: 28,
    backgroundColor: '#F8FAFF', borderRadius: 16,
    borderWidth: 1.5, borderColor: '#D4E3F5', gap: 8,
  },
  emptyTxIcon: {
    width: 50, height: 50, borderRadius: 25,
    backgroundColor: '#EBF2FF', alignItems: 'center', justifyContent: 'center',
  },
  emptyTxText: { fontSize: 13, fontWeight: '600', color: '#94A3B8' },

  txRow: {
    flexDirection: 'row', alignItems: 'center', paddingVertical: 12,
  },
  txRowBorder: { borderTopWidth: 1, borderTopColor: '#F1F5F9' },
  txIconWrap: {
    width: 38, height: 38, borderRadius: 19,
    alignItems: 'center', justifyContent: 'center', marginRight: 12,
  },
  txIconCredit: {
    backgroundColor: 'rgba(5,150,105,0.10)', borderWidth: 1, borderColor: 'rgba(5,150,105,0.25)',
  },
  txIconDebit: {
    backgroundColor: 'rgba(220,38,38,0.10)', borderWidth: 1, borderColor: 'rgba(220,38,38,0.25)',
  },
  txInfo: { flex: 1 },
  txDesc: { fontSize: 13, fontWeight: '700', color: '#0F172A', marginBottom: 2 },
  txDate: { fontSize: 11, color: '#64748B' },
  txAmount: { fontSize: 13, fontWeight: '800' },
  txCredit: { color: '#059669' },
  txDebit: { color: '#DC2626' },
});