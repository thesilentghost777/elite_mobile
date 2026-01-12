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
  Animated,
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
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

interface DashboardScreenProps {
  navigation: any;
}

const MOTIVATIONAL_QUOTES = [
  { text: "Un voyage de mille lieues commence toujours par un premier pas", author: "Lao Tseu" },
  { text: "L'excellence n'est pas une destination, c'est un voyage continu", author: "Brian Tracy" },
  { text: "Le succès, c'est tomber sept fois et se relever huit", author: "Proverbe japonais" },
  { text: "La seule limite à notre épanouissement sera notre doute", author: "Franklin D. Roosevelt" },
  { text: "N'ayez pas peur d'échouer, ayez peur de ne pas essayer", author: "Roy T. Bennett" },
  { text: "L'échec est le fondement de la réussite", author: "Lao Tseu" },
  { text: "Le génie, c'est 1% d'inspiration et 99% de transpiration", author: "Thomas Edison" },
  { text: "Visez la lune. Même si vous la manquez, vous atterrirez parmi les étoiles", author: "Les Brown" },
  { text: "Le succès n'est pas final, l'échec n'est pas fatal : c'est le courage de continuer qui compte", author: "Winston Churchill" },
  { text: "Crois en toi-même et tout devient possible", author: "Proverbe" },
  { text: "La persévérance est la clé de toute réussite", author: "Charlie Chaplin" },
  { text: "Votre temps est limité, ne le gaspillez pas à vivre la vie de quelqu'un d'autre", author: "Steve Jobs" },
  { text: "L'éducation est l'arme la plus puissante pour changer le monde", author: "Nelson Mandela" },
  { text: "Ce n'est pas parce que les choses sont difficiles que nous n'osons pas, c'est parce que nous n'osons pas qu'elles sont difficiles", author: "Sénèque" },
  { text: "La discipline est le pont entre les objectifs et l'accomplissement", author: "Jim Rohn" },
  { text: "Chaque expert a d'abord été un débutant", author: "Proverbe" },
  { text: "L'avenir appartient à ceux qui croient en la beauté de leurs rêves", author: "Eleanor Roosevelt" },
  { text: "Ne limite pas tes défis, défie tes limites", author: "Jerry Dunn" },
  { text: "L'échec est simplement l'opportunité de recommencer de manière plus intelligente", author: "Henry Ford" },
  { text: "La connaissance s'acquiert par l'expérience, tout le reste n'est que de l'information", author: "Albert Einstein" }
];

export const DashboardScreen: React.FC<DashboardScreenProps> = ({ navigation }) => {
  const { user, refreshProfile } = useAuthStore();
  const { balance, equivalentFcfa, fetchBalance } = useWalletStore();
  const { myPacks, recommendedPacks, fetchMyPacks, fetchRecommendedPacks } = useCourseStore();
  const { totalFilleuls, fetchStats, myCode, shareMessage, fetchMyCode } = useReferralStore();
  const [refreshing, setRefreshing] = useState(false);
  const [currentQuote, setCurrentQuote] = useState(MOTIVATIONAL_QUOTES[0]);
  
  // Animation pour le bouton profil
  const [pulseAnim] = useState(new Animated.Value(1));
  const [glowAnim] = useState(new Animated.Value(0));

  useEffect(() => {
    loadData();
    
    // Change quote every 10 seconds
    const quoteInterval = setInterval(() => {
      setCurrentQuote(MOTIVATIONAL_QUOTES[Math.floor(Math.random() * MOTIVATIONAL_QUOTES.length)]);
    }, 10000);

    // Animation du bouton profil pendant 10 secondes
    const pulseAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.15,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
      ])
    );

    const glowAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(glowAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(glowAnim, {
          toValue: 0,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    );

    pulseAnimation.start();
    glowAnimation.start();

    // Arrêter l'animation après 10 secondes
    const animationTimeout = setTimeout(() => {
      pulseAnimation.stop();
      glowAnimation.stop();
      Animated.timing(pulseAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }).start();
      Animated.timing(glowAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start();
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

  const openWhatsAppScholarship = () => {
    const url = 'https://wa.me/237659292001?text=Bonjour,%20je%20souhaite%20obtenir%20une%20bourse%20de%20formation';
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

  const safeBalance = balance ?? 0;
  const safeEquivalentFcfa = equivalentFcfa ?? 0;

  const glowOpacity = glowAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 0.6],
  });

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.container}>
        <ScrollView
          style={styles.scrollView}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
        >
          {/* Header */}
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
                activeOpacity={0.7}
              >
                <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
                  <Animated.View style={[styles.profileGlow, { opacity: glowOpacity }]} />
                  <Ionicons name="person-circle" size={40} color={COLORS.white} />
                </Animated.View>
              </TouchableOpacity>
            </View>
            
            {/* Citation motivante */}
            <View style={styles.quoteContainer}>
              <Ionicons 
                name="chatbox-outline" 
                size={16} 
                color="rgba(255,255,255,0.6)" 
                style={styles.quoteIcon} 
              />
              <View style={styles.quoteContent}>
                <Text style={styles.quoteText}>"{currentQuote.text}"</Text>
                <Text style={styles.quoteAuthor}>— {currentQuote.author}</Text>
              </View>
            </View>
          </LinearGradient>

          <View style={styles.content}>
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

            {/* Scholarship Section - NOUVELLE SECTION */}
            <Card style={styles.scholarshipCard}>
              <LinearGradient
                colors={['#FF6B35', '#F7931E']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.scholarshipGradient}
              >
                <View style={styles.scholarshipIcon}>
                  <Ionicons name="school" size={32} color={COLORS.white} />
                </View>
                <View style={styles.scholarshipContent}>
                  <Text style={styles.scholarshipTitle}>
                    Obtenir une bourse
                  </Text>
                  <Text style={styles.scholarshipText}>
                    Bénéficiez d'une réduction considérable sur les frais de formations
                  </Text>
                  <TouchableOpacity
                    style={styles.scholarshipButton}
                    onPress={openWhatsAppScholarship}
                  >
                    <Ionicons name="logo-whatsapp" size={20} color="#FF6B35" />
                    <Text style={styles.scholarshipButtonText}>Demander une bourse</Text>
                  </TouchableOpacity>
                </View>
              </LinearGradient>
            </Card>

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

            {/* Quick Actions - Hub Communautaire */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Hub Communautaire</Text>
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
                  onPress={() => navigation.navigate('Library')}
                >
                  <View style={[styles.quickActionIcon, { backgroundColor: `${COLORS.primary}15` }]}>
                    <Ionicons name="chatbubbles" size={24} color={COLORS.primary} />
                  </View>
                  <Text style={styles.quickActionText}>Forum & Chat</Text>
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
    paddingTop: SPACING.lg,
    paddingBottom: SPACING.xl,
    paddingHorizontal: SPACING.lg,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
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
    position: 'relative',
  },
  profileGlow: {
    position: 'absolute',
    top: -8,
    left: -8,
    right: -8,
    bottom: -8,
    borderRadius: 30,
    backgroundColor: COLORS.white,
  },
  quoteContainer: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    marginTop: SPACING.sm,
    borderLeftWidth: 3,
    borderLeftColor: 'rgba(255,255,255,0.3)',
  },
  quoteIcon: {
    marginRight: SPACING.xs,
    marginTop: 2,
  },
  quoteContent: {
    flex: 1,
  },
  quoteText: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.white,
    fontStyle: 'italic',
    lineHeight: 18,
    marginBottom: SPACING.xs,
  },
  quoteAuthor: {
    fontSize: FONTS.sizes.xs,
    color: 'rgba(255,255,255,0.7)',
    fontWeight: '600',
  },
  content: {
    paddingTop: SPACING.md,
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
  scholarshipCard: {
    marginHorizontal: SPACING.lg,
    marginBottom: SPACING.xl,
    padding: 0,
    overflow: 'hidden',
  },
  scholarshipGradient: {
    flexDirection: 'row',
    padding: SPACING.lg,
  },
  scholarshipIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  scholarshipContent: {
    flex: 1,
  },
  scholarshipTitle: {
    fontSize: FONTS.sizes.lg,
    fontWeight: 'bold',
    color: COLORS.white,
    marginBottom: SPACING.xs,
  },
  scholarshipText: {
    fontSize: FONTS.sizes.sm,
    color: 'rgba(255,255,255,0.9)',
    lineHeight: 18,
    marginBottom: SPACING.md,
  },
  scholarshipButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    borderRadius: RADIUS.full,
    alignSelf: 'flex-start',
  },
  scholarshipButtonText: {
    fontSize: FONTS.sizes.sm,
    fontWeight: '600',
    color: '#FF6B35',
    marginLeft: SPACING.xs,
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