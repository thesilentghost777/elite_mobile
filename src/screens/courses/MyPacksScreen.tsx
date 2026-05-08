// screens/main/MyPacksScreen.tsx
import React, { useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  RefreshControl, StatusBar, Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONTS, SPACING, RADIUS } from '../../constants/theme';
import { PackCard, Card } from '../../components';
import { useCourseStore } from '../../store/courseStore';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

const { width: W, height: H } = Dimensions.get('window');

interface MyPacksScreenProps { navigation: any; }

const AFRICA_DOTS: [number, number][] = [
  [3,0],[4,0],[5,0],[2,1],[3,1],[4,1],[5,1],[6,1],
  [1,2],[2,2],[3,2],[4,2],[5,2],[6,2],[7,2],
  [1,3],[2,3],[3,3],[4,3],[5,3],[6,3],[7,3],
  [2,4],[3,4],[4,4],[5,4],[6,4],[7,4],
  [2,5],[3,5],[4,5],[5,5],[6,5],
  [3,6],[4,6],[5,6],[3,7],[4,7],[5,7],[4,8],[5,8],[4,9],
];

export const MyPacksScreen: React.FC<MyPacksScreenProps> = ({ navigation }) => {
  const { myPacks, isLoading, fetchMyPacks } = useCourseStore();
  const [refreshing, setRefreshing] = React.useState(false);

  useEffect(() => { fetchMyPacks(); }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchMyPacks();
    setRefreshing(false);
  };

  const activePacks    = myPacks.filter((p) => p.statut === 'actif');
  const completedPacks = myPacks.filter((p) => p.statut === 'complete');
  const expiredPacks   = myPacks.filter((p) => p.statut === 'expire');

  return (
    <SafeAreaProvider>
      <StatusBar barStyle="light-content" />
      <SafeAreaView style={s.root}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#4A90D9" />}
        >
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
              <View style={s.headerIconBox}>
                <Ionicons name="school" size={28} color="#4A90D9" />
              </View>
              <Text style={s.headerTitle}>Mes Formations</Text>
              <Text style={s.headerSub}>
                {myPacks.length} formation{myPacks.length > 1 ? 's' : ''} achetée{myPacks.length > 1 ? 's' : ''}
              </Text>
            </View>

            {/* Résumé pills */}
            <View style={s.pillsRow}>
              <View style={[s.pill, { borderColor: 'rgba(74,222,128,0.40)' }]}>
                <View style={[s.pillDot, { backgroundColor: '#4ade80' }]} />
                <Text style={s.pillText}>{activePacks.length} en cours</Text>
              </View>
              <View style={[s.pill, { borderColor: 'rgba(74,144,217,0.40)' }]}>
                <View style={[s.pillDot, { backgroundColor: '#4A90D9' }]} />
                <Text style={s.pillText}>{completedPacks.length} terminées</Text>
              </View>
              <View style={[s.pill, { borderColor: 'rgba(160,160,160,0.30)' }]}>
                <View style={[s.pillDot, { backgroundColor: '#9ca3af' }]} />
                <Text style={s.pillText}>{expiredPacks.length} expirées</Text>
              </View>
            </View>
          </LinearGradient>

          {/* ── Liseré ── */}
          <View style={s.cardLine} />

          {/* ── CARTE BLANCHE ── */}
          <View style={s.whiteCard}>

            {/* Formations en cours */}
            {activePacks.length > 0 && (
              <View style={s.section}>
                <View style={s.sectionHeader}>
                  <View style={[s.sectionIconBox, { backgroundColor: 'rgba(74,222,128,0.12)' }]}>
                    <Ionicons name="play-circle" size={16} color="#4ade80" />
                  </View>
                  <Text style={s.sectionTitle}>En cours</Text>
                  <View style={s.countBadge}>
                    <Text style={s.countBadgeText}>{activePacks.length}</Text>
                  </View>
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

            {activePacks.length > 0 && completedPacks.length > 0 && <View style={s.sep} />}

            {/* Formations terminées */}
            {completedPacks.length > 0 && (
              <View style={s.section}>
                <View style={s.sectionHeader}>
                  <View style={[s.sectionIconBox, { backgroundColor: 'rgba(74,144,217,0.12)' }]}>
                    <Ionicons name="checkmark-circle" size={16} color="#4A90D9" />
                  </View>
                  <Text style={s.sectionTitle}>Terminées</Text>
                  <View style={[s.countBadge, { backgroundColor: 'rgba(74,144,217,0.12)' }]}>
                    <Text style={[s.countBadgeText, { color: '#4A90D9' }]}>{completedPacks.length}</Text>
                  </View>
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

            {(activePacks.length > 0 || completedPacks.length > 0) && expiredPacks.length > 0 && <View style={s.sep} />}

            {/* Formations expirées */}
            {expiredPacks.length > 0 && (
              <View style={s.section}>
                <View style={s.sectionHeader}>
                  <View style={[s.sectionIconBox, { backgroundColor: 'rgba(156,163,175,0.15)' }]}>
                    <Ionicons name="time" size={16} color="#9ca3af" />
                  </View>
                  <Text style={s.sectionTitle}>Expirées</Text>
                  <View style={[s.countBadge, { backgroundColor: '#f3f4f6' }]}>
                    <Text style={[s.countBadgeText, { color: '#9ca3af' }]}>{expiredPacks.length}</Text>
                  </View>
                </View>
                {expiredPacks.map((userPack) => (
                  <View key={userPack.id} style={s.expiredCard}>
                    <View style={s.expiredLeft}>
                      <View style={s.expiredIconBox}>
                        <Ionicons name="time-outline" size={20} color="#9ca3af" />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={s.expiredName}>{userPack.pack.nom}</Text>
                        <Text style={s.expiredDate}>Expiré le {userPack.date_expiration}</Text>
                      </View>
                    </View>
                    <TouchableOpacity
                      style={s.renewBtn}
                      onPress={() => navigation.navigate('PackDetails', { packId: userPack.pack.id })}
                      activeOpacity={0.8}
                    >
                      <LinearGradient colors={['#1A3A8F', '#2E6CB8']} style={s.renewBtnGrad}>
                        <Text style={s.renewBtnText}>Renouveler</Text>
                      </LinearGradient>
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            )}

            {/* Empty state */}
            {myPacks.length === 0 && !isLoading && (
              <View style={s.emptyWrap}>
                <View style={s.emptyIconCircle}>
                  <Ionicons name="school-outline" size={44} color="#4A90D9" />
                </View>
                <Text style={s.emptyTitle}>Aucune formation</Text>
                <Text style={s.emptyText}>Vous n'avez pas encore acheté de formation.</Text>
                <TouchableOpacity style={s.exploreBtn} onPress={() => navigation.navigate('Packs')} activeOpacity={0.8}>
                  <LinearGradient colors={['#1A3A8F', '#2E6CB8']} style={s.exploreBtnGrad}>
                    <Ionicons name="search" size={18} color="#fff" />
                    <Text style={s.exploreBtnText}>Explorer les formations</Text>
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            )}

            <View style={{ height: 40 }} />
          </View>
        </ScrollView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
};

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#040D24' },

  header: {
    paddingTop: 10, paddingBottom: 22, paddingHorizontal: 22,
    position: 'relative', overflow: 'hidden',
  },
  diagLeft: {
    position: 'absolute', top: 0, left: -80,
    width: W * 0.55, height: H * 0.38,
    backgroundColor: 'rgba(46,108,184,0.12)',
    transform: [{ skewX: '18deg' }], zIndex: 0,
  },
  diagRight: {
    position: 'absolute', top: 0, right: -80,
    width: W * 0.55, height: H * 0.38,
    backgroundColor: 'rgba(46,108,184,0.12)',
    transform: [{ skewX: '-18deg' }], zIndex: 0,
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
    position: 'absolute', width: 4, height: 4,
    borderRadius: 2, backgroundColor: '#fff',
  },

  backBtn: { zIndex: 1, marginBottom: 16 },
  backCircle: {
    width: 38, height: 38, borderRadius: 19,
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center', justifyContent: 'center',
  },

  headerBody: { alignItems: 'center', zIndex: 1, marginBottom: 16 },
  headerIconBox: {
    width: 60, height: 60, borderRadius: 20,
    backgroundColor: 'rgba(74,144,217,0.15)',
    borderWidth: 1, borderColor: 'rgba(74,144,217,0.30)',
    alignItems: 'center', justifyContent: 'center', marginBottom: 12,
  },
  headerTitle: {
    fontSize: 24, fontWeight: '800', color: '#fff', letterSpacing: 0.3, marginBottom: 4,
  },
  headerSub: {
    fontSize: 13, color: 'rgba(255,255,255,0.50)', fontWeight: '500',
  },

  pillsRow: {
    flexDirection: 'row', justifyContent: 'center', gap: 8, zIndex: 1,
  },
  pill: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: 'rgba(255,255,255,0.08)',
    paddingHorizontal: 12, paddingVertical: 6,
    borderRadius: 20, borderWidth: 1,
  },
  pillDot: { width: 7, height: 7, borderRadius: 4 },
  pillText: { fontSize: 12, fontWeight: '600', color: 'rgba(255,255,255,0.80)' },

  cardLine: { height: 3, backgroundColor: '#2E6CB8' },
  whiteCard: { flex: 1, backgroundColor: '#fff', paddingTop: 8 },

  section: { paddingHorizontal: 16, paddingVertical: 12 },
  sectionHeader: {
    flexDirection: 'row', alignItems: 'center', marginBottom: 14,
  },
  sectionIconBox: {
    width: 30, height: 30, borderRadius: 9,
    backgroundColor: 'rgba(74,222,128,0.12)',
    alignItems: 'center', justifyContent: 'center', marginRight: 10,
  },
  sectionTitle: { flex: 1, fontSize: 15, fontWeight: '800', color: '#0A1535' },
  countBadge: {
    backgroundColor: 'rgba(74,222,128,0.12)',
    paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20,
  },
  countBadgeText: { fontSize: 13, fontWeight: '700', color: '#4ade80' },

  sep: { height: 1, backgroundColor: '#EBF2FF', marginHorizontal: 16, marginVertical: 4 },

  expiredCard: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#F8FAFF', borderRadius: 14,
    borderWidth: 1, borderColor: '#D4E3F5',
    padding: 14, marginBottom: 10,
  },
  expiredLeft: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10 },
  expiredIconBox: {
    width: 40, height: 40, borderRadius: 12,
    backgroundColor: '#f3f4f6',
    alignItems: 'center', justifyContent: 'center',
  },
  expiredName: { fontSize: 14, fontWeight: '600', color: '#6b7280', marginBottom: 2 },
  expiredDate: { fontSize: 12, color: '#9ca3af' },
  renewBtn: { borderRadius: 10, overflow: 'hidden' },
  renewBtnGrad: { paddingVertical: 8, paddingHorizontal: 14 },
  renewBtnText: { fontSize: 13, fontWeight: '700', color: '#fff' },

  emptyWrap: { alignItems: 'center', paddingVertical: 60, paddingHorizontal: 32 },
  emptyIconCircle: {
    width: 96, height: 96, borderRadius: 48,
    backgroundColor: 'rgba(74,144,217,0.10)',
    borderWidth: 2, borderColor: 'rgba(74,144,217,0.20)',
    alignItems: 'center', justifyContent: 'center', marginBottom: 20,
  },
  emptyTitle: { fontSize: 20, fontWeight: '800', color: '#0A1535', marginBottom: 8 },
  emptyText: { fontSize: 14, color: '#7FA5D0', textAlign: 'center', marginBottom: 28 },
  exploreBtn: { borderRadius: 14, overflow: 'hidden' },
  exploreBtnGrad: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    paddingVertical: 14, paddingHorizontal: 24,
  },
  exploreBtnText: { fontSize: 15, fontWeight: '700', color: '#fff' },
});