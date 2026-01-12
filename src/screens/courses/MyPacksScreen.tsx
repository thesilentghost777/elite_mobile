import React, { useEffect } from 'react';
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
import { COLORS, FONTS, SPACING, RADIUS } from '../../constants/theme';
import { PackCard, Card } from '../../components';
import { useCourseStore } from '../../store/courseStore';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

interface MyPacksScreenProps {
  navigation: any;
}

export const MyPacksScreen: React.FC<MyPacksScreenProps> = ({ navigation }) => {
  const { myPacks, isLoading, fetchMyPacks } = useCourseStore();
  const [refreshing, setRefreshing] = React.useState(false);

  useEffect(() => {
    fetchMyPacks();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchMyPacks();
    setRefreshing(false);
  };

  const activePacks = myPacks.filter((p) => p.statut === 'actif');
  const completedPacks = myPacks.filter((p) => p.statut === 'complete');
  const expiredPacks = myPacks.filter((p) => p.statut === 'expire');

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.container} edges={['left', 'right']}>
        <ScrollView
          style={styles.scrollView}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
        >
          {/* Header scrollable */}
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
            <Text style={styles.title}>Mes Formations</Text>
            <Text style={styles.subtitle}>
              {myPacks.length} formation{myPacks.length > 1 ? 's' : ''} achetée{myPacks.length > 1 ? 's' : ''}
            </Text>
          </LinearGradient>

          <View style={styles.content}>
            {/* Active Packs */}
            {activePacks.length > 0 && (
              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <View style={[styles.statusDot, { backgroundColor: COLORS.success }]} />
                  <Text style={styles.sectionTitle}>En cours</Text>
                  <Text style={styles.sectionCount}>{activePacks.length}</Text>
                </View>
                {activePacks.map((userPack) => (
                  <PackCard
                    key={userPack.id}
                    pack={userPack.pack}
                    isPurchased
                    progression={userPack.progression}
                    onPress={() => navigation.navigate('PackModules', { packId: userPack.pack.id })}
                  />
                ))}
              </View>
            )}

            {/* Completed Packs */}
            {completedPacks.length > 0 && (
              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <View style={[styles.statusDot, { backgroundColor: COLORS.secondary }]} />
                  <Text style={styles.sectionTitle}>Terminées</Text>
                  <Text style={styles.sectionCount}>{completedPacks.length}</Text>
                </View>
                {completedPacks.map((userPack) => (
                  <PackCard
                    key={userPack.id}
                    pack={userPack.pack}
                    isPurchased
                    progression={100}
                    onPress={() => navigation.navigate('PackModules', { packId: userPack.pack.id })}
                  />
                ))}
              </View>
            )}

            {/* Expired Packs */}
            {expiredPacks.length > 0 && (
              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <View style={[styles.statusDot, { backgroundColor: COLORS.gray400 }]} />
                  <Text style={styles.sectionTitle}>Expirées</Text>
                  <Text style={styles.sectionCount}>{expiredPacks.length}</Text>
                </View>
                {expiredPacks.map((userPack) => (
                  <View key={userPack.id} style={styles.expiredCard}>
                    <Text style={styles.expiredPackName}>{userPack.pack.nom}</Text>
                    <Text style={styles.expiredText}>Expiré le {userPack.date_expiration}</Text>
                    <TouchableOpacity
                      style={styles.renewButton}
                      onPress={() => navigation.navigate('PackDetails', { packId: userPack.pack.id })}
                    >
                      <Text style={styles.renewButtonText}>Renouveler</Text>
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            )}

            {/* Empty State */}
            {myPacks.length === 0 && !isLoading && (
              <Card style={styles.emptyCard}>
                <Ionicons name="school-outline" size={64} color={COLORS.gray300} />
                <Text style={styles.emptyTitle}>Aucune formation</Text>
                <Text style={styles.emptyText}>
                  Vous n'avez pas encore acheté de formation
                </Text>
                <TouchableOpacity
                  style={styles.exploreButton}
                  onPress={() => navigation.navigate('Packs')}
                >
                  <Text style={styles.exploreButtonText}>Explorer les formations</Text>
                  <Ionicons name="arrow-forward" size={18} color={COLORS.primary} />
                </TouchableOpacity>
              </Card>
            )}
          </View>
        </ScrollView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollView: {
    flex: 1,
  },
  header: {
    paddingTop: 50,
    paddingBottom: SPACING.xl,
    paddingHorizontal: SPACING.lg,
    borderBottomLeftRadius: RADIUS.xxl,
    borderBottomRightRadius: RADIUS.xxl,
  },
  backButton: {
    marginBottom: SPACING.md,
  },
  title: {
    fontSize: FONTS.sizes.xxl,
    fontWeight: 'bold',
    color: COLORS.white,
  },
  subtitle: {
    fontSize: FONTS.sizes.md,
    color: 'rgba(255,255,255,0.8)',
    marginTop: SPACING.xs,
  },
  content: {
    padding: SPACING.lg,
  },
  section: {
    marginBottom: SPACING.xl,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  statusDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: SPACING.sm,
  },
  sectionTitle: {
    fontSize: FONTS.sizes.lg,
    fontWeight: 'bold',
    color: COLORS.black,
    flex: 1,
  },
  sectionCount: {
    fontSize: FONTS.sizes.md,
    color: COLORS.gray500,
    backgroundColor: COLORS.gray100,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.full,
  },
  expiredCard: {
    backgroundColor: COLORS.gray100,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
  },
  expiredPackName: {
    fontSize: FONTS.sizes.lg,
    fontWeight: '600',
    color: COLORS.gray500,
    marginBottom: SPACING.xs,
  },
  expiredText: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.gray400,
    marginBottom: SPACING.md,
  },
  renewButton: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.primary,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    borderRadius: RADIUS.full,
  },
  renewButtonText: {
    fontSize: FONTS.sizes.sm,
    fontWeight: '600',
    color: COLORS.white,
  },
  emptyCard: {
    alignItems: 'center',
    paddingVertical: SPACING.xxxl,
  },
  emptyTitle: {
    fontSize: FONTS.sizes.xl,
    fontWeight: 'bold',
    color: COLORS.gray600,
    marginTop: SPACING.lg,
  },
  emptyText: {
    fontSize: FONTS.sizes.md,
    color: COLORS.gray400,
    marginTop: SPACING.sm,
    textAlign: 'center',
  },
  exploreButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: SPACING.xl,
    gap: SPACING.sm,
  },
  exploreButtonText: {
    fontSize: FONTS.sizes.lg,
    fontWeight: '600',
    color: COLORS.primary,
  },
});