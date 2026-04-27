// screens/wallet/WalletScreen.tsx
// Identité visuelle cohérente : bleu profond & blanc · palette OTP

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

  const isCredit = (type: string, montant: any) => {
    const m = parseFloat(String(montant ?? 0));
    return m > 0 || type.includes('recu') || type === 'depot' || type === 'parrainage' || type === 'code_caisse';
  };

  const avgProgression =
    formations.length > 0
      ? Math.round(formations.reduce((s, f) => s + Number(f.progression), 0) / formations.length)
      : 0;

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
                <Ionicons name="school-outline" size={32} color="#FFFFFF" />
              </LinearGradient>
            </View>
            <Text style={s.headerTitle}>Mes formations</Text>
            <Text style={s.headerSub}>Suivez votre progression</Text>

            {/* Stat pill */}
            <View style={s.statPill}>
              <Ionicons name="trending-up-outline" size={13} color="#4A90D9" />
              <Text style={s.statPillText}>
                {totalFormations} formation{totalFormations !== 1 ? 's' : ''} active{totalFormations !== 1 ? 's' : ''}
              </Text>
            </View>
          </View>
        </View>

        {/* ── Liseré ── */}
        <View style={s.cardLine} />

        {/* ── CARTE BLANCHE ── */}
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

          {/* ── Bloc progression ── */}
          <View style={s.progressBlock}>
            <View style={s.progressBlockHeader}>
              <View style={{ flex: 1 }}>
                <Text style={s.progressBlockLabel}>Progression moyenne</Text>
                <Text style={s.progressBlockValue}>{avgProgression}%</Text>
              </View>
              {/* Cercle progress */}
              <View style={s.circleWrap}>
                <View style={s.circleOuter}>
                  <Text style={s.circleText}>{avgProgression}%</Text>
                  <Text style={s.circleSub}>moy.</Text>
                </View>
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
                <Ionicons name="book-outline" size={28} color="#D4E3F5" />
                <Text style={s.noFormText}>Aucune formation active</Text>
              </View>
            )}
          </View>

          {/* ── Actions rapides ── */}
          <View style={s.actionsRow}>
            {[
              { label: 'Recharger',    icon: 'add-circle-outline',  route: 'Deposit',    color: '#1A6B3C', bg: 'rgba(26,107,60,0.10)' },
              { label: 'Code Caisse',  icon: 'ticket-outline',      route: 'CashCode',   color: '#C0730A', bg: 'rgba(192,115,10,0.10)' },
              { label: 'Formations',   icon: 'book-outline',        route: 'Packs',      color: '#1A3A8F', bg: 'rgba(26,58,143,0.10)' },
              { label: 'Transfert',    icon: 'swap-horizontal-outline', route: 'Transfer', color: '#6B1A8F', bg: 'rgba(107,26,143,0.10)' },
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

          {/* ── Tarif pack ── */}
          <View style={s.priceBanner}>
            <View style={s.priceBannerIcon}>
              <Ionicons name="pricetag-outline" size={17} color="#2E6CB8" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={s.priceBannerTitle}>Tarif unique par pack</Text>
              <Text style={s.priceBannerValue}>10 000 FCFA</Text>
              <Text style={s.priceBannerSub}>
                Via MoneyFusion · accès illimité à tout le contenu
              </Text>
            </View>
            <TouchableOpacity
              style={s.priceBannerBtn}
              onPress={() => navigation.navigate('Packs')}
              activeOpacity={0.8}
            >
              <Ionicons name="arrow-forward" size={15} color="#FFFFFF" />
            </TouchableOpacity>
          </View>

          {/* ── Transactions récentes ── */}
          <View style={s.txSection}>
            <View style={s.txSectionHeader}>
              <Text style={s.txSectionTitle}>Transactions récentes</Text>
              <TouchableOpacity
                onPress={() => navigation.navigate('Transactions')}
                style={s.seeAllBtn}
                activeOpacity={0.75}
              >
                <Text style={s.seeAllText}>Voir tout</Text>
                <Ionicons name="chevron-forward" size={14} color="#2E6CB8" />
              </TouchableOpacity>
            </View>

            {transactions.length === 0 ? (
              <View style={s.emptyTx}>
                <View style={s.emptyTxIcon}>
                  <Ionicons name="receipt-outline" size={28} color="#A0B8D8" />
                </View>
                <Text style={s.emptyTxText}>Aucune transaction</Text>
              </View>
            ) : (
              transactions.slice(0, 5).map((tx, idx) => {
                const credit = isCredit(tx.type, tx.montant_fcfa);
                return (
                  <View key={tx.id} style={[s.txRow, idx > 0 && s.txRowBorder]}>
                    <View style={[s.txIconWrap, credit ? s.txIconCredit : s.txIconDebit]}>
                      <Ionicons
                        name={getTransactionIcon(tx.type) as any}
                        size={17}
                        color={credit ? '#2E6CB8' : '#C0392B'}
                      />
                    </View>
                    <View style={s.txInfo}>
                      <Text style={s.txDesc} numberOfLines={1}>{tx.description}</Text>
                      <Text style={s.txDate}>
                        {tx.date || tx.created_at || 'Date inconnue'}
                      </Text>
                    </View>
                    <Text style={[s.txAmount, credit ? s.txCredit : s.txDebit]}>
                      {tx.montant_fcfa
                        ? `${Number(tx.montant_fcfa) > 0 ? '+' : ''}${Number(tx.montant_fcfa).toLocaleString()} F`
                        : '-'}
                    </Text>
                  </View>
                );
              })
            )}
          </View>

        </ScrollView>

        {/* Points de progression */}
        <View style={s.progressHint}>
          <View style={[s.progressDot, s.progressDotDone]} />
          <View style={[s.progressDot, s.progressDotActive]} />
        </View>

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
  headerSub: { fontSize: 13, color: 'rgba(255,255,255,0.45)', marginBottom: 10 },
  statPill: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: 'rgba(255,255,255,0.09)',
    paddingHorizontal: 14, paddingVertical: 6,
    borderRadius: 20, borderWidth: 1, borderColor: 'rgba(255,255,255,0.14)',
  },
  statPillText: {
    fontSize: 13, fontWeight: '600', color: 'rgba(255,255,255,0.80)', letterSpacing: 0.2,
  },

  /* Liseré + carte */
  cardLine: {
    height: 3, backgroundColor: '#2E6CB8',
    shadowColor: '#4A90D9', shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.70, shadowRadius: 8, elevation: 6, zIndex: 2,
  },
  card: { flex: 1, backgroundColor: '#FFFFFF', zIndex: 2 },
  cardContent: { paddingHorizontal: 20, paddingTop: 24, paddingBottom: 20 },

  /* Bloc progression */
  progressBlock: {
    backgroundColor: '#F8FAFF', borderRadius: 18,
    padding: 18, marginBottom: 20,
    borderWidth: 1.5, borderColor: '#D4E3F5',
  },
  progressBlockHeader: {
    flexDirection: 'row', alignItems: 'center', marginBottom: 20,
  },
  progressBlockLabel: { fontSize: 12, color: '#7FA5D0', marginBottom: 4 },
  progressBlockValue: { fontSize: 36, fontWeight: '800', color: '#0A1535' },
  circleWrap: { marginLeft: 8 },
  circleOuter: {
    width: 68, height: 68, borderRadius: 34,
    backgroundColor: '#EBF2FF',
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 3, borderColor: '#2E6CB8',
  },
  circleText: { fontSize: 15, fontWeight: '800', color: '#1A3A8F' },
  circleSub:  { fontSize: 9, color: '#7FA5D0' },

  formationRow: { marginBottom: 12 },
  formationName: {
    fontSize: 13, fontWeight: '700', color: '#4A6FA8', marginBottom: 6,
  },
  progressBarRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  progressBarBg: {
    flex: 1, height: 7,
    backgroundColor: '#D4E3F5', borderRadius: 4, overflow: 'hidden',
  },
  progressBarFill: { height: '100%', backgroundColor: '#2E6CB8', borderRadius: 4 },
  progressPercent: {
    fontSize: 11, fontWeight: '800', color: '#1A3A8F', width: 32, textAlign: 'right',
  },
  noFormWrap: { alignItems: 'center', paddingVertical: 16, gap: 8 },
  noFormText: { fontSize: 13, color: '#A0B8D8' },

  /* Actions */
  actionsRow: {
    flexDirection: 'row', justifyContent: 'space-between',
    marginBottom: 20,
  },
  actionBtn: { alignItems: 'center', flex: 1 },
  actionIconWrap: {
    width: 52, height: 52, borderRadius: 26,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 6,
    borderWidth: 1.5,
  },
  actionLabel: { fontSize: 11, fontWeight: '600', color: '#4A6FA8', textAlign: 'center' },

  /* Tarif banner */
  priceBanner: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: '#EBF2FF', borderRadius: 16,
    padding: 14, marginBottom: 24,
    borderWidth: 1.5, borderColor: '#D4E3F5',
  },
  priceBannerIcon: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: '#FFFFFF',
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1.5, borderColor: '#D4E3F5',
  },
  priceBannerTitle: { fontSize: 12, color: '#7FA5D0' },
  priceBannerValue: { fontSize: 20, fontWeight: '800', color: '#0A1535', marginVertical: 2 },
  priceBannerSub:   { fontSize: 11, color: '#A0B8D8', lineHeight: 15 },
  priceBannerBtn: {
    width: 34, height: 34, borderRadius: 17,
    backgroundColor: '#1A3A8F',
    alignItems: 'center', justifyContent: 'center',
    shadowColor: '#1A3A8F', shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.30, shadowRadius: 6, elevation: 4,
  },

  /* Transactions */
  txSection: { marginBottom: 8 },
  txSectionHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    marginBottom: 14,
  },
  txSectionTitle: { fontSize: 15, fontWeight: '800', color: '#0A1535' },
  seeAllBtn: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  seeAllText: { fontSize: 13, fontWeight: '700', color: '#2E6CB8' },

  emptyTx: {
    alignItems: 'center', paddingVertical: 32,
    backgroundColor: '#F8FAFF', borderRadius: 16,
    borderWidth: 1.5, borderColor: '#D4E3F5', gap: 10,
  },
  emptyTxIcon: {
    width: 56, height: 56, borderRadius: 28,
    backgroundColor: '#EBF2FF',
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1.5, borderColor: '#D4E3F5',
  },
  emptyTxText: { fontSize: 14, fontWeight: '600', color: '#A0B8D8' },

  txRow: {
    flexDirection: 'row', alignItems: 'center',
    paddingVertical: 12,
  },
  txRowBorder: { borderTopWidth: 1, borderTopColor: '#EBF2FF' },
  txIconWrap: {
    width: 40, height: 40, borderRadius: 20,
    alignItems: 'center', justifyContent: 'center',
    marginRight: 12,
  },
  txIconCredit: {
    backgroundColor: 'rgba(46,108,184,0.10)',
    borderWidth: 1.5, borderColor: 'rgba(46,108,184,0.20)',
  },
  txIconDebit: {
    backgroundColor: 'rgba(192,57,43,0.08)',
    borderWidth: 1.5, borderColor: 'rgba(192,57,43,0.15)',
  },
  txInfo: { flex: 1 },
  txDesc: { fontSize: 13, fontWeight: '700', color: '#0A1535', marginBottom: 2 },
  txDate: { fontSize: 11, color: '#7FA5D0' },
  txAmount: { fontSize: 13, fontWeight: '800' },
  txCredit: { color: '#1A6B3C' },
  txDebit:  { color: '#C0392B' },

  /* Points de progression */
  progressHint: {
    flexDirection: 'row', justifyContent: 'center',
    gap: 6, paddingVertical: 14,
    backgroundColor: '#FFFFFF', zIndex: 2,
  },
  progressDot:       { height: 6, borderRadius: 3 },
  progressDotDone:   { width: 6,  backgroundColor: '#1A3A8F' },
  progressDotActive: { width: 18, backgroundColor: '#2E6CB8' },
});