// screens/main/PackDetailsScreen.tsx
import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  ActivityIndicator, Alert, StatusBar, Dimensions, Image,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../../constants/theme';
import { AlertModal } from '../../components';
import { useCourseStore } from '../../store/courseStore';
import { useWalletStore } from '../../store/walletStore';
import { useAuthStore } from '../../store/authStore';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

const { width: W, height: H } = Dimensions.get('window');

interface PackDetailsScreenProps { navigation: any; route: any; }

const AFRICA_DOTS: [number, number][] = [
  [3,0],[4,0],[5,0],[2,1],[3,1],[4,1],[5,1],[6,1],
  [1,2],[2,2],[3,2],[4,2],[5,2],[6,2],[7,2],
  [1,3],[2,3],[3,3],[4,3],[5,3],[6,3],[7,3],
  [2,4],[3,4],[4,4],[5,4],[6,4],[7,4],
  [2,5],[3,5],[4,5],[5,5],[6,5],
  [3,6],[4,6],[5,6],[3,7],[4,7],[5,7],[4,8],[5,8],[4,9],
];

const FEATURES = [
  { icon: 'book-outline',            label: 'Accès à tous les cours du pack' },
  { icon: 'infinite',                label: 'Aucune limite de temps' },
  { icon: 'ribbon-outline',          label: 'Certificat à la fin de la formation' },
  { icon: 'headset-outline',         label: 'Support et suivi personnalisé' },
];

export const PackDetailsScreen: React.FC<PackDetailsScreenProps> = ({ navigation, route }) => {
  const { packId } = route.params;
  const { user } = useAuthStore();
  const { currentPack, isLoading, fetchPackDetails } = useCourseStore();
  const { purchasePackWithBalance, points, equivalentFcfa, fetchBalance } = useWalletStore();
  const [purchasing, setPurchasing] = useState(false);
  const [alert, setAlert] = useState<{
    visible: boolean; type: 'success' | 'error'; title: string; message: string;
  }>({ visible: false, type: 'error', title: '', message: '' });

  const isPartnerStudent = Boolean(user?.partner_id || user?.partner || user?.ecole_partenaire);
  const schoolName = user?.ecole_partenaire || user?.partner?.nom;

  useEffect(() => { fetchPackDetails(packId); fetchBalance(); }, [packId]);

  const handlePurchase = async () => {
    if (!currentPack) return;

    if (isPartnerStudent) {
      Alert.alert(
        'Accès à la formation',
        `Débloquer la formation "${currentPack.nom}" ?`,
        [
          { text: 'Annuler', style: 'cancel' },
          {
            text: 'Accéder',
            onPress: async () => {
              setPurchasing(true);
              try {
                const result = await purchasePackWithBalance(packId);
                if (result?.success) {
                  setAlert({
                    visible: true,
                    type: 'success',
                    title: 'Formation débloquée !',
                    message: result.message || 'Votre formation est maintenant accessible sans restriction.',
                  });
                } else {
                  setAlert({
                    visible: true,
                    type: 'error',
                    title: 'Erreur',
                    message: result?.message || 'Une erreur est survenue.',
                  });
                }
              } catch (error: any) {
                setAlert({
                  visible: true,
                  type: 'error',
                  title: 'Erreur',
                  message: error?.response?.data?.message || 'Impossible d\'accéder à la formation.',
                });
              } finally {
                setPurchasing(false);
              }
            },
          },
        ]
      );
      return;
    }

    const priceFcfa = Number((currentPack as any)?.prix_fcfa ?? 0);
    const fcfaPerPoint = points > 0 ? equivalentFcfa / points : 1;
    const requiredPoints = Math.ceil(priceFcfa / Math.max(1, fcfaPerPoint));
    if (points < requiredPoints) {
      setAlert({
        visible: true, type: 'error', title: 'Solde insuffisant',
        message: `Votre solde est de ${points.toLocaleString()} points. Il vous faut ${requiredPoints.toLocaleString()} points pour acheter ce pack.`,
      });
      return;
    }
    Alert.alert(
      'Confirmer l\'achat',
      `Êtes-vous sûr de vouloir acheter ce pack pour ${priceFcfa.toLocaleString()} FCFA ?`,
      [
        { text: 'Annuler', style: 'cancel' },
        { text: 'Confirmer', onPress: async () => {
          setPurchasing(true);
          try {
            const result = await purchasePackWithBalance(packId);
            if (result?.success) {
              setAlert({ visible: true, type: 'success', title: 'Achat réussi !',
                message: `Votre formation est maintenant accessible. Nouveau solde : ${result.data?.nouveau_solde?.toLocaleString() ?? ''} points.` });
            } else {
              setAlert({ visible: true, type: 'error', title: 'Échec de l\'achat',
                message: result?.message || 'Une erreur est survenue.' });
            }
          } catch (error: any) {
            setAlert({ visible: true, type: 'error', title: 'Erreur',
              message: error?.response?.data?.message || 'Impossible de finaliser l\'achat.' });
          } finally { setPurchasing(false); }
        }},
      ]
    );
  };

  if (isLoading || !currentPack) {
    return (
      <SafeAreaProvider>
        <SafeAreaView style={s.root}>
          <LinearGradient
            colors={['#040D24', '#0A1535', '#0D2060', '#1A3A8F']}
            start={{ x: 0.5, y: 1 }} end={{ x: 0.5, y: 0 }}
            style={s.header}
          >
            <TouchableOpacity style={s.backBtn} onPress={() => navigation.goBack()}>
              <View style={s.backCircle}>
                <Ionicons name="arrow-back" size={20} color="#fff" />
              </View>
            </TouchableOpacity>
          </LinearGradient>
          <View style={s.cardLine} />
          <View style={[s.whiteCard, s.loadingWrap]}>
            <ActivityIndicator size="large" color="#1A3A8F" />
            <Text style={s.loadingText}>Chargement...</Text>
          </View>
        </SafeAreaView>
      </SafeAreaProvider>
    );
  }

  const priceFcfa = Number((currentPack as any)?.prix_fcfa ?? 0);
  const fcfaPerPoint = points > 0 ? equivalentFcfa / points : 1;
  const soldeInsuffisant = !isPartnerStudent && points < Math.ceil(priceFcfa / Math.max(1, fcfaPerPoint));

  return (
    <SafeAreaProvider>
      <StatusBar barStyle="light-content" />
      <SafeAreaView style={s.root}>
        <ScrollView showsVerticalScrollIndicator={false}>
          {/* ── HEADER ── */}
          <LinearGradient
            colors={['#040D24', '#0A1535', '#0D2060', '#1A3A8F']}
            start={{ x: 0.5, y: 1 }} end={{ x: 0.5, y: 0 }}
            style={s.header}
          >
            <View style={s.diagLeft} />
            <View style={s.diagRight} />
            <View style={s.centerGlow} />
            <View style={s.africaWrap} pointerEvents="none">
              {AFRICA_DOTS.map(([col, row], i) => (
                <View key={i} style={[s.africaDot, { left: col * 10 + 10, top: row * 9 }]} />
              ))}
            </View>

            <TouchableOpacity style={s.backBtn} onPress={() => navigation.goBack()}>
              <View style={s.backCircle}>
                <Ionicons name="arrow-back" size={20} color="#fff" />
              </View>
            </TouchableOpacity>

            <View style={s.headerBody}>
              <View style={s.levelBadge}>
                <Text style={s.levelBadgeText}>{currentPack.niveau_requis}</Text>
              </View>
              <Text style={s.headerTitle}>{currentPack.nom}</Text>
              <Text style={s.headerSub}>Formation professionnelle Elite 2.0</Text>
            </View>

            {/* Prix badge */}
            <View style={s.priceBadge}>
              <Ionicons name="pricetag" size={14} color="#F5A623" />
              <Text style={s.priceBadgeText}>{priceFcfa.toLocaleString()} FCFA</Text>
            </View>
          </LinearGradient>

          {/* ── Liseré ── */}
          <View style={s.cardLine} />

          {/* ── CARTE BLANCHE ── */}
          <View style={s.whiteCard}>
            {currentPack.banner_url ? (
              <Image source={{ uri: currentPack.banner_url }} style={s.packBanner} resizeMode="cover" />
            ) : null}

            {/* Solde wallet ou statut partenaire */}
            <View style={s.section}>
              {isPartnerStudent ? (
                <View style={[s.walletBox, { borderColor: 'rgba(245,166,35,0.40)', backgroundColor: 'rgba(245,166,35,0.08)' }]}>
                  <Ionicons name="business" size={20} color="#F5A623" />
                  <View style={{ flex: 1 }}>
                    <Text style={s.walletLabel}>Formation Partenaire</Text>
                    <Text style={[s.walletValue, { color: '#0A1535' }]}>
                      {schoolName ? `École : ${schoolName}` : 'Accès partenaire direct'}
                    </Text>
                  </View>
                  <View style={[s.walletOkDot, { backgroundColor: '#F5A623' }]}>
                    <Ionicons name="checkmark" size={14} color="#fff" />
                  </View>
                </View>
              ) : (
                <View style={[s.walletBox, soldeInsuffisant && s.walletBoxWarn]}>
                  <Ionicons
                    name={soldeInsuffisant ? 'warning' : 'wallet'}
                    size={20}
                    color={soldeInsuffisant ? '#f59e0b' : '#1A3A8F'}
                  />
                  <View style={{ flex: 1 }}>
                    <Text style={s.walletLabel}>Votre solde actuel</Text>
                    <Text style={[s.walletValue, soldeInsuffisant && { color: '#f59e0b' }]}>
                      {points.toLocaleString()} points ({equivalentFcfa.toLocaleString()} FCFA)
                      {soldeInsuffisant ? '  — insuffisant' : ''}
                    </Text>
                  </View>
                  {!soldeInsuffisant && (
                    <View style={s.walletOkDot}>
                      <Ionicons name="checkmark" size={14} color="#fff" />
                    </View>
                  )}
                </View>
              )}

              {/* Recharge CTA */}
              {!isPartnerStudent && soldeInsuffisant && (
                <TouchableOpacity style={s.rechargeBtn} onPress={() => navigation.navigate('Wallet')} activeOpacity={0.8}>
                  <LinearGradient colors={['#FF6B35', '#F7931E']} style={s.rechargeBtnGrad}>
                    <Ionicons name="add-circle-outline" size={18} color="#fff" />
                    <Text style={s.rechargeBtnText}>Recharger mon wallet</Text>
                    <Ionicons name="arrow-forward" size={16} color="#fff" />
                  </LinearGradient>
                </TouchableOpacity>
              )}
            </View>

            <View style={s.sep} />

            {/* Stats */}
            <View style={s.section}>
              <View style={s.statsRow}>
                <View style={s.statBox}>
                  <View style={[s.statIconBox, { backgroundColor: 'rgba(26,58,143,0.10)' }]}>
                    <Ionicons name="book" size={20} color="#1A3A8F" />
                  </View>
                  <Text style={s.statValue}>{(currentPack as any).total_modules || 0}</Text>
                  <Text style={s.statLabel}>Modules</Text>
                </View>
                <View style={s.statDivider} />
                <View style={s.statBox}>
                  <View style={[s.statIconBox, { backgroundColor: 'rgba(245,166,35,0.12)' }]}>
                    <Ionicons name="document-text" size={20} color="#F5A623" />
                  </View>
                  <Text style={s.statValue}>{(currentPack as any).total_lessons || 0}</Text>
                  <Text style={s.statLabel}>Cours</Text>
                </View>
                <View style={s.statDivider} />
                <View style={s.statBox}>
                  <View style={[s.statIconBox, { backgroundColor: 'rgba(74,222,128,0.12)' }]}>
                    <Ionicons name="infinite" size={20} color="#4ade80" />
                  </View>
                  <Text style={s.statValue}>∞</Text>
                  <Text style={s.statLabel}>Accès</Text>
                </View>
              </View>
            </View>

            <View style={s.sep} />

            {/* Description */}
            {currentPack.description && (
              <>
                <View style={s.section}>
                  <View style={s.sectionHeader}>
                    <View style={s.sectionIconBox}>
                      <Ionicons name="information-circle" size={16} color="#1A3A8F" />
                    </View>
                    <Text style={s.sectionTitle}>Description</Text>
                  </View>
                  <Text style={s.descText}>{currentPack.description}</Text>
                </View>
                <View style={s.sep} />
              </>
            )}

            {/* Ce que vous obtenez */}
            <View style={s.section}>
              <View style={s.sectionHeader}>
                <View style={[s.sectionIconBox, { backgroundColor: 'rgba(74,222,128,0.12)' }]}>
                  <Ionicons name="gift" size={16} color="#4ade80" />
                </View>
                <Text style={s.sectionTitle}>Ce que vous obtenez</Text>
              </View>
              {FEATURES.map((f, i) => (
                <View key={i} style={s.featureRow}>
                  <View style={s.featureCheck}>
                    <Ionicons name="checkmark" size={14} color="#fff" />
                  </View>
                  <View style={s.featureIconBox}>
                    <Ionicons name={f.icon as any} size={18} color="#1A3A8F" />
                  </View>
                  <Text style={s.featureText}>{f.label}</Text>
                </View>
              ))}
            </View>

            <View style={s.sep} />

            {/* ── Option : Paiement échelonné en 5 Tranches ── */}
            {!isPartnerStudent && (
              <>
                <View style={s.section}>
                  <View style={s.tranchesOptionCard}>
                    <View style={s.tranchesTopRow}>
                      <View style={s.tranchesIconWrap}>
                        <Ionicons name="layers" size={20} color="#1E40AF" />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={s.tranchesCardTitle}>Paiement échelonné en 5 Tranches</Text>
                        <Text style={s.tranchesCardSub}>
                          Ce pack correspond à la <Text style={{ fontWeight: '800', color: '#1E40AF' }}>Tranche 3 ({priceFcfa.toLocaleString()} FCFA)</Text>
                        </Text>
                      </View>
                    </View>

                    <Text style={s.tranchesCardDesc}>
                      Vous pouvez régler votre formation tranche par tranche ou utiliser un code caisse de votre centre de formation.
                    </Text>

                    <TouchableOpacity
                      style={s.tranchesBtn}
                      onPress={() => navigation.navigate('Installments')}
                      activeOpacity={0.8}
                    >
                      <Ionicons name="receipt-outline" size={18} color="#1E40AF" />
                      <Text style={s.tranchesBtnText}>Voir l'échéancier & Régler par tranche</Text>
                      <Ionicons name="chevron-forward" size={16} color="#1E40AF" />
                    </TouchableOpacity>
                  </View>
                </View>

                <View style={s.sep} />
              </>
            )}

            {/* CTA Achat Direct */}
            <View style={s.buySection}>
              {!isPartnerStudent && (
                <View style={s.buyPriceRow}>
                  <Text style={s.buyPriceLabel}>Paiement comptant / Direct</Text>
                  <Text style={s.buyPriceValue}>{priceFcfa.toLocaleString()} FCFA</Text>
                </View>
              )}
              <View style={s.buySecureRow}>
                <Ionicons name="shield-checkmark" size={15} color="#4ade80" />
                <Text style={s.buySecureText}>
                  {isPartnerStudent
                    ? (schoolName ? `Accès accordé via ${schoolName}` : 'Accès inclus avec votre compte partenaire')
                    : 'Débité directement sur votre wallet Elite'}
                </Text>
              </View>
              <TouchableOpacity
                style={[s.buyBtn, (purchasing || soldeInsuffisant) && s.buyBtnDisabled]}
                onPress={handlePurchase}
                disabled={purchasing || soldeInsuffisant}
                activeOpacity={0.85}
              >
                <LinearGradient
                  colors={soldeInsuffisant ? ['#d1d5db', '#9ca3af'] : ['#1A3A8F', '#2E6CB8']}
                  style={s.buyBtnGrad}
                >
                  {purchasing
                    ? <ActivityIndicator color="#fff" />
                    : <>
                        <Ionicons name={isPartnerStudent ? 'play-circle' : 'wallet'} size={20} color="#fff" />
                        <Text style={s.buyBtnText}>
                          {isPartnerStudent
                            ? 'Débloquer / Accéder à la formation'
                            : (soldeInsuffisant ? 'Solde insuffisant' : `Acheter comptant — ${priceFcfa.toLocaleString()} FCFA`)}
                        </Text>
                      </>
                  }
                </LinearGradient>
              </TouchableOpacity>
            </View>

            <View style={{ height: 40 }} />
          </View>
        </ScrollView>

        <AlertModal
          visible={alert.visible}
          type={alert.type}
          title={alert.title}
          message={alert.message}
          onClose={() => {
            setAlert({ ...alert, visible: false });
            if (alert.type === 'success') navigation.navigate('MainTabs', { screen: 'MyPacks' });
          }}
        />
      </SafeAreaView>
    </SafeAreaProvider>
  );
};

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#040D24' },

  header: {
    paddingTop: 52, paddingBottom: 24, paddingHorizontal: 22,
    position: 'relative', overflow: 'hidden',
  },
  diagLeft: {
    position: 'absolute', top: 0, left: -80, width: W * 0.55, height: H * 0.38,
    backgroundColor: 'rgba(46,108,184,0.12)', transform: [{ skewX: '18deg' }], zIndex: 0,
  },
  diagRight: {
    position: 'absolute', top: 0, right: -80, width: W * 0.55, height: H * 0.38,
    backgroundColor: 'rgba(46,108,184,0.12)', transform: [{ skewX: '-18deg' }], zIndex: 0,
  },
  centerGlow: {
    position: 'absolute', top: H * 0.02, left: W / 2 - 100,
    width: 200, height: 200, borderRadius: 100,
    backgroundColor: 'rgba(74,144,217,0.07)', zIndex: 0,
  },
  africaWrap: {
    position: 'absolute', bottom: 10, right: 20,
    width: 100, height: 100, opacity: 0.07, zIndex: 0,
  },
  africaDot: {
    position: 'absolute', width: 4, height: 4, borderRadius: 2, backgroundColor: '#fff',
  },
  backBtn: { zIndex: 1, marginBottom: 16 },
  backCircle: {
    width: 38, height: 38, borderRadius: 19,
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center', justifyContent: 'center',
  },
  headerBody: { alignItems: 'center', zIndex: 1, marginBottom: 14 },
  levelBadge: {
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.20)',
    paddingHorizontal: 14, paddingVertical: 5, borderRadius: 20, marginBottom: 10,
  },
  levelBadgeText: { fontSize: 12, fontWeight: '700', color: 'rgba(255,255,255,0.80)' },
  headerTitle: {
    fontSize: 22, fontWeight: '800', color: '#fff', letterSpacing: 0.3,
    textAlign: 'center', marginBottom: 6,
  },
  headerSub: { fontSize: 13, color: 'rgba(255,255,255,0.45)' },
  priceBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: 'rgba(245,166,35,0.15)',
    borderWidth: 1, borderColor: 'rgba(245,166,35,0.30)',
    borderRadius: 16, paddingHorizontal: 14, paddingVertical: 6,
    alignSelf: 'center', zIndex: 1,
  },
  priceBadgeText: { fontSize: 14, fontWeight: '800', color: '#F5A623' },

  cardLine: { height: 3, backgroundColor: '#2E6CB8' },
  whiteCard: { flex: 1, backgroundColor: '#fff', paddingTop: 8 },
  packBanner: { width: '100%', height: 190, marginBottom: 8, backgroundColor: '#F2F4F7' },
  loadingWrap: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingTop: 80 },
  loadingText: { fontSize: 14, color: '#7FA5D0', marginTop: 12 },

  section: { paddingHorizontal: 16, paddingVertical: 12 },
  sep: { height: 1, backgroundColor: '#EBF2FF', marginHorizontal: 16, marginVertical: 4 },

  walletBox: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: '#F8FAFF', borderRadius: 14,
    borderWidth: 2, borderColor: '#D4E3F5',
    padding: 14, marginBottom: 10,
  },
  walletBoxWarn: { borderColor: 'rgba(245,158,11,0.35)', backgroundColor: 'rgba(245,158,11,0.06)' },
  walletLabel: { fontSize: 11, color: '#7FA5D0', fontWeight: '600', marginBottom: 2 },
  walletValue: { fontSize: 16, fontWeight: '800', color: '#1A3A8F' },
  walletOkDot: {
    width: 28, height: 28, borderRadius: 14,
    backgroundColor: '#4ade80', alignItems: 'center', justifyContent: 'center',
  },
  rechargeBtn: { borderRadius: 12, overflow: 'hidden' },
  rechargeBtnGrad: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 8, paddingVertical: 13,
  },
  rechargeBtnText: { fontSize: 14, fontWeight: '700', color: '#fff' },

  statsRow: {
    flexDirection: 'row',
    backgroundColor: '#F8FAFF', borderRadius: 16,
    borderWidth: 1, borderColor: '#D4E3F5', overflow: 'hidden',
  },
  statBox: { flex: 1, alignItems: 'center', paddingVertical: 16 },
  statDivider: { width: 1, backgroundColor: '#D4E3F5', marginVertical: 12 },
  statIconBox: {
    width: 36, height: 36, borderRadius: 10,
    alignItems: 'center', justifyContent: 'center', marginBottom: 6,
  },
  statValue: { fontSize: 18, fontWeight: '800', color: '#0A1535', marginBottom: 2 },
  statLabel: { fontSize: 11, color: '#7FA5D0', fontWeight: '600' },

  sectionHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 14 },
  sectionIconBox: {
    width: 30, height: 30, borderRadius: 9,
    backgroundColor: 'rgba(26,58,143,0.10)',
    alignItems: 'center', justifyContent: 'center', marginRight: 10,
  },
  sectionTitle: { flex: 1, fontSize: 15, fontWeight: '800', color: '#0A1535' },

  descText: { fontSize: 14, color: '#4A6FA8', lineHeight: 22 },

  featureRow: {
    flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12,
  },
  featureCheck: {
    width: 22, height: 22, borderRadius: 11,
    backgroundColor: '#1A3A8F', alignItems: 'center', justifyContent: 'center',
  },
  featureIconBox: {
    width: 36, height: 36, borderRadius: 10,
    backgroundColor: 'rgba(26,58,143,0.08)',
    alignItems: 'center', justifyContent: 'center',
  },
  featureText: { flex: 1, fontSize: 14, color: '#1a1a1a', fontWeight: '500' },

  buySection: { paddingHorizontal: 16, paddingVertical: 16 },
  buyPriceRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    marginBottom: 8,
  },
  buyPriceLabel: { fontSize: 13, color: '#7FA5D0', fontWeight: '600' },
  buyPriceValue: { fontSize: 22, fontWeight: '800', color: '#1A3A8F' },
  buySecureRow: {
    flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 16,
  },
  buySecureText: { fontSize: 13, color: '#4ade80', fontWeight: '600' },
  buyBtn: {
    borderRadius: 14, overflow: 'hidden',
    shadowColor: '#1A3A8F', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.28, shadowRadius: 10, elevation: 6,
  },
  buyBtnDisabled: { opacity: 0.60, shadowOpacity: 0, elevation: 0 },
  buyBtnGrad: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 10, paddingVertical: 16,
  },
  buyBtnText: { fontSize: 16, fontWeight: '800', color: '#fff' },
  tranchesOptionCard: {
    backgroundColor: '#F0F5FF',
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: '#BFDBFE',
    padding: 16,
  },
  tranchesTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 10,
  },
  tranchesIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'rgba(30,64,175,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tranchesCardTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#1E40AF',
  },
  tranchesCardSub: {
    fontSize: 12,
    color: '#475569',
    marginTop: 2,
  },
  tranchesCardDesc: {
    fontSize: 13,
    color: '#64748B',
    lineHeight: 19,
    marginBottom: 14,
  },
  tranchesBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: '#93C5FD',
    shadowColor: '#1E40AF',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  tranchesBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1E40AF',
    flex: 1,
  },
});