// screens/main/DashboardScreen.tsx
import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  RefreshControl, Linking, Share, Alert, Animated,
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
import { useTrialStore } from '../../store/trialStore';
import { TrialBanner } from '../../components/TrialBanner';
import { ActivateAccountModal } from '../../components/ActivateAccountModal';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

interface DashboardScreenProps {
  navigation: any;
  onActivatePress?: () => void;
}

const MOTIVATIONAL_QUOTES = [
  { text: "Un voyage de mille lieues commence toujours par un premier pas", author: "Lao Tseu" },
  { text: "L'excellence n'est pas une destination, c'est un voyage continu", author: "Brian Tracy" },
  { text: "Le succès, c'est tomber sept fois et se relever huit", author: "Proverbe japonais" },
  { text: "La seule limite à notre épanouissement sera notre doute", author: "Franklin D. Roosevelt" },
  { text: "N'ayez pas peur d'échouer, ayez peur de ne pas essayer", author: "Roy T. Bennett" },
  { text: "L'échec est le fondement de la réussite", author: "Lao Tseu" },
  { text: "Le génie, c'est 1% d'inspiration et 99% de transpiration", author: "Thomas Edison" },
  { text: "Le succès n'est pas final, l'échec n'est pas fatal : c'est le courage de continuer qui compte", author: "Winston Churchill" },
  { text: "L'éducation est l'arme la plus puissante pour changer le monde", author: "Nelson Mandela" },
  { text: "La discipline est le pont entre les objectifs et l'accomplissement", author: "Jim Rohn" },
];

export const DashboardScreen: React.FC<DashboardScreenProps> = ({ navigation, onActivatePress }) => {
  const { user, refreshProfile }                                           = useAuthStore();
  const { soldeFcfa, formations, totalFormations, fetchBalance } = useWalletStore();
  const { myPacks, recommendedPacks, fetchMyPacks, fetchRecommendedPacks } = useCourseStore();
  const { directFilleuls, fetchStats, myCode, referralLink, shareMessage, fetchMyCode } = useReferralStore();
  const { accountActivated, trialExpired, syncWithServer }                 = useTrialStore();

  const [showActivateModal, setShowActivateModal] = useState(false);
  const [refreshing, setRefreshing]               = useState(false);
  const [currentQuote, setCurrentQuote]           = useState(MOTIVATIONAL_QUOTES[0]);
  const [pulseAnim]                               = useState(new Animated.Value(1));
  const [glowAnim]                                = useState(new Animated.Value(0));

  useEffect(() => {
    loadData();

    const quoteInterval = setInterval(() => {
      setCurrentQuote(MOTIVATIONAL_QUOTES[Math.floor(Math.random() * MOTIVATIONAL_QUOTES.length)]);
    }, 10000);

    const pulseAnimation = Animated.loop(Animated.sequence([
      Animated.timing(pulseAnim, { toValue: 1.15, duration: 800, useNativeDriver: true }),
      Animated.timing(pulseAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
    ]));
    const glowAnimation = Animated.loop(Animated.sequence([
      Animated.timing(glowAnim, { toValue: 1, duration: 1000, useNativeDriver: true }),
      Animated.timing(glowAnim, { toValue: 0, duration: 1000, useNativeDriver: true }),
    ]));
    pulseAnimation.start();
    glowAnimation.start();

    const animationTimeout = setTimeout(() => {
      pulseAnimation.stop();
      glowAnimation.stop();
      Animated.timing(pulseAnim, { toValue: 1, duration: 300, useNativeDriver: true }).start();
      Animated.timing(glowAnim, { toValue: 0, duration: 300, useNativeDriver: true }).start();
    }, 10000);

    return () => {
      clearInterval(quoteInterval);
      clearTimeout(animationTimeout);
      pulseAnimation.stop();
      glowAnimation.stop();
    };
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
        syncWithServer(),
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
    Linking.openURL('https://wa.me/237659292001?text=Bonjour,%20je%20veux%20avoir%20un%20diplôme%20reconnu%20par%20le%20MINEFOP%20depuis%20Elite2.0');
  };

  const openWhatsAppScholarship = () => {
    Linking.openURL('https://wa.me/237659292001?text=Bonjour,%20je%20souhaite%20obtenir%20une%20bourse%20de%20formation%20depuis%20Elite2.0');
  };

  const handleCopyReferralLink = async () => {
    const link = referralLink || myCode;
    await Clipboard.setStringAsync(link);
    Alert.alert('Copié !', 'Lien de parrainage copié dans le presse-papiers');
  };

  const handleShareReferralCode = async () => {
    try {
      const message = shareMessage || `Inscrit toi a Elite 2.0 et beneficie jusqu'a 3 Millions de subvention a la fin de ta formation ${referralLink}`;
      await Share.share({ message });
    } catch (error) {
      console.log('Error sharing:', error);
    }
  };

  const handleOpenActivate = () => {
    if (onActivatePress) onActivatePress();
    else setShowActivateModal(true);
  };

  const glowOpacity = glowAnim.interpolate({ inputRange: [0, 1], outputRange: [0, 0.6] });

  // Calcul progression global des formations
  const avgProgression = formations.length > 0
    ? Math.round(formations.reduce((s, f) => s + f.progression, 0) / formations.length)
    : 0;

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.container}>
        <ScrollView
          style={styles.scrollView}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        >
          {/* ── Header ──────────────────────────────────────── */}
          <LinearGradient colors={[COLORS.primary, COLORS.primaryLight]} style={styles.header}>
            <View style={styles.headerTop}>
              <View style={styles.greetingContainer}>
                <Text style={styles.greeting}>Bienvenue,</Text>
                <Text style={styles.userName}>{user?.prenom} {user?.nom}</Text>
              </View>
              <TouchableOpacity style={styles.profileButton} onPress={() => navigation.navigate('Profile')} activeOpacity={0.7}>
                <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
                  <Animated.View style={[styles.profileGlow, { opacity: glowOpacity }]} />
                  <Ionicons name="person-circle" size={40} color={COLORS.white} />
                </Animated.View>
              </TouchableOpacity>
            </View>
            <View style={styles.quoteContainer}>
              <Ionicons name="chatbox-outline" size={16} color="rgba(255,255,255,0.6)" style={styles.quoteIcon} />
              <View style={styles.quoteContent}>
                <Text style={styles.quoteText}>"{currentQuote.text}"</Text>
                <Text style={styles.quoteAuthor}>— {currentQuote.author}</Text>
              </View>
            </View>
          </LinearGradient>

          <View style={styles.content}>

            {/* TrialBanner */}
            {!accountActivated && <TrialBanner onActivatePress={handleOpenActivate} />}

            {/* ── NOUVEAU BALANCE CARD (Formations) ───────────── */}
            <BalanceCard
  soldeFcfa={soldeFcfa}
  formations={formations}
  totalFormations={totalFormations}
  onDeposit={() => navigation.navigate('Deposit')}
  onViewFormations={() => navigation.navigate('Packs')}
/>

            {/* ── Progression formations ──────────────────────── */}
            <Card style={styles.progressCard}>
              <View style={styles.progressHeader}>
                <Ionicons name="school" size={22} color={COLORS.primary} />
                <Text style={styles.progressTitle}>Mes formations</Text>
                <Text style={styles.progressCount}>{totalFormations}</Text>
              </View>
              {formations.length > 0 ? (
                formations.map((f) => (
                  <View key={f.pack_id} style={styles.formationProgress}>
                    <Text style={styles.formationName} numberOfLines={1}>{f.pack_nom}</Text>
                    <View style={styles.progressBarRow}>
                      <View style={styles.progressBarBg}>
                        <View style={[styles.progressBarFill, { width: `${f.progression}%` }]} />
                      </View>
                      <Text style={styles.progressPercent}>{f.progression}%</Text>
                    </View>
                  </View>
                ))
              ) : (
                <TouchableOpacity onPress={() => navigation.navigate('Packs')} style={styles.noFormationBtn}>
                  <Text style={styles.noFormationText}>Acheter ma première formation</Text>
                  <Ionicons name="arrow-forward" size={16} color={COLORS.primary} />
                </TouchableOpacity>
              )}
            </Card>

            {/* Quick Stats */}
            <View style={styles.statsContainer}>
              <StatCard title="Mes Formations" value={totalFormations} icon="book" color={COLORS.primary} onPress={() => navigation.navigate('MyPacks')} />
              <StatCard title="Filleuls" value={directFilleuls ?? 0} icon="people" color={COLORS.secondary} onPress={() => navigation.navigate('Referral')} />
            </View>

            {/* Scholarship Section */}
            <Card style={styles.scholarshipCard}>
              <LinearGradient colors={['#FF6B35', '#F7931E']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.scholarshipGradient}>
                <View style={styles.scholarshipIcon}><Ionicons name="school" size={32} color={COLORS.white} /></View>
                <View style={styles.scholarshipContent}>
                  <Text style={styles.scholarshipTitle}>Obtenir une bourse</Text>
                  <Text style={styles.scholarshipText}>Bénéficiez d'une réduction considérable sur les frais de formations</Text>
                  <TouchableOpacity style={styles.scholarshipButton} onPress={openWhatsAppScholarship}>
                    <Ionicons name="logo-whatsapp" size={20} color="#FF6B35" />
                    <Text style={styles.scholarshipButtonText}>Demander une bourse</Text>
                  </TouchableOpacity>
                </View>
              </LinearGradient>
            </Card>

            {/* ── Parrainage ─────────────────────────────────── */}
            <Card style={styles.referralCard}>
              <View style={styles.referralHeader}>
                <Ionicons name="share-social" size={24} color={COLORS.primary} />
                <Text style={styles.referralTitle}>Mon parrainage</Text>
              </View>
              <Text style={styles.referralSubtitle}>Gagnez jusqu'à 3 000 000 FCFA</Text>
              <View style={styles.referralCodeContainer}>
                <Text style={styles.referralCode}>{myCode || user?.referral_code}</Text>
                <TouchableOpacity style={styles.shareButton} onPress={handleCopyReferralLink}>
                  <Ionicons name="copy-outline" size={20} color={COLORS.primary} />
                </TouchableOpacity>
              </View>
              <Text style={styles.referralHint} numberOfLines={2}>
                {shareMessage || `Inscrit toi a Elite 2.0 et beneficie jusqu'a 3 Millions de subvention à la fin de ta formation`}
              </Text>
              <View style={styles.referralActions}>
                <TouchableOpacity style={styles.shareFullButton} onPress={handleShareReferralCode}>
                  <Ionicons name="share-outline" size={18} color={COLORS.white} />
                  <Text style={styles.shareFullButtonText}>Partager</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.referralDetailsBtn} onPress={() => navigation.navigate('Referral')}>
                  <Text style={styles.referralDetailsBtnText}>Gérer</Text>
                  <Ionicons name="arrow-forward" size={16} color={COLORS.primary} />
                </TouchableOpacity>
              </View>
            </Card>

            {/* Diploma Section */}
            <Card style={styles.diplomaCard}>
              <LinearGradient colors={[COLORS.secondary, COLORS.secondaryLight]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.diplomaGradient}>
                <View style={styles.diplomaIcon}><Ionicons name="ribbon" size={32} color={COLORS.white} /></View>
                <View style={styles.diplomaContent}>
                  <Text style={styles.diplomaTitle}>Diplôme reconnu par le MINEFOP</Text>
                  <Text style={styles.diplomaText}>Nos formations vous préparent à obtenir des diplômes professionnels reconnus nationalement.</Text>
                  <TouchableOpacity style={styles.diplomaButton} onPress={openWhatsAppDiploma}>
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
                      onPress={() => navigation.navigate('PackModules', { packId: userPack.pack?.id })}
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
                  <PackCard key={pack.id} pack={pack} onPress={() => navigation.navigate('PackDetails', { packId: pack.id })} />
                ))}
              </View>
            )}

            {/* Hub Communautaire */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Hub Communautaire</Text>
              <View style={styles.quickActions}>
                {[
                  { label: 'Emplois&Concours', icon: 'briefcase', color: COLORS.info, screen: 'Jobs' },
                  { label: 'Financement', icon: 'cash-outline', color: COLORS.warning, screen: 'Contests' },
                  { label: 'FAQ', icon: 'help-circle', color: COLORS.secondary, screen: 'FAQ' },
                  { label: 'Forum & Chat', icon: 'chatbubbles', color: COLORS.primary, screen: 'Library' },
                ].map((item) => (
                  <TouchableOpacity key={item.screen} style={styles.quickAction} onPress={() => navigation.navigate(item.screen)}>
                    <View style={[styles.quickActionIcon, { backgroundColor: `${item.color}15` }]}>
                      <Ionicons name={item.icon as any} size={24} color={item.color} />
                    </View>
                    <Text style={styles.quickActionText}>{item.label}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>


            <TouchableOpacity style={styles.poweredBy} onPress={() => Linking.openURL('https://cfpamnetwork.net/')}>
              <Text style={styles.poweredByText}>Propriété du </Text>
              <Text style={styles.poweredByBrand}>CFPAM GROUP</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.poweredBy} onPress={() => Linking.openURL('https://tfs237.com')}>
              <Text style={styles.poweredByText}>Développé par </Text>
              <Text style={styles.poweredByBrand}>TFS237</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>

        {!onActivatePress && (
          <ActivateAccountModal
            visible={showActivateModal}
            dismissable={!trialExpired}
            onClose={() => setShowActivateModal(false)}
            onActivated={async () => { setShowActivateModal(false); await loadData(); }}
            navigation={navigation}
          />
        )}
      </SafeAreaView>
    </SafeAreaProvider>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  scrollView: { flex: 1 },
  header: { paddingTop: SPACING.lg, paddingBottom: SPACING.xl, paddingHorizontal: SPACING.lg },
  headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.md },
  greetingContainer: { flex: 1 },
  greeting: { fontSize: FONTS.sizes.md, color: 'rgba(255,255,255,0.8)' },
  userName: { fontSize: FONTS.sizes.xxl, fontWeight: 'bold', color: COLORS.white },
  profileButton: { marginLeft: SPACING.md, position: 'relative' },
  profileGlow: { position: 'absolute', top: -8, left: -8, right: -8, bottom: -8, borderRadius: 30, backgroundColor: COLORS.white },
  quoteContainer: { flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: RADIUS.lg, padding: SPACING.md, marginTop: SPACING.sm, borderLeftWidth: 3, borderLeftColor: 'rgba(255,255,255,0.3)' },
  quoteIcon: { marginRight: SPACING.xs, marginTop: 2 },
  quoteContent: { flex: 1 },
  quoteText: { fontSize: FONTS.sizes.sm, color: COLORS.white, fontStyle: 'italic', lineHeight: 18, marginBottom: SPACING.xs },
  quoteAuthor: { fontSize: FONTS.sizes.xs, color: 'rgba(255,255,255,0.7)', fontWeight: '600' },
  content: { paddingTop: SPACING.md },

  // Progress card
  progressCard: { marginHorizontal: SPACING.lg, marginBottom: SPACING.lg },
  progressHeader: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, marginBottom: SPACING.md },
  progressTitle: { flex: 1, fontSize: FONTS.sizes.lg, fontWeight: 'bold', color: COLORS.black },
  progressCount: { fontSize: FONTS.sizes.xl, fontWeight: 'bold', color: COLORS.primary },
  formationProgress: { marginBottom: SPACING.sm },
  formationName: { fontSize: FONTS.sizes.sm, color: COLORS.gray700, marginBottom: 4, fontWeight: '500' },
  progressBarRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm },
  progressBarBg: { flex: 1, height: 8, backgroundColor: COLORS.gray100, borderRadius: 4, overflow: 'hidden' },
  progressBarFill: { height: '100%', backgroundColor: COLORS.primary, borderRadius: 4 },
  progressPercent: { fontSize: FONTS.sizes.xs, fontWeight: 'bold', color: COLORS.primary, width: 32, textAlign: 'right' },
  noFormationBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: SPACING.sm, paddingVertical: SPACING.sm },
  noFormationText: { fontSize: FONTS.sizes.md, color: COLORS.primary, fontWeight: '600' },

  statsContainer: { flexDirection: 'row', gap: SPACING.md, paddingHorizontal: SPACING.lg, marginBottom: SPACING.xl },

  scholarshipCard: { marginHorizontal: SPACING.lg, marginBottom: SPACING.xl, padding: 0, overflow: 'hidden' },
  scholarshipGradient: { flexDirection: 'row', padding: SPACING.lg },
  scholarshipIcon: { width: 60, height: 60, borderRadius: 30, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center', marginRight: SPACING.md },
  scholarshipContent: { flex: 1 },
  scholarshipTitle: { fontSize: FONTS.sizes.lg, fontWeight: 'bold', color: COLORS.white, marginBottom: SPACING.xs },
  scholarshipText: { fontSize: FONTS.sizes.sm, color: 'rgba(255,255,255,0.9)', lineHeight: 18, marginBottom: SPACING.md },
  scholarshipButton: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.white, paddingVertical: SPACING.sm, paddingHorizontal: SPACING.md, borderRadius: RADIUS.full, alignSelf: 'flex-start' },
  scholarshipButtonText: { fontSize: FONTS.sizes.sm, fontWeight: '600', color: '#FF6B35', marginLeft: SPACING.xs },

  // Referral card
  referralCard: { marginHorizontal: SPACING.lg, marginBottom: SPACING.xl },
  referralHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 2 },
  referralTitle: { fontSize: FONTS.sizes.lg, fontWeight: '600', color: COLORS.black, marginLeft: SPACING.sm },
  referralSubtitle: { fontSize: FONTS.sizes.sm, color: COLORS.success, fontWeight: '600', marginBottom: SPACING.md },
  referralCodeContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.gray100, borderRadius: RADIUS.lg, padding: SPACING.md, marginBottom: SPACING.sm },
  referralCode: { flex: 1, fontSize: FONTS.sizes.xxl, fontWeight: 'bold', color: COLORS.primary, letterSpacing: 2 },
  shareButton: { padding: SPACING.sm },
  referralHint: { fontSize: FONTS.sizes.xs, color: COLORS.gray500, marginBottom: SPACING.md, lineHeight: 16 },
  referralActions: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md },
  shareFullButton: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.primary, paddingVertical: SPACING.sm, paddingHorizontal: SPACING.md, borderRadius: RADIUS.lg, gap: SPACING.xs },
  shareFullButtonText: { fontSize: FONTS.sizes.md, fontWeight: '600', color: COLORS.white },
  referralDetailsBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingVertical: SPACING.sm, paddingHorizontal: SPACING.md, borderRadius: RADIUS.lg, borderWidth: 1.5, borderColor: COLORS.primary },
  referralDetailsBtnText: { fontSize: FONTS.sizes.md, fontWeight: '600', color: COLORS.primary },

  diplomaCard: { marginHorizontal: SPACING.lg, marginBottom: SPACING.xl, padding: 0, overflow: 'hidden' },
  diplomaGradient: { flexDirection: 'row', padding: SPACING.lg },
  diplomaIcon: { width: 60, height: 60, borderRadius: 30, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center', marginRight: SPACING.md },
  diplomaContent: { flex: 1 },
  diplomaTitle: { fontSize: FONTS.sizes.lg, fontWeight: 'bold', color: COLORS.white, marginBottom: SPACING.xs },
  diplomaText: { fontSize: FONTS.sizes.sm, color: 'rgba(255,255,255,0.9)', lineHeight: 18, marginBottom: SPACING.md },
  diplomaButton: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.white, paddingVertical: SPACING.sm, paddingHorizontal: SPACING.md, borderRadius: RADIUS.full, alignSelf: 'flex-start' },
  diplomaButtonText: { fontSize: FONTS.sizes.sm, fontWeight: '600', color: COLORS.secondary, marginLeft: SPACING.xs },

  section: { paddingHorizontal: SPACING.lg, marginBottom: SPACING.xl },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.md },
  sectionTitle: { fontSize: FONTS.sizes.xl, fontWeight: 'bold', color: COLORS.black },
  seeAll: { fontSize: FONTS.sizes.md, color: COLORS.primary, fontWeight: '600' },
  quickActions: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.md, marginTop: SPACING.md },
  quickAction: { width: '22%', alignItems: 'center' },
  quickActionIcon: { width: 56, height: 56, borderRadius: RADIUS.xl, alignItems: 'center', justifyContent: 'center', marginBottom: SPACING.xs },
  quickActionText: { fontSize: FONTS.sizes.sm, color: COLORS.gray600, textAlign: 'center' },
  poweredBy: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', paddingVertical: SPACING.xs },
  poweredByText: { fontSize: FONTS.sizes.sm, color: COLORS.gray400 },
  poweredByBrand: { fontSize: FONTS.sizes.sm, fontWeight: 'bold', color: COLORS.primary },
});