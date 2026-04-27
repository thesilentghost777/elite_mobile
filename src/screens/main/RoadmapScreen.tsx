import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  ActivityIndicator, Alert, RefreshControl, StatusBar, Dimensions,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS } from '../../constants/theme';
import { useAuthStore } from '../../store/authStore';
import { api } from '../../services/api';

const { width: W, height: H } = Dimensions.get('window');

// ── Afrique filigrane ────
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

interface Pack { id: number; nom: string; prix_points: number; }
interface RoadmapStep {
  id: number; ordre: number; titre: string; description: string;
  type: 'formation' | 'certification' | 'stage' | 'experience' | 'diplome' | 'projet';
  duree_semaines?: number; obligatoire: boolean; pack_recommande?: Pack;
}
interface Roadmap {
  id: number; titre: string; description: string;
  niveau_depart: string; duree_estimee_mois?: number; steps: RoadmapStep[];
}
interface RoadmapData {
  profile: { id: number; nom: string; secteur: string; };
  roadmap: Roadmap;
}

export const RoadmapScreen = ({ navigation }: any) => {
  const { user } = useAuthStore();
  const [roadmapData, setRoadmapData] = useState<RoadmapData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadRoadmap = async () => {
    try {
      const response = await api.getMyRoadmap();
      setRoadmapData(response.data.data);
    } catch (error: any) {
      if (error.response?.status === 422) {
        Alert.alert('Aucune roadmap', 'Vous devez d\'abord choisir un profil de carrière.', [
          { text: 'Choisir un profil', onPress: () => navigation.navigate('Correspondence') },
          { text: 'Plus tard', style: 'cancel' },
        ]);
      } else {
        Alert.alert('Erreur', 'Impossible de charger votre roadmap.');
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { loadRoadmap(); }, []);

  const onRefresh = () => { setRefreshing(true); loadRoadmap(); };

  const getStepGradient = (type: string): [string, string] => {
    switch (type) {
      case 'formation':     return ['#667eea', '#764ba2'];
      case 'certification': return ['#f093fb', '#f5576c'];
      case 'stage':         return ['#4facfe', '#00f2fe'];
      case 'experience':    return ['#43e97b', '#38f9d7'];
      case 'diplome':       return ['#F5A623', '#e0841a'];
      case 'projet':        return ['#fa709a', '#fee140'];
      default:              return ['#7FA5D0', '#4A90D9'];
    }
  };

  const getStepIcon = (type: string) => {
    switch (type) {
      case 'formation':     return 'school';
      case 'certification': return 'ribbon';
      case 'stage':         return 'briefcase';
      case 'experience':    return 'business';
      case 'diplome':       return 'medal';
      case 'projet':        return 'construct';
      default:              return 'checkmark-circle';
    }
  };

  /* ── État : chargement ── */
  if (loading) {
    return (
      <SafeAreaView style={s.root}>
        <StatusBar barStyle="light-content" />
        <LinearGradient colors={['#040D24', '#0A1535', '#0D2060', '#1A3A8F']} start={{ x: 0.5, y: 1 }} end={{ x: 0.5, y: 0 }} style={StyleSheet.absoluteFill} />
        <View style={s.centerContent}>
          <ActivityIndicator size="large" color="#4A90D9" />
          <Text style={s.loadingText}>Chargement de votre roadmap…</Text>
        </View>
      </SafeAreaView>
    );
  }

  /* ── État : vide ── */
  if (!roadmapData) {
    return (
      <SafeAreaView style={s.root}>
        <StatusBar barStyle="light-content" />
        <LinearGradient colors={['#040D24', '#0A1535', '#0D2060', '#1A3A8F']} start={{ x: 0.5, y: 1 }} end={{ x: 0.5, y: 0 }} style={StyleSheet.absoluteFill} />
        <View style={s.centerContent}>
          <View style={s.emptyIconRing}>
            <LinearGradient colors={['#1A3A8F', '#2E6CB8', '#4A90D9']} style={s.emptyIconCircle}>
              <Ionicons name="map-outline" size={40} color="#FFFFFF" />
            </LinearGradient>
          </View>
          <Text style={s.emptyTitle}>Aucune roadmap</Text>
          <Text style={s.emptyText}>Complétez le formulaire de correspondance pour obtenir votre parcours personnalisé.</Text>
          <TouchableOpacity style={s.startBtn} onPress={() => navigation.navigate('Correspondence')} activeOpacity={0.8}>
            <Text style={s.startBtnText}>Commencer</Text>
            <Ionicons name="arrow-forward" size={18} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const { profile, roadmap } = roadmapData;

  return (
    <SafeAreaProvider>
      <StatusBar barStyle="light-content" />
      <SafeAreaView style={s.root}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#4A90D9" />}
        >
          {/* ── HEADER gradient bleu profond ── */}
          <LinearGradient
            colors={['#040D24', '#0A1535', '#0D2060', '#1A3A8F']}
            start={{ x: 0.5, y: 1 }}
            end={{ x: 0.5, y: 0 }}
            style={s.header}
          >
            {/* Panneaux latéraux */}
            <View style={s.diagLeft} />
            <View style={s.diagRight} />
            <View style={s.centerGlow} />

            {/* Afrique filigrane */}
            <View style={s.africaWrap} pointerEvents="none">
              {AFRICA_DOTS.map(([col, row], i) => (
                <View key={i} style={[s.africaDot, { left: col * 10 + 10, top: row * 9 }]} />
              ))}
            </View>

            <Text style={s.greeting}>Votre Parcours</Text>
            <Text style={s.profileName}>{profile.nom}</Text>
            <View style={s.secteurBadge}>
              <Ionicons name="briefcase" size={13} color="#FFFFFF" />
              <Text style={s.secteurText}>{profile.secteur}</Text>
            </View>
          </LinearGradient>

          {/* ── Liseré bleu vif ── */}
          <View style={s.cardLine} />

          {/* ── CARTE BLANCHE ── */}
          <View style={s.whiteCard}>

            {/* Info card chevauchante */}
            <View style={s.infoCard}>
              <View style={s.infoCardHeader}>
                <View style={s.infoCardIcon}>
                  <Ionicons name="map" size={20} color="#1A3A8F" />
                </View>
                <Text style={s.infoCardTitle}>{roadmap.titre}</Text>
              </View>
              {roadmap.description ? (
                <Text style={s.infoCardDesc}>{roadmap.description}</Text>
              ) : null}
              <View style={s.infoRow}>
                <View style={s.infoItem}>
                  <View style={s.infoItemIcon}>
                    <Ionicons name="school-outline" size={18} color="#1A3A8F" />
                  </View>
                  <Text style={s.infoItemLabel}>Niveau</Text>
                  <Text style={s.infoItemValue}>{roadmap.niveau_depart}</Text>
                </View>
                {roadmap.duree_estimee_mois ? (
                  <View style={s.infoItem}>
                    <View style={s.infoItemIcon}>
                      <Ionicons name="time-outline" size={18} color="#1A3A8F" />
                    </View>
                    <Text style={s.infoItemLabel}>Durée</Text>
                    <Text style={s.infoItemValue}>{roadmap.duree_estimee_mois} mois</Text>
                  </View>
                ) : null}
                <View style={s.infoItem}>
                  <View style={s.infoItemIcon}>
                    <Ionicons name="list-outline" size={18} color="#1A3A8F" />
                  </View>
                  <Text style={s.infoItemLabel}>Étapes</Text>
                  <Text style={s.infoItemValue}>{roadmap.steps.length}</Text>
                </View>
              </View>
            </View>

            {/* ── Steps Timeline ── */}
            <View style={s.stepsContainer}>
              <Text style={s.sectionTitle}>Étapes du parcours</Text>

              {roadmap.steps.map((step, index) => (
                <View key={step.id} style={s.stepWrapper}>
                  {/* Connecteur timeline */}
                  {index < roadmap.steps.length - 1 && (
                    <View style={s.connector}>
                      <View style={s.connectorDot} />
                    </View>
                  )}

                  <View style={s.stepCard}>
                    {/* Header étape */}
                    <View style={s.stepHeader}>
                      <LinearGradient
                        colors={getStepGradient(step.type)}
                        start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
                        style={s.stepIcon}
                      >
                        <Ionicons name={getStepIcon(step.type) as any} size={24} color="#FFFFFF" />
                      </LinearGradient>

                      <View style={s.stepMeta}>
                        <Text style={s.stepNum}>Étape {step.ordre}</Text>
                        <Text style={s.stepType}>{step.type}</Text>
                      </View>

                      {step.obligatoire && (
                        <View style={s.obligBadge}>
                          <Ionicons name="star" size={11} color="#F57C00" />
                          <Text style={s.obligText}>Obligatoire</Text>
                        </View>
                      )}
                    </View>

                    {/* Contenu */}
                    <View style={s.stepContent}>
                      <Text style={s.stepTitle}>{step.titre}</Text>
                      <Text style={s.stepDesc}>{step.description}</Text>

                      {step.duree_semaines ? (
                        <View style={s.durBadge}>
                          <Ionicons name="calendar-outline" size={13} color="#1A3A8F" />
                          <Text style={s.durText}>
                            {step.duree_semaines} semaine{step.duree_semaines > 1 ? 's' : ''}
                          </Text>
                        </View>
                      ) : null}

                      {step.pack_recommande && (
                        <TouchableOpacity
                          style={s.packCard}
                          onPress={() => navigation.navigate('PackDetails', { id: step.pack_recommande!.id })}
                          activeOpacity={0.75}
                        >
                          <LinearGradient
                            colors={['#1A3A8F', '#2E6CB8']}
                            style={s.packIcon}
                          >
                            <Ionicons name="book" size={16} color="#FFFFFF" />
                          </LinearGradient>
                          <View style={s.packInfo}>
                            <Text style={s.packLabel}>Formation recommandée</Text>
                            <Text style={s.packName}>{step.pack_recommande.nom}</Text>
                          </View>
                          <View style={s.packAction}>
                            <Text style={s.packPrice}>{step.pack_recommande.prix_points}</Text>
                            <Text style={s.packPts}>pts</Text>
                            <Ionicons name="chevron-forward" size={16} color="#1A3A8F" />
                          </View>
                        </TouchableOpacity>
                      )}
                    </View>
                  </View>
                </View>
              ))}
            </View>

            {/* Points de progression */}
            <View style={s.progressRow}>
              <View style={[s.progressDot, s.progressDone]} />
              <View style={[s.progressDot, s.progressActive]} />
              <View style={[s.progressDot, s.progressDone]} />
            </View>

          </View>
        </ScrollView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
};

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#040D24' },

  /* États vide / loading */
  centerContent: {
    flex: 1, justifyContent: 'center', alignItems: 'center', padding: 32,
  },
  loadingText: {
    marginTop: 16, fontSize: 15, color: 'rgba(255,255,255,0.55)', fontWeight: '500',
  },
  emptyIconRing: {
    width: 100, height: 100, borderRadius: 50,
    backgroundColor: 'rgba(255,255,255,0.09)',
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.14)', marginBottom: 20,
  },
  emptyIconCircle: {
    width: 78, height: 78, borderRadius: 39,
    alignItems: 'center', justifyContent: 'center',
  },
  emptyTitle: {
    fontSize: 24, fontWeight: '800', color: '#FFFFFF',
    marginBottom: 10, letterSpacing: 0.3,
  },
  emptyText: {
    fontSize: 14, color: 'rgba(255,255,255,0.50)',
    textAlign: 'center', lineHeight: 22, marginBottom: 32,
  },
  startBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: '#1A3A8F', borderRadius: 14,
    paddingHorizontal: 32, paddingVertical: 15,
    shadowColor: '#1A3A8F', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.30, shadowRadius: 10, elevation: 6,
  },
  startBtnText: { fontSize: 15, fontWeight: '700', color: '#FFFFFF' },

  /* Header */
  header: {
    paddingTop: 56, paddingBottom: 44,
    paddingHorizontal: 24, position: 'relative', overflow: 'hidden',
  },
  diagLeft: {
    position: 'absolute', top: 0, left: -80, width: W * 0.55, height: H * 0.4,
    backgroundColor: 'rgba(46,108,184,0.12)',
    transform: [{ skewX: '18deg' }], zIndex: 0,
  },
  diagRight: {
    position: 'absolute', top: 0, right: -80, width: W * 0.55, height: H * 0.4,
    backgroundColor: 'rgba(46,108,184,0.12)',
    transform: [{ skewX: '-18deg' }], zIndex: 0,
  },
  centerGlow: {
    position: 'absolute', top: H * 0.02, left: W / 2 - 100,
    width: 200, height: 180, borderRadius: 100,
    backgroundColor: 'rgba(74,144,217,0.07)', zIndex: 0,
  },
  africaWrap: {
    position: 'absolute', top: 44, right: 20,
    width: 100, height: 100, opacity: 0.07, zIndex: 0,
  },
  africaDot: {
    position: 'absolute', width: 4, height: 4,
    borderRadius: 2, backgroundColor: '#FFFFFF',
  },
  greeting: {
    fontSize: 12, color: 'rgba(255,255,255,0.50)',
    fontWeight: '500', marginBottom: 6, zIndex: 1,
  },
  profileName: {
    fontSize: 26, fontWeight: '800', color: '#FFFFFF',
    letterSpacing: 0.3, marginBottom: 10, zIndex: 1,
  },
  secteurBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: 'rgba(255,255,255,0.15)',
    paddingHorizontal: 12, paddingVertical: 6,
    borderRadius: 20, alignSelf: 'flex-start', zIndex: 1,
  },
  secteurText: { fontSize: 12, color: '#FFFFFF', fontWeight: '700' },

  /* Liseré */
  cardLine: { height: 3, backgroundColor: '#2E6CB8' },

  /* Carte blanche */
  whiteCard: { backgroundColor: '#FFFFFF' },

  /* Info card */
  infoCard: {
    margin: 20, marginTop: 20,
    padding: 18, backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1.5, borderColor: '#D4E3F5',
    shadowColor: '#1A3A8F', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.10, shadowRadius: 12, elevation: 4,
  },
  infoCardHeader: {
    flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 8,
  },
  infoCardIcon: {
    width: 38, height: 38, borderRadius: 10,
    backgroundColor: '#EBF2FF',
    alignItems: 'center', justifyContent: 'center',
  },
  infoCardTitle: {
    fontSize: 16, fontWeight: '800', color: '#0A1535', flex: 1,
  },
  infoCardDesc: {
    fontSize: 13, color: '#4A6FA8', lineHeight: 20, marginBottom: 16,
  },
  infoRow: {
    flexDirection: 'row', justifyContent: 'space-between',
    borderTopWidth: 1, borderTopColor: '#EBF2FF', paddingTop: 16,
  },
  infoItem: { flex: 1, alignItems: 'center' },
  infoItemIcon: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: '#EBF2FF',
    alignItems: 'center', justifyContent: 'center', marginBottom: 6,
  },
  infoItemLabel: { fontSize: 10, color: '#7FA5D0', fontWeight: '600', marginBottom: 2 },
  infoItemValue: { fontSize: 14, fontWeight: '800', color: '#0A1535' },

  /* Steps */
  stepsContainer: { paddingHorizontal: 20, paddingBottom: 8 },
  sectionTitle: {
    fontSize: 18, fontWeight: '800', color: '#0A1535',
    marginBottom: 20, letterSpacing: 0.2,
  },
  stepWrapper: { position: 'relative', marginBottom: 14 },
  connector: {
    position: 'absolute', left: 22, top: 54, bottom: -14,
    width: 3, backgroundColor: '#EBF2FF', zIndex: 0, borderRadius: 2,
  },
  connectorDot: {
    width: 9, height: 9, borderRadius: 5,
    backgroundColor: '#2E6CB8',
    position: 'absolute', left: -3, top: '50%',
  },
  stepCard: {
    backgroundColor: '#FFFFFF', borderRadius: 18,
    padding: 16, zIndex: 1,
    borderWidth: 1.5, borderColor: '#EBF2FF',
    shadowColor: '#1A3A8F', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06, shadowRadius: 8, elevation: 2,
  },
  stepHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  stepIcon: {
    width: 48, height: 48, borderRadius: 14,
    alignItems: 'center', justifyContent: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12, shadowRadius: 4, elevation: 3,
  },
  stepMeta: { flex: 1, marginLeft: 12 },
  stepNum: { fontSize: 14, fontWeight: '800', color: '#0A1535', marginBottom: 2 },
  stepType: {
    fontSize: 11, color: '#7FA5D0',
    textTransform: 'capitalize', fontWeight: '600',
  },
  obligBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: '#FFF3E0', paddingHorizontal: 9, paddingVertical: 5,
    borderRadius: 8,
  },
  obligText: { fontSize: 10, fontWeight: '700', color: '#F57C00' },
  stepContent: { paddingLeft: 60 },
  stepTitle: { fontSize: 15, fontWeight: '700', color: '#0A1535', marginBottom: 6, lineHeight: 22 },
  stepDesc: { fontSize: 13, color: '#4A6FA8', lineHeight: 20, marginBottom: 10 },
  durBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: '#EBF2FF', paddingHorizontal: 12, paddingVertical: 7,
    borderRadius: 10, alignSelf: 'flex-start', marginBottom: 10,
  },
  durText: { fontSize: 12, color: '#1A3A8F', fontWeight: '700' },
  packCard: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: '#F8FAFF', padding: 12, borderRadius: 14,
    borderWidth: 1.5, borderColor: '#D4E3F5',
  },
  packIcon: {
    width: 38, height: 38, borderRadius: 11,
    alignItems: 'center', justifyContent: 'center',
  },
  packInfo: { flex: 1 },
  packLabel: { fontSize: 10, color: '#7FA5D0', fontWeight: '600', marginBottom: 2 },
  packName: { fontSize: 13, fontWeight: '700', color: '#0A1535' },
  packAction: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  packPrice: { fontSize: 16, fontWeight: '800', color: '#1A3A8F' },
  packPts: { fontSize: 10, color: '#7FA5D0', fontWeight: '600' },

  /* Points de progression */
  progressRow: {
    flexDirection: 'row', justifyContent: 'center',
    gap: 6, paddingVertical: 18,
  },
  progressDot: { width: 6, height: 6, borderRadius: 3 },
  progressDone: { backgroundColor: '#1A3A8F' },
  progressActive: { backgroundColor: '#2E6CB8', width: 18 },
});