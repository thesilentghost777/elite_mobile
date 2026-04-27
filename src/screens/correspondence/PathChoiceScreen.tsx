import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  ScrollView, ActivityIndicator, Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { AlertModal } from '../../components';
import { useCorrespondenceStore } from '../../store/correspondenceStore';
import { useAuthStore } from '../../store/authStore';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

const { width: W, height: H } = Dimensions.get('window');

const AFRICA_DOTS: [number, number][] = [
  [3,0],[4,0],[5,0],[2,1],[3,1],[4,1],[5,1],[6,1],
  [1,2],[2,2],[3,2],[4,2],[5,2],[6,2],[7,2],
  [1,3],[2,3],[3,3],[4,3],[5,3],[6,3],[7,3],
  [2,4],[3,4],[4,4],[5,4],[6,4],[7,4],
  [2,5],[3,5],[4,5],[5,5],[6,5],
  [3,6],[4,6],[5,6],[3,7],[4,7],[5,7],[4,8],[5,8],[4,9],
];

const PATH_OPTIONS = [
  {
    mode: 'bourse' as const,
    title: 'Obtenir une bourse',
    description: "Bénéficiez d'une aide financière pour votre formation. Vous pourrez soumettre votre demande de bourse depuis votre tableau de bord.",
    icon: 'gift-outline' as const,
    features: ['Réduction sur les frais de formation', 'Accompagnement personnalisé', 'Formation présentielle & en ligne', 'Demande de bourse depuis le Dashboard'],
    badge: 'Aide financière',
    badgeColor: '#F59E0B',
  },
  {
    mode: 'standard' as const,
    title: 'Parcours standard',
    description: 'Accédez directement à la formation aux prix standard. Formation présentielle et en ligne incluse.',
    icon: 'rocket-outline' as const,
    features: ['Accès immédiat à la formation', 'Cours vidéo & présentiel', 'Supports PDF & quiz interactifs', 'Suivi de progression'],
    badge: null,
    badgeColor: null,
  },
];

interface Props { navigation: any }

export const PathChoiceScreen: React.FC<Props> = ({ navigation }) => {
  const [selectedMode, setSelectedMode] = useState<'bourse' | 'standard' | null>(null);
  const { choosePath, isLoading } = useCorrespondenceStore();
  const { refreshProfile } = useAuthStore();

  const [alert, setAlert] = useState<{
    visible: boolean; type: 'success' | 'error'; title: string; message: string;
  }>({ visible: false, type: 'error', title: '', message: '' });

  const navigateToRoadmap = () => {
    navigation.reset({
      index: 0,
      routes: [{ name: 'MainTabs', state: { routes: [{ name: 'Roadmap' }], index: 0 } }],
    });
  };

  const handleConfirm = async () => {
    if (!selectedMode) {
      setAlert({ visible: true, type: 'error', title: 'Sélection requise', message: 'Veuillez choisir un mode de parcours.' });
      return;
    }
    try {
      await choosePath('presentiel');
      await refreshProfile();
      setAlert({ visible: true, type: 'success', title: 'Parcours configuré', message: 'Votre parcours a été enregistré avec succès !' });
      setTimeout(() => navigateToRoadmap(), 1500);
    } catch (error: any) {
      setAlert({ visible: true, type: 'error', title: 'Erreur', message: error.message || 'Erreur lors du choix du parcours.' });
    }
  };

  if (isLoading) {
    return (
      <View style={s.loadingContainer}>
        <ActivityIndicator size="large" color="#2E6CB8" />
        <Text style={s.loadingText}>Configuration en cours...</Text>
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <SafeAreaView style={s.root}>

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
          <View style={s.africaWrap} pointerEvents="none">
            {AFRICA_DOTS.map(([col, row], i) => (
              <View key={i} style={[s.africaDot, { left: col * 10 + 10, top: row * 9 }]} />
            ))}
          </View>

          <View style={s.logoRing}>
            <LinearGradient colors={['#1A3A8F', '#2E6CB8', '#4A90D9']} style={s.logoCircle}>
              <Ionicons name="map-outline" size={28} color="#FFFFFF" />
            </LinearGradient>
          </View>
          <Text style={s.headerTitle}>Mode de parcours</Text>
          <Text style={s.headerSub}>Comment souhaitez-vous suivre votre formation ?</Text>
        </View>

        {/* Liseré bleu */}
        <View style={s.cardLine} />

        {/* Carte blanche */}
        <ScrollView style={s.card} showsVerticalScrollIndicator={false}>
          {PATH_OPTIONS.map((option) => {
            const isSel = selectedMode === option.mode;
            return (
              <TouchableOpacity
                key={option.mode}
                style={[s.optCard, isSel && s.optCardSel]}
                onPress={() => setSelectedMode(option.mode)}
                activeOpacity={0.85}
              >
                {/* En-tête : icône + badge + cercle sélection */}
                <View style={s.optHead}>
                  <View style={[s.optIcon, isSel && s.optIconSel]}>
                    <Ionicons
                      name={option.icon}
                      size={24}
                      color={isSel ? '#FFFFFF' : '#1A3A8F'}
                    />
                  </View>
                  {option.badge && (
                    <View style={[s.badge, { backgroundColor: option.badgeColor! }]}>
                      <Ionicons name="star" size={10} color="#fff" />
                      <Text style={s.badgeText}>{option.badge}</Text>
                    </View>
                  )}
                  <View style={[s.selCircle, isSel && s.selCircleSel]}>
                    {isSel && <Ionicons name="checkmark" size={13} color="#fff" />}
                  </View>
                </View>

                <Text style={s.optTitle}>{option.title}</Text>
                <Text style={s.optDesc}>{option.description}</Text>

                <View style={s.features}>
                  {option.features.map((feat, i) => (
                    <View key={i} style={s.featItem}>
                      <Ionicons
                        name="checkmark-circle"
                        size={14}
                        color={isSel ? '#1A3A8F' : '#D4E3F5'}
                      />
                      <Text style={[s.featText, isSel && s.featTextSel]}>{feat}</Text>
                    </View>
                  ))}
                </View>
              </TouchableOpacity>
            );
          })}

          {/* Info box */}
          <View style={s.infoBox}>
            <Ionicons name="information-circle" size={18} color="#2E6CB8" style={{ marginTop: 1 }} />
            <Text style={s.infoText}>
              Si vous choisissez la bourse, vous pourrez soumettre votre demande directement depuis votre tableau de bord après inscription.
            </Text>
          </View>

          <View style={{ height: 12 }} />
        </ScrollView>

        {/* Bouton fixe */}
        <View style={s.actionBox}>
          <TouchableOpacity
            style={[s.btnConfirm, !selectedMode && s.btnDisabled]}
            onPress={handleConfirm}
            disabled={!selectedMode || isLoading}
            activeOpacity={0.85}
          >
            {isLoading
              ? <ActivityIndicator color="#fff" size="small" />
              : <>
                  <Text style={s.btnConfirmText}>Continuer</Text>
                  <Ionicons name="arrow-forward" size={15} color={selectedMode ? '#fff' : '#7FA5D0'} />
                </>
            }
          </TouchableOpacity>
        </View>

        {/* Dots progression — dernière étape */}
        <View style={s.progressHint}>
          {[0,1,2,3,4].map(i => (
            <View key={i} style={[s.dot, i < 4 && s.dotDone, i === 4 && s.dotActive]} />
          ))}
        </View>

        <AlertModal
          visible={alert.visible} type={alert.type}
          title={alert.title} message={alert.message}
          onClose={() => {
            setAlert({ ...alert, visible: false });
            if (alert.type === 'success') navigateToRoadmap();
          }}
        />
      </SafeAreaView>
    </SafeAreaProvider>
  );
};

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#040D24' },

  diagLeft:   { position: 'absolute', top: 0, left: -80, width: W * 0.55, height: H * 0.50, backgroundColor: 'rgba(46,108,184,0.12)', transform: [{ skewX: '18deg' }], zIndex: 0 },
  diagRight:  { position: 'absolute', top: 0, right: -80, width: W * 0.55, height: H * 0.50, backgroundColor: 'rgba(46,108,184,0.12)', transform: [{ skewX: '-18deg' }], zIndex: 0 },
  centerGlow: { position: 'absolute', top: H * 0.03, left: W / 2 - 90, width: 180, height: 180, borderRadius: 90, backgroundColor: 'rgba(74,144,217,0.08)', zIndex: 0 },

  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#040D24' },
  loadingText: { marginTop: 16, fontSize: 15, color: '#4A90D9' },

  header: { paddingTop: 28, paddingBottom: 18, paddingHorizontal: 20, alignItems: 'center', position: 'relative', zIndex: 1 },

  africaWrap: { position: 'absolute', top: 16, left: W / 2 - 55, width: 110, height: 100, opacity: 0.06, zIndex: 0 },
  africaDot:  { position: 'absolute', width: 4, height: 4, borderRadius: 2, backgroundColor: '#FFFFFF' },

  logoRing:    { width: 72, height: 72, borderRadius: 36, backgroundColor: 'rgba(255,255,255,0.08)', borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.14)', alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  logoCircle:  { width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { fontSize: 20, fontWeight: '800', color: '#FFFFFF', textAlign: 'center', marginBottom: 4 },
  headerSub:   { fontSize: 12, color: 'rgba(255,255,255,0.50)', textAlign: 'center', lineHeight: 18, paddingHorizontal: 16 },

  cardLine: { height: 3, backgroundColor: '#2E6CB8', shadowColor: '#4A90D9', shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.7, shadowRadius: 8, elevation: 6, zIndex: 2 },

  card: { flex: 1, backgroundColor: '#FFFFFF', zIndex: 2, paddingHorizontal: 14, paddingTop: 14 },

  /* Option cards */
  optCard:    { backgroundColor: '#F8FAFF', borderRadius: 14, padding: 14, marginBottom: 12, borderWidth: 2, borderColor: 'transparent' },
  optCardSel: { backgroundColor: 'rgba(26,58,143,0.04)', borderColor: '#1A3A8F' },

  optHead:    { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 },
  optIcon:    { width: 46, height: 46, borderRadius: 12, backgroundColor: 'rgba(26,58,143,0.10)', alignItems: 'center', justifyContent: 'center' },
  optIconSel: { backgroundColor: '#1A3A8F' },

  badge:     { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 9, paddingVertical: 4, borderRadius: 99 },
  badgeText: { fontSize: 10, fontWeight: '800', color: '#FFFFFF' },

  selCircle:    { marginLeft: 'auto', width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: '#D4E3F5', alignItems: 'center', justifyContent: 'center' },
  selCircleSel: { backgroundColor: '#1A3A8F', borderColor: '#1A3A8F' },

  optTitle: { fontSize: 15, fontWeight: '800', color: '#0A1535', marginBottom: 4 },
  optDesc:  { fontSize: 12, color: '#4A6FA8', lineHeight: 18, marginBottom: 10 },

  features: { gap: 6 },
  featItem:     { flexDirection: 'row', alignItems: 'center', gap: 7 },
  featText:     { fontSize: 12, color: '#7FA5D0' },
  featTextSel:  { color: '#1A3A8F', fontWeight: '600' },

  /* Info box */
  infoBox:  { flexDirection: 'row', alignItems: 'flex-start', gap: 8, backgroundColor: 'rgba(74,144,217,0.08)', borderWidth: 1, borderColor: 'rgba(74,144,217,0.20)', borderRadius: 12, padding: 12, marginTop: 2, marginBottom: 4 },
  infoText: { flex: 1, fontSize: 11, color: '#2E6CB8', lineHeight: 17 },

  /* Bouton */
  actionBox:      { backgroundColor: '#FFFFFF', paddingHorizontal: 16, paddingTop: 12, paddingBottom: 8, zIndex: 2 },
  btnConfirm:     { width: '100%', paddingVertical: 13, borderRadius: 12, backgroundColor: '#1A3A8F', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, shadowColor: '#1A3A8F', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.28, shadowRadius: 10, elevation: 6 },
  btnDisabled:    { backgroundColor: '#D4E3F5', shadowOpacity: 0, elevation: 0 },
  btnConfirmText: { fontSize: 14, fontWeight: '800', color: '#FFFFFF' },

  /* Dots */
  progressHint: { flexDirection: 'row', justifyContent: 'center', gap: 5, paddingVertical: 10, backgroundColor: '#FFFFFF', zIndex: 2 },
  dot:          { width: 6, height: 6, borderRadius: 3, backgroundColor: '#D4E3F5' },
  dotDone:      { backgroundColor: '#1A3A8F' },
  dotActive:    { backgroundColor: '#2E6CB8', width: 18 },
});