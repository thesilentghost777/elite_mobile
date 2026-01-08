import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Linking,
  Share,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../../constants/theme';
import { BalanceCard, StatCard, Card, PackCard } from '../../components';
import { useAuthStore } from '../../store/authStore';
import { useWalletStore } from '../../store/walletStore';
import { useCourseStore } from '../../store/courseStore';
import { useReferralStore } from '../../store/referralStore';

interface DashboardScreenProps {
  navigation: any;
}

export const DashboardScreen: React.FC<DashboardScreenProps> = ({ navigation }) => {
  const { user, refreshProfile } = useAuthStore();
  const { balance, equivalentFcfa, fetchBalance } = useWalletStore();
  const { myPacks, recommendedPacks, fetchMyPacks, fetchRecommendedPacks } = useCourseStore();
  const { totalFilleuls, fetchStats, myCode, shareMessage, fetchMyCode } = useReferralStore();
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      await Promise.all([
        fetchBalance(),
        fetchMyPacks(),
        fetchRecommendedPacks(),
        fetchStats(),
        fetchMyCode(),
        refreshProfile(),
      ]);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const openWhatsAppDiploma = () => {
    const url = 'https://wa.me/237659292001?text=Bonjour,%20je%20veux%20avoir%20un%20diplôme%20reconnu%20par%20le%20MINEFOP';
    Linking.openURL(url).catch(() => {
      Alert.alert('Erreur', 'Impossible d\'ouvrir WhatsApp');
    });
  };

  const handleCopyReferralCode = async () => {
    const code = myCode || user?.referral_code || '';
    await Clipboard.setStringAsync(code);
    Alert.alert('Copié !', 'Code de parrainage copié dans le presse-papiers');
  };

  const handleShareReferralCode = async () => {
    try {
      const code = myCode || user?.referral_code || '';
      const message = shareMessage || `Rejoignez-moi sur l'app avec mon code : ${code}`;
      await Share.share({
        message: message,
      });
    } catch (error) {
      console.log('Error sharing:', error);
    }
  };

  // Valeurs par défaut pour éviter undefined
  const safeBalance = balance ?? 0;
  const safeEquivalentFcfa = equivalentFcfa ?? 0;

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={[COLORS.primary, COLORS.primaryLight]}
        style={styles.header}
      >
        <View style={styles.headerTop}>
          <View style={styles.greetingContainer}>
            <Text style={styles.greeting}>Bienvenue,</Text>
            <Text style={styles.userName}>{user?.prenom} {user?.nom}</Text>
          </View>
          <TouchableOpacity
            style={styles.profileButton}
            onPress={() => navigation.navigate('Profile')}
          >
            <Ionicons name="person-circle" size={40} color={COLORS.white} />
          </TouchableOpacity>
        </View>
      </LinearGradient>

      <ScrollView
        style={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Balance Card */}
        <View style={styles.balanceContainer}>
          <BalanceCard
            balance={safeBalance}
            equivalentFcfa={safeEquivalentFcfa}
            onDeposit={() => navigation.navigate('Deposit')}
            onTransfer={() => navigation.navigate('Transfer')}
          />
        </View>

        {/* Quick Stats */}
        <View style={styles.statsContainer}>
          <StatCard
            title="Mes Formations"
            value={myPacks.length}
            icon="book"
            color={COLORS.primary}
            onPress={() => navigation.navigate('MyPacks')}
          />
          <StatCard
            title="Filleuls"
            value={totalFilleuls ?? 0}
            icon="people"
            color={COLORS.secondary}
            onPress={() => navigation.navigate('Referral')}
          />
        </View>

        {/* Referral Code */}
        <Card style={styles.referralCard}>
          <View style={styles.referralHeader}>
            <Ionicons name="share-social" size={24} color={COLORS.primary} />
            <Text style={styles.referralTitle}>Mon code parrainage</Text>
          </View>
          <View style={styles.referralCodeContainer}>
            <Text style={styles.referralCode}>{myCode || user?.referral_code}</Text>
            <TouchableOpacity
              style={styles.shareButton}
              onPress={handleCopyReferralCode}
            >
              <Ionicons name="copy-outline" size={20} color={COLORS.primary} />
            </TouchableOpacity>
          </View>
          <Text style={styles.referralHint}>
            Partagez ce code et gagnez des points !
          </Text>
          <TouchableOpacity
            style={styles.shareFullButton}
            onPress={handleShareReferralCode}
          >
            <Ionicons name="share-outline" size={18} color={COLORS.white} />
            <Text style={styles.shareFullButtonText}>Partager</Text>
          </TouchableOpacity>
        </Card>

        {/* Diploma Section */}
        <Card style={styles.diplomaCard}>
          <LinearGradient
            colors={[COLORS.secondary, COLORS.secondaryLight]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.diplomaGradient}
          >
            <View style={styles.diplomaIcon}>
              <Ionicons name="ribbon" size={32} color={COLORS.white} />
            </View>
            <View style={styles.diplomaContent}>
              <Text style={styles.diplomaTitle}>
                Diplôme reconnu par le MINEFOP
              </Text>
              <Text style={styles.diplomaText}>
                Nos formations vous préparent à obtenir des diplômes professionnels 
                reconnus nationalement via le CFPAM.
              </Text>
              <TouchableOpacity
                style={styles.diplomaButton}
                onPress={openWhatsAppDiploma}
              >
                <Ionicons name="logo-whatsapp" size={20} color={COLORS.secondary} />
                <Text style={styles.diplomaButtonText}>Je veux un diplôme</Text>
              </TouchableOpacity>
            </View>
          </LinearGradient>
        </Card>

        {/* My Current Packs */}
        {myPacks.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Mes formations en cours</Text>
              <TouchableOpacity onPress={() => navigation.navigate('MyPacks')}>
                <Text style={styles.seeAll}>Voir tout</Text>
              </TouchableOpacity>
            </View>
            {myPacks.slice(0, 2).map((userPack) =>
              userPack.pack ? (
                <PackCard
                  key={userPack.id}
                  pack={userPack.pack}
                  isPurchased
                  progression={userPack.progression}
                  onPress={() =>
                    navigation.navigate('PackModules', {
                      packId: userPack.pack?.id,
                    })
                  }
                />
              ) : null
            )}
          </View>
        )}

        {/* Recommended Packs */}
        {recommendedPacks.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Formations recommandées</Text>
              <TouchableOpacity onPress={() => navigation.navigate('Packs')}>
                <Text style={styles.seeAll}>Voir tout</Text>
              </TouchableOpacity>
            </View>
            {recommendedPacks.slice(0, 2).map((pack) => (
              <PackCard
                key={pack.id}
                pack={pack}
                onPress={() => navigation.navigate('PackDetails', { packId: pack.id })}
              />
            ))}
          </View>
        )}

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Actions rapides</Text>
          <View style={styles.quickActions}>
            <TouchableOpacity
              style={styles.quickAction}
              onPress={() => navigation.navigate('Jobs')}
            >
              <View style={[styles.quickActionIcon, { backgroundColor: `${COLORS.info}15` }]}>
                <Ionicons name="briefcase" size={24} color={COLORS.info} />
              </View>
              <Text style={styles.quickActionText}>Emplois</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.quickAction}
              onPress={() => navigation.navigate('Contests')}
            >
              <View style={[styles.quickActionIcon, { backgroundColor: `${COLORS.warning}15` }]}>
                <Ionicons name="trophy" size={24} color={COLORS.warning} />
              </View>
              <Text style={styles.quickActionText}>Concours</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.quickAction}
              onPress={() => navigation.navigate('FAQ')}
            >
              <View style={[styles.quickActionIcon, { backgroundColor: `${COLORS.secondary}15` }]}>
                <Ionicons name="help-circle" size={24} color={COLORS.secondary} />
              </View>
              <Text style={styles.quickActionText}>FAQ</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.quickAction}
              onPress={() => navigation.navigate('Transactions')}
            >
              <View style={[styles.quickActionIcon, { backgroundColor: `${COLORS.primary}15` }]}>
                <Ionicons name="receipt" size={24} color={COLORS.primary} />
              </View>
              <Text style={styles.quickActionText}>Historique</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Powered By */}
        <TouchableOpacity
          style={styles.poweredBy}
          onPress={() => Linking.openURL('https://techforgesolution237.site')}
        >
          <Text style={styles.poweredByText}>Powered by </Text>
          <Text style={styles.poweredByBrand}>TFS237</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    paddingTop: 50,
    paddingBottom: 80,
    paddingHorizontal: SPACING.lg,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  greetingContainer: {
    flex: 1,
  },
  greeting: {
    fontSize: FONTS.sizes.md,
    color: 'rgba(255,255,255,0.8)',
  },
  userName: {
    fontSize: FONTS.sizes.xxl,
    fontWeight: 'bold',
    color: COLORS.white,
  },
  profileButton: {
    marginLeft: SPACING.md,
  },
  content: {
    flex: 1,
    marginTop: -60,
  },
  balanceContainer: {
    marginBottom: SPACING.xl,
  },
  statsContainer: {
    flexDirection: 'row',
    gap: SPACING.md,
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.xl,
  },
  referralCard: {
    marginHorizontal: SPACING.lg,
    marginBottom: SPACING.xl,
  },
  referralHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  referralTitle: {
    fontSize: FONTS.sizes.lg,
    fontWeight: '600',
    color: COLORS.black,
    marginLeft: SPACING.sm,
  },
  referralCodeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.gray100,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
  },
  referralCode: {
    flex: 1,
    fontSize: FONTS.sizes.xxl,
    fontWeight: 'bold',
    color: COLORS.primary,
    letterSpacing: 2,
  },
  shareButton: {
    padding: SPACING.sm,
  },
  referralHint: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.gray500,
    marginTop: SPACING.sm,
    marginBottom: SPACING.md,
  },
  shareFullButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primary,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    borderRadius: RADIUS.lg,
    gap: SPACING.xs,
  },
  shareFullButtonText: {
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
    color: COLORS.white,
  },
  diplomaCard: {
    marginHorizontal: SPACING.lg,
    marginBottom: SPACING.xl,
    padding: 0,
    overflow: 'hidden',
  },
  diplomaGradient: {
    flexDirection: 'row',
    padding: SPACING.lg,
  },
  diplomaIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  diplomaContent: {
    flex: 1,
  },
  diplomaTitle: {
    fontSize: FONTS.sizes.lg,
    fontWeight: 'bold',
    color: COLORS.white,
    marginBottom: SPACING.xs,
  },
  diplomaText: {
    fontSize: FONTS.sizes.sm,
    color: 'rgba(255,255,255,0.9)',
    lineHeight: 18,
    marginBottom: SPACING.md,
  },
  diplomaButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    borderRadius: RADIUS.full,
    alignSelf: 'flex-start',
  },
  diplomaButtonText: {
    fontSize: FONTS.sizes.sm,
    fontWeight: '600',
    color: COLORS.secondary,
    marginLeft: SPACING.xs,
  },
  section: {
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.xl,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  sectionTitle: {
    fontSize: FONTS.sizes.xl,
    fontWeight: 'bold',
    color: COLORS.black,
  },
  seeAll: {
    fontSize: FONTS.sizes.md,
    color: COLORS.primary,
    fontWeight: '600',
  },
  quickActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.md,
    marginTop: SPACING.md,
  },
  quickAction: {
    width: '22%',
    alignItems: 'center',
  },
  quickActionIcon: {
    width: 56,
    height: 56,
    borderRadius: RADIUS.xl,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.xs,
  },
  quickActionText: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.gray600,
    textAlign: 'center',
  },
  poweredBy: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: SPACING.xxl,
  },
  poweredByText: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.gray400,
  },
  poweredByBrand: {
    fontSize: FONTS.sizes.sm,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
});