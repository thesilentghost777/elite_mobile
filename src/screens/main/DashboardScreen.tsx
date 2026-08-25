// screens/main/DashboardScreen.tsx
import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  RefreshControl, Linking, Share, Alert, Animated,
  StatusBar, Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../../constants/theme';
import { StatCard, PackCard } from '../../components';
import { useAuthStore } from '../../store/authStore';
import { useWalletStore } from '../../store/walletStore';
import { useCourseStore } from '../../store/courseStore';
import { useReferralStore } from '../../store/referralStore';
import { useTrialStore } from '../../store/trialStore';
import { TrialBanner } from '../../components/TrialBanner';
import { ActivateAccountModal } from '../../components/ActivateAccountModal';
import { FiveInstallmentsCard } from '../../components/FiveInstallmentsCard';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

const { width: W, height: H } = Dimensions.get('window');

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

// ── Silhouette Afrique (identique ProfileScreen) ────────────────────────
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

export const DashboardScreen: React.FC<DashboardScreenProps> = ({ navigation, onActivatePress }) => {
  const { user, refreshProfile }                                           = useAuthStore();
  const {
    points,
    soldeFcfa,
    equivalentFcfa,
    tauxConversion,
    installments,
    formations,
    totalFormations,
    fetchBalance,
    fetchInstallments,
  } = useWalletStore();
  const { myPacks, recommendedPacks, fetchMyPacks, fetchRecommendedPacks } = useCourseStore();
  const { directFilleuls, fetchStats, myCode, referralLink, shareMessage, fetchMyCode } = useReferralStore();
  const { accountActivated, trialExpired, syncWithServer }                 = useTrialStore();

  const [showActivateModal, setShowActivateModal] = useState(false);
  const [refreshing, setRefreshing]               = useState(false);
  const [currentQuote, setCurrentQuote]           = useState(MOTIVATIONAL_QUOTES[0]);
  const [pulseAnim]                               = useState(new Animated.Value(1));

  useEffect(() => {
    loadData();

    const quoteInterval = setInterval(() => {
      setCurrentQuote(MOTIVATIONAL_QUOTES[Math.floor(Math.random() * MOTIVATIONAL_QUOTES.length)]);
    }, 10000);

    const pulseAnimation = Animated.loop(Animated.sequence([
      Animated.timing(pulseAnim, { toValue: 1.12, duration: 900, useNativeDriver: true }),
      Animated.timing(pulseAnim, { toValue: 1, duration: 900, useNativeDriver: true }),
    ]));
    pulseAnimation.start();

    const stopTimeout = setTimeout(() => {
      pulseAnimation.stop();
      Animated.timing(pulseAnim, { toValue: 1, duration: 300, useNativeDriver: true }).start();
    }, 10000);

    return () => {
      clearInterval(quoteInterval);
      clearTimeout(stopTimeout);
      pulseAnimation.stop();
    };
  }, []);

  const loadData = async () => {
    try {
      await Promise.all([
        fetchBalance(),
        fetchInstallments(),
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

  const avgProgression = formations.length > 0
    ? Math.round(formations.reduce((s, f) => s + f.progression, 0) / formations.length)
    : 0;

  const initials = `${user?.prenom?.charAt(0) || ''}${user?.nom?.charAt(0) || ''}`;

  const communityItems = [
    { label: 'Emplois\n& Concours', icon: 'briefcase',    color: '#1A3A8F', screen: 'Jobs' },
    { label: 'Financement',         icon: 'cash-outline',  color: '#F5A623', screen: 'Contests' },
    { label: 'FAQ',                 icon: 'help-circle',   color: '#2E6CB8', screen: 'FAQ' },
    { label: 'Forum\n& Chat',       icon: 'chatbubbles',   color: '#4A90D9', screen: 'Communauter' },
  ];

  return (
    <SafeAreaProvider>
      <StatusBar barStyle="light-content" />
      <SafeAreaView style={s.root}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#4A90D9" />}
        >
          {/* ══════════════════════════════════════════════
              HEADER — gradient bleu profond (= ProfileScreen)
          ══════════════════════════════════════════════ */}
          <LinearGradient
            colors={['#040D24', '#0A1535', '#0D2060', '#1A3A8F']}
            start={{ x: 0.5, y: 1 }}
            end={{ x: 0.5, y: 0 }}
            style={s.header}
          >
            {/* Panneaux diagonaux */}
            <View style={s.diagLeft} />
            <View style={s.diagRight} />
            {/* Halo central */}
            <View style={s.centerGlow} />

            {/* Afrique filigrane */}
            <View style={s.africaWrap} pointerEvents="none">
              {AFRICA_DOTS.map(([col, row], i) => (
                <View key={i} style={[s.africaDot, { left: col * 10 + 10, top: row * 9 }]} />
              ))}
            </View>

            {/* Top row : greeting + avatar */}
            <View style={s.headerTop}>
              <View style={{ flex: 1, zIndex: 1 }}>
                <Text style={s.greeting}>Bienvenue,</Text>
                <Text style={s.userName}>{user?.prenom} {user?.nom}</Text>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
                  {user?.ville ? (
                    <View style={s.locationRow}>
                      <Ionicons name="location-outline" size={12} color="rgba(255,255,255,0.50)" />
                      <Text style={s.locationText}>{user.ville}</Text>
                    </View>
                  ) : null}
                  {(user?.ecole_partenaire || user?.partner?.nom) ? (
                    <View style={s.schoolRow}>
                      <Ionicons name="business" size={12} color="#F5A623" />
                      <Text style={s.schoolText} numberOfLines={1}>
                        {user?.ecole_partenaire || user?.partner?.nom}
                      </Text>
                    </View>
                  ) : null}
                </View>
              </View>

              {/* Avatar animé */}
              <TouchableOpacity
                onPress={() => navigation.navigate('Profile')}
                activeOpacity={0.8}
                style={{ zIndex: 1 }}
              >
                <Animated.View style={[s.avatarRing, { transform: [{ scale: pulseAnim }] }]}>
                  <LinearGradient
                    colors={['#1A3A8F', '#2E6CB8', '#4A90D9']}
                    style={s.avatarCircle}
                  >
                    <Text style={s.avatarText}>{initials}</Text>
                  </LinearGradient>
                </Animated.View>
              </TouchableOpacity>
            </View>

            {/* Citation */}
            <View style={s.quoteBox}>
              <Ionicons name="chatbox-outline" size={14} color="rgba(255,255,255,0.45)" style={{ marginRight: 8, marginTop: 2 }} />
              <View style={{ flex: 1 }}>
                <Text style={s.quoteText} numberOfLines={2}>"{currentQuote?.text}"</Text>
                <Text style={s.quoteAuthor}>— {currentQuote?.author}</Text>
              </View>
            </View>

            {/* Points badge cliquable */}
            <TouchableOpacity
              style={s.pointsBadge}
              onPress={() => navigation.navigate('Wallet')}
              activeOpacity={0.8}
            >
              <Ionicons name="wallet-outline" size={13} color="#F59E0B" />
              <Text style={s.pointsText}>{points?.toLocaleString('fr-FR') || 0} points</Text>
              <Text style={s.pointsEquivalent}>{equivalentFcfa?.toLocaleString('fr-FR') || 0} FCFA</Text>
              <Ionicons name="chevron-forward" size={12} color="rgba(255,255,255,0.7)" />
            </TouchableOpacity>
          </LinearGradient>

          {/* ── Liseré bleu vif ── */}
          <View style={s.cardLine} />

          {/* ══════════════════════════════════════════════
              CORPS — carte blanche
          ══════════════════════════════════════════════ */}
          <View style={s.whiteCard}>

            {/* Trial Banner */}
            {!accountActivated && (
              <View style={s.trialWrap}>
                <TrialBanner onActivatePress={handleOpenActivate} />
              </View>
            )}

            {/* ── SECTION : Actions rapides Wallet & Tranches ─────── */}
            <View style={s.walletRow}>
              <TouchableOpacity style={s.walletBtn} onPress={() => navigation.navigate('Installments')} activeOpacity={0.8}>
                <LinearGradient colors={['#1E40AF', '#2E6CB8']} style={s.walletBtnGrad}>
                  <Ionicons name="layers-outline" size={20} color="#fff" />
                  <Text style={s.walletBtnText}>5 Tranches</Text>
                </LinearGradient>
              </TouchableOpacity>
              <TouchableOpacity style={s.walletBtn} onPress={() => navigation.navigate('Deposit')} activeOpacity={0.8}>
                <LinearGradient colors={['#0D2060', '#1A3A8F']} style={s.walletBtnGrad}>
                  <Ionicons name="add-circle-outline" size={20} color="#fff" />
                  <Text style={s.walletBtnText}>Dépôt</Text>
                </LinearGradient>
              </TouchableOpacity>
              <TouchableOpacity style={s.walletBtn} onPress={() => navigation.navigate('Packs')} activeOpacity={0.8}>
                <LinearGradient colors={['#1A3A8F', '#2E6CB8']} style={s.walletBtnGrad}>
                  <Ionicons name="school-outline" size={20} color="#fff" />
                  <Text style={s.walletBtnText}>Formations</Text>
                </LinearGradient>
              </TouchableOpacity>
              <TouchableOpacity style={s.walletBtn} onPress={() => navigation.navigate('Referral')} activeOpacity={0.8}>
                <LinearGradient colors={['#2E6CB8', '#4A90D9']} style={s.walletBtnGrad}>
                  <Ionicons name="people-outline" size={20} color="#fff" />
                  <Text style={s.walletBtnText}>Parrainage</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>

            {/* ── SECTION : Échéancier 5 Tranches Widget ─────── */}
            <View style={{ paddingHorizontal: 16, marginBottom: 12 }}>
              <FiveInstallmentsCard
                installments={installments}
                points={points}
                soldeFcfa={soldeFcfa}
                tauxConversion={tauxConversion}
                onNavigateDeposit={() => navigation.navigate('Deposit')}
                onNavigateInstallments={() => navigation.navigate('Installments')}
              />
            </View>

            {/* ── SECTION : Stats ───────────────────────── */}
            <View style={s.statsRow}>
              <TouchableOpacity style={s.statBox} onPress={() => navigation.navigate('MyPacks')} activeOpacity={0.8}>
                <View style={[s.statIconBox, { backgroundColor: 'rgba(26,58,143,0.10)' }]}>
                  <Ionicons name="book" size={20} color="#1A3A8F" />
                </View>
                <Text style={s.statValue}>{totalFormations}</Text>
                <Text style={s.statLabel}>Formations</Text>
              </TouchableOpacity>

              <View style={s.statDivider} />

              <TouchableOpacity style={s.statBox} onPress={() => navigation.navigate('Referral')} activeOpacity={0.8}>
                <View style={[s.statIconBox, { backgroundColor: 'rgba(245,166,35,0.12)' }]}>
                  <Ionicons name="people" size={20} color="#F5A623" />
                </View>
                <Text style={s.statValue}>{directFilleuls ?? 0}</Text>
                <Text style={s.statLabel}>Filleuls</Text>
              </TouchableOpacity>

              <View style={s.statDivider} />

              <TouchableOpacity style={s.statBox} onPress={() => navigation.navigate('Wallet')} activeOpacity={0.8}>
                <View style={[s.statIconBox, { backgroundColor: 'rgba(46,108,184,0.10)' }]}>
                  <Ionicons name="wallet" size={20} color="#2E6CB8" />
                </View>
                <Text style={[s.statValue, { fontSize: 14 }]}>{points?.toLocaleString('fr-FR') || 0}</Text>
                <Text style={s.statLabel}>points</Text>
              </TouchableOpacity>
            </View>

            <View style={s.sep} />

            {/* ── SECTION : Progression formations ─────── */}
            <View style={s.section}>
              <View style={s.sectionHeader}>
                <View style={s.sectionIconBox}>
                  <Ionicons name="school" size={16} color="#1A3A8F" />
                </View>
                <Text style={s.sectionTitle}>Mes formations</Text>
                <TouchableOpacity onPress={() => navigation.navigate('MyPacks')}>
                  <Text style={s.seeAll}>Voir tout</Text>
                </TouchableOpacity>
              </View>

              {formations.length > 0 ? (
                formations.map((f) => (
                  <View key={f.pack_id} style={s.formationRow}>
                    <View style={s.formationMeta}>
                      <Text style={s.formationName} numberOfLines={1}>{f.pack_nom}</Text>
                      <Text style={s.formationPercent}>{f.progression}%</Text>
                    </View>
                    <View style={s.progressBg}>
                      <LinearGradient
                        colors={['#1A3A8F', '#4A90D9']}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                        style={[s.progressFill, { width: `${f.progression}%` }]}
                      />
                    </View>
                  </View>
                ))
              ) : (
                <TouchableOpacity style={s.emptyFormationBtn} onPress={() => navigation.navigate('Packs')} activeOpacity={0.8}>
                  <Ionicons name="add-circle-outline" size={20} color="#1A3A8F" />
                  <Text style={s.emptyFormationText}>Acheter ma première formation</Text>
                  <Ionicons name="arrow-forward" size={16} color="#1A3A8F" />
                </TouchableOpacity>
              )}
            </View>

            <View style={s.sep} />

            {/* ── SECTION : Parrainage ──────────────────── */}
            <View style={s.section}>
              <View style={s.sectionHeader}>
                <View style={[s.sectionIconBox, { backgroundColor: 'rgba(245,166,35,0.12)' }]}>
                  <Ionicons name="share-social" size={16} color="#F5A623" />
                </View>
                <Text style={s.sectionTitle}>Mon parrainage</Text>
              </View>

              <Text style={s.referralEarn}>Gagnez jusqu'à 3 000 000 FCFA</Text>

              {/* Code */}
              <View style={s.codeBox}>
                <Text style={s.codeValue}>{myCode || user?.referral_code}</Text>
                <TouchableOpacity onPress={handleCopyReferralLink} style={s.copyBtn} activeOpacity={0.7}>
                  <Ionicons name="copy-outline" size={18} color="#1A3A8F" />
                </TouchableOpacity>
              </View>

              <Text style={s.referralHint} numberOfLines={2}>
                {shareMessage || `Inscrit toi à Elite 2.0 et bénéficie jusqu'à 3 Millions de subvention à la fin de ta formation`}
              </Text>

              <View style={s.referralActions}>
                <TouchableOpacity style={s.shareBtn} onPress={handleShareReferralCode} activeOpacity={0.8}>
                  <LinearGradient colors={['#1A3A8F', '#2E6CB8']} style={s.shareBtnGrad}>
                    <Ionicons name="share-outline" size={16} color="#fff" />
                    <Text style={s.shareBtnText}>Partager</Text>
                  </LinearGradient>
                </TouchableOpacity>
                <TouchableOpacity style={s.manageBtn} onPress={() => navigation.navigate('Referral')} activeOpacity={0.8}>
                  <Text style={s.manageBtnText}>Gérer</Text>
                  <Ionicons name="arrow-forward" size={15} color="#1A3A8F" />
                </TouchableOpacity>
              </View>
            </View>

            <View style={s.sep} />

            {/* ── SECTION : Bourse ──────────────────────── */}
            <View style={s.section}>
              <TouchableOpacity onPress={openWhatsAppScholarship} activeOpacity={0.85}>
                <LinearGradient
                  colors={['#FF6B35', '#F7931E']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={s.promoCard}
                >
                  <View style={s.promoIconCircle}>
                    <Ionicons name="school" size={28} color="#fff" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={s.promoTitle}>Obtenir une bourse</Text>
                    <Text style={s.promoText}>Bénéficiez d'une réduction considérable sur vos formations</Text>
                    <View style={s.promoTag}>
                      <Ionicons name="logo-whatsapp" size={14} color="#FF6B35" />
                      <Text style={s.promoTagText}>Demander via WhatsApp</Text>
                    </View>
                  </View>
                </LinearGradient>
              </TouchableOpacity>
            </View>

            {/* ── SECTION : Diplôme ─────────────────────── */}
            <View style={s.section}>
              <TouchableOpacity onPress={openWhatsAppDiploma} activeOpacity={0.85}>
                <LinearGradient
                  colors={['#1A3A8F', '#4A90D9']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={s.promoCard}
                >
                  <View style={s.promoIconCircle}>
                    <Ionicons name="ribbon" size={28} color="#fff" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={s.promoTitle}>Diplôme reconnu MINEFOP</Text>
                    <Text style={s.promoText}>Des diplômes professionnels reconnus nationalement</Text>
                    <View style={[s.promoTag, { backgroundColor: '#fff' }]}>
                      <Ionicons name="logo-whatsapp" size={14} color="#1A3A8F" />
                      <Text style={[s.promoTagText, { color: '#1A3A8F' }]}>Je veux un diplôme</Text>
                    </View>
                  </View>
                </LinearGradient>
              </TouchableOpacity>
            </View>

            <View style={s.sep} />

            {/* ── SECTION : Mes packs en cours ─────────── */}
            {myPacks.length > 0 && (
              <View style={s.section}>
                <View style={s.sectionHeader}>
                  <View style={s.sectionIconBox}>
                    <Ionicons name="play-circle" size={16} color="#1A3A8F" />
                  </View>
                  <Text style={s.sectionTitle}>Mes formations en cours</Text>
                  <TouchableOpacity onPress={() => navigation.navigate('MyPacks')}>
                    <Text style={s.seeAll}>Voir tout</Text>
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

            {/* ── SECTION : Formations recommandées ─────── */}
            {recommendedPacks.length > 0 && (
              <View style={s.section}>
                <View style={s.sectionHeader}>
                  <View style={[s.sectionIconBox, { backgroundColor: 'rgba(245,166,35,0.12)' }]}>
                    <Ionicons name="star" size={16} color="#F5A623" />
                  </View>
                  <Text style={s.sectionTitle}>Formations recommandées</Text>
                  <TouchableOpacity onPress={() => navigation.navigate('Packs')}>
                    <Text style={s.seeAll}>Voir tout</Text>
                  </TouchableOpacity>
                </View>
                {recommendedPacks.slice(0, 2).map((pack) => (
                  <PackCard key={pack.id} pack={pack} onPress={() => navigation.navigate('PackDetails', { packId: pack.id })} />
                ))}
              </View>
            )}

            <View style={s.sep} />

            {/* ── SECTION : Hub Communautaire ───────────── */}
            <View style={s.section}>
              <View style={s.sectionHeader}>
                <View style={[s.sectionIconBox, { backgroundColor: 'rgba(74,144,217,0.12)' }]}>
                  <Ionicons name="globe-outline" size={16} color="#4A90D9" />
                </View>
                <Text style={s.sectionTitle}>Hub Communautaire</Text>
              </View>

              <View style={s.communityGrid}>
                {communityItems.map((item) => (
                  <TouchableOpacity
                    key={item.screen}
                    style={s.communityItem}
                    onPress={() => navigation.navigate(item.screen)}
                    activeOpacity={0.75}
                  >
                    <View style={[s.communityIconBox, { backgroundColor: `${item.color}15` }]}>
                      <Ionicons name={item.icon as any} size={24} color={item.color} />
                    </View>
                    <Text style={s.communityLabel}>{item.label}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* ── Footer ───────────────────────────────── */}
            <View style={s.sep} />
            <TouchableOpacity style={s.poweredBy} onPress={() => Linking.openURL('https://cfpamnetwork.net/')}>
              <Text style={s.poweredByText}>Propriété du </Text>
              <Text style={s.poweredByBrand}>CFPAM GROUP</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[s.poweredBy, { paddingBottom: 32 }]} onPress={() => Linking.openURL('https://tfs237.com')}>
              <Text style={s.poweredByText}>Développé par </Text>
              <Text style={s.poweredByBrand}>TFS237</Text>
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

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#040D24' },

  /* ── Header ── */
  header: {
    paddingTop: 10,
    paddingBottom: 20,
    paddingHorizontal: 22,
    position: 'relative',
    overflow: 'hidden',
  },
  diagLeft: {
    position: 'absolute', top: 0, left: -80,
    width: W * 0.55, height: H * 0.40,
    backgroundColor: 'rgba(46,108,184,0.12)',
    transform: [{ skewX: '18deg' }], zIndex: 0,
  },
  diagRight: {
    position: 'absolute', top: 0, right: -80,
    width: W * 0.55, height: H * 0.40,
    backgroundColor: 'rgba(46,108,184,0.12)',
    transform: [{ skewX: '-18deg' }], zIndex: 0,
  },
  centerGlow: {
    position: 'absolute', top: H * 0.02, left: W / 2 - 100,
    width: 200, height: 200, borderRadius: 100,
    backgroundColor: 'rgba(74,144,217,0.07)', zIndex: 0,
  },
  africaWrap: {
    position: 'absolute', bottom: 16, right: 20,
    width: 100, height: 100, opacity: 0.07, zIndex: 0,
  },
  africaDot: {
    position: 'absolute', width: 4, height: 4,
    borderRadius: 2, backgroundColor: '#FFFFFF',
  },

  /* Header top */
  headerTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 16,
    zIndex: 1,
  },
  greeting: {
    fontSize: 13,
    fontWeight: '500',
    color: 'rgba(255,255,255,0.50)',
    marginBottom: 2,
  },
  userName: {
    fontSize: 22,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.3,
    marginBottom: 4,
  },
  locationRow: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
  },
  locationText: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.45)',
  },
  schoolRow: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: 'rgba(245,166,35,0.15)',
    paddingHorizontal: 8, paddingVertical: 2,
    borderRadius: 8,
  },
  schoolText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#F5A623',
  },

  /* Avatar */
  avatarRing: {
    width: 64, height: 64, borderRadius: 32,
    backgroundColor: 'rgba(255,255,255,0.09)',
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.14)',
    marginLeft: 12,
  },
  avatarCircle: {
    width: 52, height: 52, borderRadius: 26,
    alignItems: 'center', justifyContent: 'center',
  },
  avatarText: {
    fontSize: 20, fontWeight: '800', color: '#FFFFFF',
  },

  /* Quote */
  quoteBox: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 12, padding: 12,
    borderLeftWidth: 3, borderLeftColor: 'rgba(74,144,217,0.6)',
    marginBottom: 14, zIndex: 1,
  },
  quoteText: {
    fontSize: 12, color: '#FFFFFF',
    fontStyle: 'italic', lineHeight: 17,
    marginBottom: 4,
  },
  quoteAuthor: {
    fontSize: 11, fontWeight: '700',
    color: 'rgba(255,255,255,0.55)',
  },

  /* Points badge */
  pointsBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: 'rgba(245,166,35,0.15)',
    borderWidth: 1, borderColor: 'rgba(245,166,35,0.30)',
    borderRadius: 16, paddingHorizontal: 14, paddingVertical: 6,
    alignSelf: 'flex-start', zIndex: 1,
  },
  pointsText: {
    fontSize: 13, fontWeight: '700', color: '#F5A623',
  },
  pointsEquivalent: {
    fontSize: 10, color: 'rgba(255,255,255,0.65)',
  },

  /* Liseré */
  cardLine: {
    height: 3, backgroundColor: '#2E6CB8',
  },

  /* Carte blanche */
  whiteCard: {
    flex: 1, backgroundColor: '#FFFFFF',
    paddingTop: 8,
  },
  trialWrap: {
    paddingHorizontal: 16, paddingTop: 8,
  },

  /* Wallet row */
  walletRow: {
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  walletBtn: {
    flex: 1, borderRadius: 14, overflow: 'hidden',
    shadowColor: '#1A3A8F', shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.20, shadowRadius: 6, elevation: 4,
  },
  walletBtnGrad: {
    alignItems: 'center', justifyContent: 'center',
    gap: 6, paddingVertical: 14,
  },
  walletBtnText: {
    fontSize: 12, fontWeight: '700', color: '#FFFFFF',
  },

  /* Stats row */
  statsRow: {
    flexDirection: 'row',
    marginHorizontal: 16,
    marginBottom: 8,
    backgroundColor: '#F8FAFF',
    borderRadius: 16,
    borderWidth: 1, borderColor: '#D4E3F5',
    overflow: 'hidden',
  },
  statBox: {
    flex: 1, alignItems: 'center', paddingVertical: 16,
  },
  statDivider: {
    width: 1, backgroundColor: '#D4E3F5', marginVertical: 12,
  },
  statIconBox: {
    width: 36, height: 36, borderRadius: 10,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 6,
  },
  statValue: {
    fontSize: 18, fontWeight: '800', color: '#0A1535',
    marginBottom: 2,
  },
  statLabel: {
    fontSize: 11, color: '#7FA5D0', fontWeight: '600',
  },

  sep: {
    height: 1, backgroundColor: '#EBF2FF',
    marginHorizontal: 16, marginVertical: 6,
  },

  /* Section */
  section: {
    paddingHorizontal: 16, paddingVertical: 12,
  },
  sectionHeader: {
    flexDirection: 'row', alignItems: 'center',
    marginBottom: 14,
  },
  sectionIconBox: {
    width: 30, height: 30, borderRadius: 9,
    backgroundColor: 'rgba(26,58,143,0.10)',
    alignItems: 'center', justifyContent: 'center',
    marginRight: 10,
  },
  sectionTitle: {
    flex: 1, fontSize: 15, fontWeight: '800', color: '#0A1535',
  },
  seeAll: {
    fontSize: 13, fontWeight: '700', color: '#1A3A8F',
  },

  /* Formation progress */
  formationRow: {
    marginBottom: 12,
  },
  formationMeta: {
    flexDirection: 'row', justifyContent: 'space-between',
    marginBottom: 6,
  },
  formationName: {
    flex: 1, fontSize: 13, fontWeight: '600', color: '#1a1a1a',
  },
  formationPercent: {
    fontSize: 12, fontWeight: '800', color: '#1A3A8F', marginLeft: 8,
  },
  progressBg: {
    height: 7, backgroundColor: '#EBF2FF',
    borderRadius: 4, overflow: 'hidden',
  },
  progressFill: {
    height: '100%', borderRadius: 4,
  },
  emptyFormationBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 8, paddingVertical: 14,
    backgroundColor: 'rgba(26,58,143,0.06)',
    borderRadius: 12, borderWidth: 1.5,
    borderColor: 'rgba(26,58,143,0.15)',
    borderStyle: 'dashed',
  },
  emptyFormationText: {
    fontSize: 14, fontWeight: '700', color: '#1A3A8F',
  },

  /* Referral */
  referralEarn: {
    fontSize: 13, fontWeight: '700', color: '#2E6CB8',
    marginBottom: 10,
  },
  codeBox: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#F8FAFF',
    borderRadius: 14, paddingHorizontal: 16, paddingVertical: 14,
    borderWidth: 2, borderColor: '#D4E3F5',
    marginBottom: 10,
  },
  codeValue: {
    flex: 1, fontSize: 22, fontWeight: '800',
    color: '#1A3A8F', letterSpacing: 3,
  },
  copyBtn: {
    width: 36, height: 36, borderRadius: 10,
    backgroundColor: 'rgba(26,58,143,0.10)',
    alignItems: 'center', justifyContent: 'center',
  },
  referralHint: {
    fontSize: 12, color: '#7FA5D0', lineHeight: 16,
    marginBottom: 14,
  },
  referralActions: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
  },
  shareBtn: {
    flex: 1, borderRadius: 12, overflow: 'hidden',
    shadowColor: '#1A3A8F', shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25, shadowRadius: 6, elevation: 4,
  },
  shareBtnGrad: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 6, paddingVertical: 13,
  },
  shareBtnText: {
    fontSize: 14, fontWeight: '700', color: '#FFFFFF',
  },
  manageBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingVertical: 13, paddingHorizontal: 16,
    borderRadius: 12, borderWidth: 2, borderColor: '#1A3A8F',
  },
  manageBtnText: {
    fontSize: 14, fontWeight: '700', color: '#1A3A8F',
  },

  /* Promo cards */
  promoCard: {
    flexDirection: 'row', alignItems: 'center',
    borderRadius: 16, padding: 16, gap: 14,
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15, shadowRadius: 8, elevation: 5,
  },
  promoIconCircle: {
    width: 56, height: 56, borderRadius: 28,
    backgroundColor: 'rgba(255,255,255,0.20)',
    alignItems: 'center', justifyContent: 'center',
  },
  promoTitle: {
    fontSize: 15, fontWeight: '800', color: '#FFFFFF', marginBottom: 4,
  },
  promoText: {
    fontSize: 12, color: 'rgba(255,255,255,0.88)', lineHeight: 17, marginBottom: 10,
  },
  promoTag: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderRadius: 20, paddingHorizontal: 12, paddingVertical: 5,
    alignSelf: 'flex-start',
  },
  promoTagText: {
    fontSize: 12, fontWeight: '700', color: '#FF6B35',
  },

  /* Community grid */
  communityGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  communityItem: {
    width: '22%', alignItems: 'center',
  },
  communityIconBox: {
    width: 54, height: 54, borderRadius: 15,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 6,
  },
  communityLabel: {
    fontSize: 11, color: '#4A6FA8', textAlign: 'center',
    fontWeight: '600', lineHeight: 15,
  },

  /* Footer */
  poweredBy: {
    flexDirection: 'row', justifyContent: 'center', alignItems: 'center',
    paddingVertical: 8,
  },
  poweredByText: { fontSize: 12, color: '#7FA5D0' },
  poweredByBrand: { fontSize: 12, fontWeight: '800', color: '#1A3A8F' },
});