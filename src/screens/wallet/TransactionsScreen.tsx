import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../../constants/theme';
import { Card } from '../../components';
import { useWalletStore } from '../../store/walletStore';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

interface TransactionsScreenProps {
  navigation: any;
}

const FILTERS = [
  { key: '', label: 'Tout' },
  { key: 'depot', label: 'Dépôts' },
  { key: 'achat_pack', label: 'Achats' },
  { key: 'transfert', label: 'Transferts' },
  { key: 'bonus', label: 'Bonus' },
];

export const TransactionsScreen: React.FC<TransactionsScreenProps> = ({ navigation }) => {
  const { transactions, fetchTransactions, filterTransactions, isLoading } = useWalletStore();
  const [filter, setFilter] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    // ✅ Charger toutes les transactions au montage
    loadTransactions();
  }, []);

  useEffect(() => {
    // ✅ Appliquer le filtre localement quand il change
    console.log('🎯 Changement de filtre:', filter);
    filterTransactions(filter);
  }, [filter]);

  const loadTransactions = async () => {
    // ✅ Toujours charger TOUTES les transactions
    await fetchTransactions();
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadTransactions();
    // ✅ Réappliquer le filtre actuel après le refresh
    filterTransactions(filter);
    setRefreshing(false);
  };

  const getTransactionIcon = (type: string) => {
    switch (type) {
      case 'depot': return 'arrow-down-circle';
      case 'achat_pack': return 'cart';
      case 'transfert_envoye': return 'arrow-up-circle';
      case 'transfert_recu': return 'arrow-down-circle';
      case 'bonus_parrainage': return 'gift';
      case 'code_caisse': return 'ticket';
      default: return 'swap-horizontal';
    }
  };

  const getTransactionColor = (type: string) => {
    if (type.includes('recu') || type === 'depot' || type === 'bonus_parrainage' || type === 'code_caisse') {
      return COLORS.success;
    }
    return COLORS.error;
  };

  const renderTransaction = ({ item }: { item: any }) => {
    // ✅ Utiliser le bon champ de date et gérer les valeurs numériques
    const points = typeof item.points === 'string' ? parseFloat(item.points) : item.points;
    const montantFcfa = typeof item.montant_fcfa === 'string' ? parseFloat(item.montant_fcfa) : item.montant_fcfa;
    
    return (
      <Card style={styles.transactionCard}>
        <View style={[styles.transactionIcon, { backgroundColor: `${getTransactionColor(item.type)}15` }]}>
          <Ionicons
            name={getTransactionIcon(item.type) as any}
            size={20}
            color={getTransactionColor(item.type)}
          />
        </View>
        <View style={styles.transactionInfo}>
          <Text style={styles.transactionDescription}>{item.description}</Text>
          <Text style={styles.transactionReference}>{item.reference}</Text>
          <Text style={styles.transactionDate}>
            {item.date || item.created_at || 'Date inconnue'}
          </Text>
        </View>
        <View style={styles.transactionAmounts}>
          <Text style={[styles.transactionPoints, { color: getTransactionColor(item.type) }]}>
            {points > 0 ? '+' : ''}{points} pts
          </Text>
          {montantFcfa && (
            <Text style={styles.transactionFcfa}>
              {montantFcfa.toLocaleString()} FCFA
            </Text>
          )}
        </View>
      </Card>
    );
  };

  return (
    <SafeAreaProvider>
        <SafeAreaView style={styles.container}>
      <LinearGradient
        colors={[COLORS.primary, COLORS.primaryLight]}
        style={styles.header}
      >
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color={COLORS.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Historique</Text>
        <View style={{ width: 24 }} />
      </LinearGradient>

      {/* Filters */}
      <View style={styles.filtersContainer}>
        <FlatList
          horizontal
          data={FILTERS}
          showsHorizontalScrollIndicator={false}
          keyExtractor={(item) => item.key}
          contentContainerStyle={styles.filters}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[
                styles.filterChip,
                filter === item.key && styles.filterChipActive
              ]}
              onPress={() => {
                console.log('👆 Filtre cliqué:', item.key);
                setFilter(item.key);
              }}
            >
              <Text style={[
                styles.filterText,
                filter === item.key && styles.filterTextActive
              ]}>
                {item.label}
              </Text>
            </TouchableOpacity>
          )}
        />
      </View>

      <FlatList
        data={transactions}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderTransaction}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="receipt-outline" size={64} color={COLORS.gray300} />
            <Text style={styles.emptyText}>
              {isLoading ? 'Chargement...' : 'Aucune transaction'}
            </Text>
            {!isLoading && filter !== '' && (
              <Text style={styles.emptySubtext}>
                Aucune transaction pour ce filtre
              </Text>
            )}
          </View>
        }
      />
    </SafeAreaView>
    </SafeAreaProvider>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: SPACING.lg,
  },
  backButton: {
    padding: SPACING.xs,
  },
  headerTitle: {
    fontSize: FONTS.sizes.xl,
    fontWeight: 'bold',
    color: COLORS.white,
  },
  filtersContainer: {
    backgroundColor: COLORS.white,
    paddingVertical: SPACING.md,
    ...SHADOWS.medium,
  },
  filters: {
    paddingHorizontal: SPACING.lg,
    gap: SPACING.sm,
  },
  filterChip: {
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.lg,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.gray100,
    marginRight: SPACING.sm,
  },
  filterChipActive: {
    backgroundColor: COLORS.primary,
  },
  filterText: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.gray600,
    fontWeight: '500',
  },
  filterTextActive: {
    color: COLORS.white,
  },
  list: {
    padding: SPACING.lg,
  },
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
  transactionInfo: {
    flex: 1,
  },
  transactionDescription: {
    fontSize: FONTS.sizes.md,
    color: COLORS.black,
    fontWeight: '500',
  },
  transactionReference: {
    fontSize: FONTS.sizes.xs,
    color: COLORS.gray400,
    marginTop: 2,
  },
  transactionDate: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.gray500,
    marginTop: 2,
  },
  transactionAmounts: {
    alignItems: 'flex-end',
  },
  transactionPoints: {
    fontSize: FONTS.sizes.md,
    fontWeight: 'bold',
  },
  transactionFcfa: {
    fontSize: FONTS.sizes.xs,
    color: COLORS.gray500,
    marginTop: 2,
  },
  empty: {
    alignItems: 'center',
    paddingVertical: SPACING.xxl * 2,
  },
  emptyText: {
    fontSize: FONTS.sizes.lg,
    color: COLORS.gray400,
    marginTop: SPACING.md,
  },
  emptySubtext: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.gray400,
    marginTop: SPACING.xs,
  },
});