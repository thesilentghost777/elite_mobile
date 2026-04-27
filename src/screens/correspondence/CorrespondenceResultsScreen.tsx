import React, { useEffect, useState, useRef } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  ActivityIndicator, Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { SPACING } from '../../constants/theme';
import { AlertModal } from '../../components';
import { useCorrespondenceStore } from '../../store/correspondenceStore';
import { useAuthStore } from '../../store/authStore';

const { width: W, height: H } = Dimensions.get('window');

const AFRICA_DOTS: [number, number][] = [
  [3,0],[4,0],[5,0],[2,1],[3,1],[4,1],[5,1],[6,1],
  [1,2],[2,2],[3,2],[4,2],[5,2],[6,2],[7,2],
  [1,3],[2,3],[3,3],[4,3],[5,3],[6,3],[7,3],
  [2,4],[3,4],[4,4],[5,4],[6,4],[7,4],
  [2,5],[3,5],[4,5],[5,5],[6,5],
  [3,6],[4,6],[5,6],[3,7],[4,7],[5,7],[4,8],[5,8],[4,9],
];

interface Props { navigation: any }

export const CorrespondenceResultsScreen: React.FC<Props> = ({ navigation }) => {
  const { results, allProfiles, isLoading, fetchResults, chooseProfile } = useCorrespondenceStore();
  const { refreshProfile } = useAuthStore();

  const [selectedProfileId, setSelectedProfileId] = useState<number | null>(null);
  const [showAllProfiles, setShowAllProfiles] = useState(false);
  const [alert, setAlert] = useState<{
    visible: boolean; type: 'success' | 'error'; title: string; message: string;
  }>({ visible: false, type: 'error', title: '', message: '' });

  useEffect(() => { fetchResults(); }, []);

  const handleSelectProfile = async () => {
    if (!selectedProfileId) {
      setAlert({ visible: true, type: 'error', title: 'Sélection requise', message: 'Veuillez sélectionner un profil.' });
      return;
    }
    try {
      await chooseProfile(selectedProfileId);
      await refreshProfile();
      navigation.replace('PathChoice');
    } catch (error: any) {
      setAlert({ visible: true, type: 'error', title: 'Erreur', message: error.message || 'Erreur lors de la sélection.' });
    }
  };

  if (isLoading) {
    return (
      <View style={s.loadingContainer}>
        <ActivityIndicator size="large" color="#2E6CB8" />
        <Text style={s.loadingText}>Analyse de vos réponses...</Text>
      </View>
    );
  }

  const displayProfiles = showAllProfiles ? allProfiles : results;

  return (
    <View style={s.root}>
      {/* Fond bleu nuit */}
      <LinearGradient
        colors={['#040D24', '#0A1535', '#0D2060', '#1A3A8F']}
        start={{ x: 0.5, y: 1 }} end={{ x: 0.5, y: 0 }}
        style={StyleSheet.absoluteFill}
      />
      <View style={s.diagLeft} />
      <View style={s.diagRight} />
      <View style={s.centerGlow} />

      {/* Header */}
      <View style={s.header}>
        {/* Afrique filigrane */}
        <View style={s.africaWrap} pointerEvents="none">
          {AFRICA_DOTS.map(([col, row], i) => (
            <View key={i} style={[s.africaDot, { left: col * 10 + 10, top: row * 9 }]} />
          ))}
        </View>

        <View style={s.logoRing}>
          <LinearGradient colors={['#1A3A8F', '#2E6CB8', '#4A90D9']} style={s.logoCircle}>
            <Ionicons name="analytics" size={28} color="#FFFFFF" />
          </LinearGradient>
        </View>

        <Text style={s.headerTitle}>Vos profils idéaux</Text>
        <Text style={s.headerSub}>
          Basé sur vos réponses, voici les métiers qui vous correspondent le mieux
        </Text>

        {/* Toggle Recommandés / Tous */}
        <View style={s.toggleWrap}>
          <TouchableOpacity
            style={[s.tab, !showAllProfiles && s.tabActive]}
            onPress={() => setShowAllProfiles(false)}
            activeOpacity={0.8}
          >
            <Ionicons name="star" size={14} color={!showAllProfiles ? '#0A1535' : 'rgba(255,255,255,0.55)'} />
            <Text style={[s.tabText, !showAllProfiles && s.tabTextActive]}>
              Recommandés ({results.length})
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[s.tab, showAllProfiles && s.tabActive]}
            onPress={() => setShowAllProfiles(true)}
            activeOpacity={0.8}
          >
            <Ionicons name="list" size={14} color={showAllProfiles ? '#0A1535' : 'rgba(255,255,255,0.55)'} />
            <Text style={[s.tabText, showAllProfiles && s.tabTextActive]}>
              Tous les profils ({allProfiles.length})
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Liseré bleu */}
      <View style={s.cardLine} />

      {/* Carte blanche scrollable */}
      <ScrollView style={s.card} showsVerticalScrollIndicator={false}>
        {displayProfiles.map((item) => {
          const profile = 'profile' in item ? item.profile : item;
          const score = 'score' in item && typeof item.score === 'number' ? item.score : null;
          const rank  = 'rank'  in item && typeof item.rank  === 'number' ? item.rank  : null;
          const isSelected = selectedProfileId === profile.id;

          return (
            <TouchableOpacity
              key={profile.id}
              style={[s.profileCard, isSelected && s.profileCardSelected]}
              onPress={() => setSelectedProfileId(profile.id)}
              activeOpacity={0.85}
            >
              {/* Badges rang / score / CFPAM + indicateur sélection */}
              <View style={s.profileHead}>
                {rank !== null && (
                  <View style={s.rankBadge}>
                    <Text style={s.rankText}>#{rank}</Text>
                  </View>
                )}
                {score !== null && (
                  <View style={s.scoreBadge}>
                    <Ionicons name="trending-up" size={11} color="#1A3A8F" />
                    <Text style={s.scoreText}>{score.toFixed(0)}%</Text>
                  </View>
                )}
                {profile.is_cfpam && (
                  <View style={s.cfpamBadge}>
                    <Ionicons name="shield-checkmark" size={11} color="#0F6E56" />
                    <Text style={s.cfpamText}>CFPAM</Text>
                  </View>
                )}
                <View style={[s.selCircle, isSelected && s.selCircleSel]}>
                  {isSelected && <Ionicons name="checkmark" size={13} color="#fff" />}
                </View>
              </View>

              <Text style={s.profileName}>{profile.nom}</Text>

              <View style={s.profileMeta}>
                <View style={s.metaItem}>
                  <Ionicons name="folder" size={12} color="#7FA5D0" />
                  <Text style={s.metaText}>{profile.secteur}</Text>
                </View>
                <View style={s.metaItem}>
                  <Ionicons name="school" size={12} color="#7FA5D0" />
                  <Text style={s.metaText}>{profile.niveau_minimum}</Text>
                </View>
              </View>

              {profile.description && (
                <Text style={s.profileDesc} numberOfLines={3}>{profile.description}</Text>
              )}

              {profile.debouches && profile.debouches.length > 0 && (
                <View style={s.debouches}>
                  <Text style={s.debLabel}>Débouchés :</Text>
                  {profile.debouches.slice(0, 3).map((d: string, i: number) => (
                    <View key={i} style={s.debPill}>
                      <Text style={s.debPillText}>{d}</Text>
                    </View>
                  ))}
                  {profile.debouches.length > 3 && (
                    <Text style={s.debMore}>+{profile.debouches.length - 3} autres</Text>
                  )}
                </View>
              )}
            </TouchableOpacity>
          );
        })}

        {displayProfiles.length === 0 && (
          <View style={s.empty}>
            <Ionicons name="search-outline" size={48} color="#D4E3F5" />
            <Text style={s.emptyText}>Aucun profil disponible</Text>
          </View>
        )}

        <View style={{ height: 16 }} />
      </ScrollView>

      {/* Bouton action fixe */}
      <View style={s.actionBox}>
        <TouchableOpacity
          style={[s.btnChoose, !selectedProfileId && s.btnDisabled]}
          onPress={handleSelectProfile}
          disabled={!selectedProfileId || isLoading}
          activeOpacity={0.85}
        >
          {isLoading
            ? <ActivityIndicator color="#fff" size="small" />
            : <>
                <Text style={s.btnChooseText}>Choisir ce profil</Text>
                <Ionicons name="arrow-forward" size={15} color={selectedProfileId ? '#fff' : '#7FA5D0'} />
              </>
          }
        </TouchableOpacity>
        <Text style={s.hint}>Vous pourrez consulter la roadmap de ce profil</Text>
      </View>

      {/* Dots progression */}
      <View style={s.progressHint}>
        {[0,1,2,3,4].map(i => (
          <View key={i} style={[s.dot, i < 3 && s.dotDone, i === 3 && s.dotActive]} />
        ))}
      </View>

      <AlertModal
        visible={alert.visible} type={alert.type}
        title={alert.title} message={alert.message}
        onClose={() => setAlert({ ...alert, visible: false })}
      />
    </View>
  );
};

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#040D24' },

  diagLeft:   { position: 'absolute', top: 0, left: -80, width: W * 0.55, height: H * 0.50, backgroundColor: 'rgba(46,108,184,0.12)', transform: [{ skewX: '18deg' }], zIndex: 0 },
  diagRight:  { position: 'absolute', top: 0, right: -80, width: W * 0.55, height: H * 0.50, backgroundColor: 'rgba(46,108,184,0.12)', transform: [{ skewX: '-18deg' }], zIndex: 0 },
  centerGlow: { position: 'absolute', top: H * 0.03, left: W / 2 - 90, width: 180, height: 180, borderRadius: 90, backgroundColor: 'rgba(74,144,217,0.08)', zIndex: 0 },

  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#040D24' },
  loadingText: { marginTop: 16, fontSize: 15, color: '#4A90D9' },

  header: { paddingTop: 28, paddingBottom: 16, paddingHorizontal: 20, alignItems: 'center', position: 'relative', zIndex: 1 },

  africaWrap: { position: 'absolute', top: 16, left: W / 2 - 55, width: 110, height: 100, opacity: 0.06, zIndex: 0 },
  africaDot:  { position: 'absolute', width: 4, height: 4, borderRadius: 2, backgroundColor: '#FFFFFF' },

  logoRing:   { width: 72, height: 72, borderRadius: 36, backgroundColor: 'rgba(255,255,255,0.08)', borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.14)', alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  logoCircle: { width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center' },

  headerTitle: { fontSize: 20, fontWeight: '800', color: '#FFFFFF', textAlign: 'center', marginBottom: 4 },
  headerSub:   { fontSize: 12, color: 'rgba(255,255,255,0.50)', textAlign: 'center', lineHeight: 18, marginBottom: 14, paddingHorizontal: 16 },

  /* Toggle */
  toggleWrap:    { flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.09)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.14)', borderRadius: 12, padding: 4, width: '100%', gap: 4 },
  tab:           { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5, paddingVertical: 8, borderRadius: 9 },
  tabActive:     { backgroundColor: '#FFFFFF' },
  tabText:       { fontSize: 11, fontWeight: '700', color: 'rgba(255,255,255,0.55)' },
  tabTextActive: { color: '#0A1535' },

  cardLine: { height: 3, backgroundColor: '#2E6CB8', shadowColor: '#4A90D9', shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.7, shadowRadius: 8, elevation: 6, zIndex: 2 },

  card: { flex: 1, backgroundColor: '#FFFFFF', zIndex: 2, paddingHorizontal: 14, paddingTop: 14 },

  /* Profile card */
  profileCard:         { backgroundColor: '#F8FAFF', borderRadius: 14, padding: 14, marginBottom: 10, borderWidth: 2, borderColor: 'transparent' },
  profileCardSelected: { backgroundColor: 'rgba(26,58,143,0.04)', borderColor: '#1A3A8F' },

  profileHead: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8 },
  rankBadge:   { backgroundColor: '#1A3A8F', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 99 },
  rankText:    { fontSize: 10, fontWeight: '800', color: '#FFFFFF' },
  scoreBadge:  { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: 'rgba(26,58,143,0.12)', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 99 },
  scoreText:   { fontSize: 10, fontWeight: '800', color: '#1A3A8F' },
  cfpamBadge:  { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: 'rgba(15,110,86,0.10)', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 99 },
  cfpamText:   { fontSize: 10, fontWeight: '700', color: '#0F6E56' },
  selCircle:   { marginLeft: 'auto', width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: '#D4E3F5', alignItems: 'center', justifyContent: 'center' },
  selCircleSel:{ backgroundColor: '#1A3A8F', borderColor: '#1A3A8F' },

  profileName: { fontSize: 15, fontWeight: '800', color: '#0A1535', marginBottom: 6 },
  profileMeta: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 6 },
  metaItem:    { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaText:    { fontSize: 11, color: '#7FA5D0' },
  profileDesc: { fontSize: 12, color: '#4A6FA8', lineHeight: 18, marginBottom: 8 },

  debouches:   { flexDirection: 'row', flexWrap: 'wrap', gap: 5, alignItems: 'center', marginTop: 4 },
  debLabel:    { fontSize: 11, fontWeight: '700', color: '#4A6FA8' },
  debPill:     { backgroundColor: '#EBF2FF', borderRadius: 99, paddingHorizontal: 9, paddingVertical: 3 },
  debPillText: { fontSize: 10, color: '#1A3A8F', fontWeight: '600' },
  debMore:     { fontSize: 10, color: '#7FA5D0', fontStyle: 'italic' },

  empty:     { alignItems: 'center', paddingVertical: 48, gap: 10 },
  emptyText: { fontSize: 14, color: '#7FA5D0' },

  /* Action */
  actionBox:     { backgroundColor: '#FFFFFF', paddingHorizontal: 16, paddingTop: 12, paddingBottom: 8, zIndex: 2 },
  btnChoose:     { width: '100%', paddingVertical: 13, borderRadius: 12, backgroundColor: '#1A3A8F', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, shadowColor: '#1A3A8F', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.28, shadowRadius: 10, elevation: 6 },
  btnDisabled:   { backgroundColor: '#D4E3F5', shadowOpacity: 0, elevation: 0 },
  btnChooseText: { fontSize: 14, fontWeight: '800', color: '#FFFFFF' },
  hint:          { textAlign: 'center', fontSize: 11, color: '#7FA5D0', marginTop: 8 },

  /* Dots */
  progressHint: { flexDirection: 'row', justifyContent: 'center', gap: 5, paddingVertical: 10, backgroundColor: '#FFFFFF', zIndex: 2 },
  dot:          { width: 6, height: 6, borderRadius: 3, backgroundColor: '#D4E3F5' },
  dotDone:      { backgroundColor: '#1A3A8F' },
  dotActive:    { backgroundColor: '#2E6CB8', width: 18 },
});