// screens/wallet/TransactionsScreen.tsx
// Identité visuelle cohérente : bleu profond & blanc · palette OTP

import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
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

interface TransactionsScreenProps {
  navigation: any;
}

const FILTERS = [
  { key: '',              label: 'Tout',       icon: 'apps-outline' },
  { key: 'depot',         label: 'Dépôts',     icon: 'arrow-down-circle-outline' },
  { key: 'achat_pack',    label: 'Achats',     icon: 'cart-outline' },
  { key: 'transfert',     label: 'Transferts', icon: 'swap-horizontal-outline' },
  { key: 'bonus',         label: 'Bonus',      icon: 'gift-outline' },
];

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

export const TransactionsScreen: React.FC<TransactionsScreenProps> = ({ navigation }) => {
  const { transactions, fetchTransactions, filterTransactions, isLoading } = useWalletStore();
  const [filter, setFilter]       = useState('');
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => { loadTransactions(); }, []);
  useEffect(() => { filterTransactions(filter); }, [filter]);

  const loadTransactions = async () => {
    await fetchTransactions();
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadTransactions();
    filterTransactions(filter);
    setRefreshing(false);
  };

  const getTransactionIcon = (type: string) => {
    switch (type) {
      case 'depot':              return 'arrow-down-circle';
      case 'achat_pack':         return 'cart';
      case 'transfert_envoye':   return 'arrow-up-circle';
      case 'transfert_recu':     return 'arrow-down-circle';
      case 'bonus_parrainage':   return 'gift';
      case 'code_caisse':        return 'ticket';
      default:                   return 'swap-horizontal';
    }
  };

  const isCredit = (type: string) =>
    type.includes('recu') || type === 'depot' || type === 'bonus_parrainage' || type === 'code_caisse';

  const renderTransaction = ({ item, index }: { item: any; index: number }) => {
    const points      = typeof item.points === 'string' ? parseFloat(item.points) : item.points;
    const montantFcfa = typeof item.montant_fcfa === 'string' ? parseFloat(item.montant_fcfa) : item.montant_fcfa;
    const credit      = isCredit(item.type);

    return (
      <View style={[s.txRow, index === 0 && { marginTop: 4 }]}>
        {/* Icône */}
        <View style={[s.txIconWrap, credit ? s.txIconCredit : s.txIconDebit]}>
          <Ionicons
            name={getTransactionIcon(item.type) as any}
            size={18}
            color={credit ? '#2E6CB8' : '#C0392B'}
          />
        </View>

        {/* Infos */}
        <View style={s.txInfo}>
          <Text style={s.txDesc} numberOfLines={1}>{item.description}</Text>
          <Text style={s.txRef} numberOfLines={1}>{item.reference}</Text>
          <Text style={s.txDate}>
            {item.date || item.created_at || 'Date inconnue'}
          </Text>
        </View>

        {/* Montants */}
        <View style={s.txAmounts}>
          <Text style={[s.txPoints, credit ? s.txCredit : s.txDebit]}>
            {points > 0 ? '+' : ''}{points} pts
          </Text>
          {!!montantFcfa && (
            <Text style={s.txFcfa}>{montantFcfa.toLocaleString()} F</Text>
          )}
        </View>
      </View>
    );
  };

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
                <Ionicons name="receipt-outline" size={32} color="#FFFFFF" />
              </LinearGradient>
            </View>
            <Text style={s.headerTitle}>Historique</Text>
            <Text style={s.headerSub}>Toutes vos transactions</Text>
          </View>
        </View>

        {/* ── Liseré ── */}
        <View style={s.cardLine} />

        {/* ── CARTE BLANCHE ── */}
        <View style={s.card}>

          {/* Filtres */}
          <View style={s.filtersWrap}>
            <FlatList
              horizontal
              data={FILTERS}
              showsHorizontalScrollIndicator={false}
              keyExtractor={(item) => item.key}
              contentContainerStyle={s.filtersList}
              renderItem={({ item }) => {
                const active = filter === item.key;
                return (
                  <TouchableOpacity
                    style={[s.filterChip, active && s.filterChipActive]}
                    onPress={() => setFilter(item.key)}
                    activeOpacity={0.75}
                  >
                    <Ionicons
                      name={item.icon as any}
                      size={13}
                      color={active ? '#FFFFFF' : '#7FA5D0'}
                    />
                    <Text style={[s.filterText, active && s.filterTextActive]}>
                      {item.label}
                    </Text>
                  </TouchableOpacity>
                );
              }}
            />
          </View>

          {/* Liste */}
          <FlatList
            data={transactions}
            keyExtractor={(item) => item.id.toString()}
            renderItem={renderTransaction}
            contentContainerStyle={s.list}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                colors={['#2E6CB8']}
                tintColor="#2E6CB8"
              />
            }
            ItemSeparatorComponent={() => <View style={s.separator} />}
            ListEmptyComponent={
              <View style={s.empty}>
                <View style={s.emptyIconWrap}>
                  <Ionicons name="receipt-outline" size={36} color="#A0B8D8" />
                </View>
                <Text style={s.emptyTitle}>
                  {isLoading ? 'Chargement…' : 'Aucune transaction'}
                </Text>
                {!isLoading && filter !== '' && (
                  <Text style={s.emptySub}>Aucun résultat pour ce filtre</Text>
                )}
              </View>
            }
          />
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
  headerSub: { fontSize: 13, color: 'rgba(255,255,255,0.45)' },

  /* Liseré + carte */
  cardLine: {
    height: 3, backgroundColor: '#2E6CB8',
    shadowColor: '#4A90D9', shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.70, shadowRadius: 8, elevation: 6, zIndex: 2,
  },
  card: { flex: 1, backgroundColor: '#FFFFFF', zIndex: 2 },

  /* Filtres */
  filtersWrap: {
    borderBottomWidth: 1, borderBottomColor: '#EBF2FF',
    paddingVertical: 14,
  },
  filtersList: { paddingHorizontal: 20, gap: 8 },
  filterChip: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    paddingVertical: 7, paddingHorizontal: 14,
    borderRadius: 20,
    backgroundColor: '#F0F5FF',
    borderWidth: 1.5, borderColor: '#D4E3F5',
  },
  filterChipActive: {
    backgroundColor: '#1A3A8F',
    borderColor: '#1A3A8F',
    shadowColor: '#1A3A8F', shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25, shadowRadius: 6, elevation: 4,
  },
  filterText: { fontSize: 13, fontWeight: '600', color: '#7FA5D0' },
  filterTextActive: { color: '#FFFFFF' },

  /* Liste */
  list: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 20 },

  /* Ligne transaction */
  txRow: {
    flexDirection: 'row', alignItems: 'center',
    paddingVertical: 14,
  },
  txIconWrap: {
    width: 42, height: 42, borderRadius: 21,
    alignItems: 'center', justifyContent: 'center',
    marginRight: 14,
  },
  txIconCredit: {
    backgroundColor: 'rgba(46,108,184,0.10)',
    borderWidth: 1.5, borderColor: 'rgba(46,108,184,0.20)',
  },
  txIconDebit: {
    backgroundColor: 'rgba(192,57,43,0.08)',
    borderWidth: 1.5, borderColor: 'rgba(192,57,43,0.15)',
  },
  txInfo: { flex: 1, marginRight: 10 },
  txDesc: { fontSize: 14, fontWeight: '700', color: '#0A1535', marginBottom: 2 },
  txRef:  { fontSize: 11, color: '#A0B8D8', marginBottom: 2 },
  txDate: { fontSize: 12, color: '#7FA5D0' },
  txAmounts: { alignItems: 'flex-end' },
  txPoints: { fontSize: 14, fontWeight: '800' },
  txCredit: { color: '#1A6B3C' },
  txDebit:  { color: '#C0392B' },
  txFcfa: { fontSize: 11, color: '#7FA5D0', marginTop: 3 },

  separator: {
    height: 1, backgroundColor: '#EBF2FF', marginLeft: 56,
  },

  /* Empty */
  empty: { alignItems: 'center', paddingVertical: 60 },
  emptyIconWrap: {
    width: 72, height: 72, borderRadius: 36,
    backgroundColor: '#EBF2FF',
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 16,
    borderWidth: 1.5, borderColor: '#D4E3F5',
  },
  emptyTitle: { fontSize: 15, fontWeight: '700', color: '#4A6FA8', marginBottom: 6 },
  emptySub:   { fontSize: 13, color: '#A0B8D8' },
});