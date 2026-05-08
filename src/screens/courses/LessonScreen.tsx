import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Modal,
  StatusBar,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { WebView } from 'react-native-webview';
import { useCourseStore } from '../../store/courseStore';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

const { width: W } = Dimensions.get('window');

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

interface LessonScreenProps {
  navigation: any;
  route: any;
}

export const LessonScreen: React.FC<LessonScreenProps> = ({ navigation, route }) => {
  const { lessonId } = route.params;
  const { currentLesson, fetchLesson, completeLesson, fetchChapterLessons } = useCourseStore();
  const [showVideo, setShowVideo] = useState(false);
  const [completing, setCompleting] = useState(false);
  const [showWebView, setShowWebView] = useState(false);

  useEffect(() => { fetchLesson(lessonId); }, [lessonId]);

  const handleComplete = async () => {
    if (!currentLesson) return;
    setCompleting(true);
    try {
      await completeLesson(lessonId);
      if (currentLesson.chapter?.id) {
        await fetchChapterLessons(currentLesson.chapter.id);
      }
      Alert.alert('Leçon terminée 🎉', 'Votre progression a été enregistrée.', [
        {
          text: 'Continuer',
          onPress: () => {
            if (currentLesson?.next_lesson?.id) {
              navigation.replace('Lesson', { lessonId: currentLesson.next_lesson.id });
            } else {
              navigation.goBack();
            }
          },
        },
      ]);
    } catch (error: any) {
      Alert.alert('Erreur', error.message || 'Erreur lors de la validation');
    } finally {
      setCompleting(false);
    }
  };

  const getEmbedUrl = (url: string) => {
    if (url.includes('youtube.com/watch')) {
      const videoId = url.split('v=')[1]?.split('&')[0];
      return `https://www.youtube.com/embed/${videoId}`;
    }
    if (url.includes('youtu.be/')) {
      const videoId = url.split('youtu.be/')[1]?.split('?')[0];
      return `https://www.youtube.com/embed/${videoId}`;
    }
    return url;
  };

  /* ── Écran de chargement ── */
  if (!currentLesson) {
    return (
      <SafeAreaProvider>
        <StatusBar barStyle="light-content" />
        <SafeAreaView style={s.root}>
          <LinearGradient
            colors={['#040D24', '#0A1535', '#0D2060', '#1A3A8F']}
            start={{ x: 0.5, y: 1 }}
            end={{ x: 0.5, y: 0 }}
            style={s.loadingHeader}
          >
            <TouchableOpacity style={s.backButton} onPress={() => navigation.goBack()}>
              <View style={s.backCircle}>
                <Ionicons name="arrow-back" size={18} color="#FFFFFF" />
              </View>
            </TouchableOpacity>
            <ActivityIndicator color="#4A90D9" style={{ marginTop: 24 }} />
          </LinearGradient>
        </SafeAreaView>
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
      <StatusBar barStyle="light-content" />
      <SafeAreaView style={s.root}>

        {/* ── HEADER ── */}
        <LinearGradient
          colors={['#040D24', '#0A1535', '#0D2060', '#1A3A8F']}
          start={{ x: 0.5, y: 1 }}
          end={{ x: 0.5, y: 0 }}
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

          {/* Barre top : retour + badge complété */}
          <View style={s.headerTopRow}>
            <TouchableOpacity onPress={() => navigation.goBack()} activeOpacity={0.7}>
              <View style={s.backCircle}>
                <Ionicons name="arrow-back" size={18} color="#FFFFFF" />
              </View>
            </TouchableOpacity>

            {currentLesson.is_completed && (
              <View style={s.completedBadge}>
                <Ionicons name="checkmark-circle" size={14} color="#22C55E" />
                <Text style={s.completedText}>Complétée</Text>
              </View>
            )}
          </View>

          {/* Titre */}
          <Text style={s.headerLabel}>Leçon</Text>
          <Text style={s.headerTitle} numberOfLines={3}>{currentLesson.titre}</Text>

          {/* Pills */}
          <View style={s.statRow}>
            {currentLesson.duree_minutes > 0 && (
              <View style={s.statPill}>
                <Ionicons name="time-outline" size={12} color="rgba(255,255,255,0.8)" />
                <Text style={s.statPillText}>{currentLesson.duree_minutes} min</Text>
              </View>
            )}
            {currentLesson.url_video && (
              <View style={s.statPill}>
                <Ionicons name="videocam" size={12} color="#4A90D9" />
                <Text style={[s.statPillText, { color: '#4A90D9' }]}>Vidéo</Text>
              </View>
            )}
            {currentLesson.url_web && (
              <View style={s.statPill}>
                <Ionicons name="globe" size={12} color="#764ba2" />
                <Text style={[s.statPillText, { color: '#C4B5F4' }]}>Cours web</Text>
              </View>
            )}
          </View>
        </LinearGradient>

        {/* Liseré */}
        <View style={s.cardLine} />

        {/* ── Contenu ── */}
        <ScrollView
          style={s.scrollArea}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={s.scrollContent}
        >
          {/* ── Vidéo ── */}
          {currentLesson.url_video && (
            <View style={s.section}>
              <Text style={s.sectionLabel}>
                <Ionicons name="videocam" size={13} color="#1A3A8F" /> Vidéo du cours
              </Text>
              <View style={s.videoCard}>
                {showVideo ? (
                  <WebView
                    source={{ uri: getEmbedUrl(currentLesson.url_video) }}
                    style={{ height: 210 }}
                    allowsFullscreenVideo
                    mediaPlaybackRequiresUserAction={false}
                    javaScriptEnabled
                    domStorageEnabled
                    startInLoadingState
                  />
                ) : (
                  <TouchableOpacity style={s.videoPlaceholder} onPress={() => setShowVideo(true)}>
                    {/* Fond dégradé foncé */}
                    <LinearGradient
                      colors={['#040D24', '#0D2060']}
                      style={StyleSheet.absoluteFill}
                    />
                    {/* Points Afrique en filigrane dans la preview vidéo */}
                    <View style={s.videoAfricaWrap} pointerEvents="none">
                      {AFRICA_DOTS.map(([col, row], i) => (
                        <View key={i} style={[s.videoAfricaDot, { left: col * 10, top: row * 9 }]} />
                      ))}
                    </View>
                    <View style={s.playRing}>
                      <Ionicons name="play" size={32} color="#FFFFFF" />
                    </View>
                    <Text style={s.videoPlayText}>Regarder la vidéo</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          )}

          {/* ── Cours en ligne ── */}
          {currentLesson.url_web && (
            <View style={s.section}>
              <Text style={s.sectionLabel}>
                <Ionicons name="globe" size={13} color="#1A3A8F" /> Cours en ligne
              </Text>
              <TouchableOpacity
                style={s.webCard}
                onPress={() => setShowWebView(true)}
                activeOpacity={0.75}
              >
                <View style={s.webIconBox}>
                  <Ionicons name="globe" size={22} color="#764ba2" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={s.webCardTitle}>Ouvrir le cours</Text>
                  <Text style={s.webCardUrl} numberOfLines={1}>{currentLesson.url_web}</Text>
                </View>
                <View style={s.webArrow}>
                  <Ionicons name="arrow-forward" size={16} color="#1A3A8F" />
                </View>
              </TouchableOpacity>
            </View>
          )}

          {/* ── Contenu texte ── */}
          {currentLesson.contenu_texte && (
            <View style={s.section}>
              <Text style={s.sectionLabel}>
                <Ionicons name="document-text" size={13} color="#1A3A8F" /> Contenu de la leçon
              </Text>
              <View style={s.textCard}>
                <Text style={s.contentText}>{currentLesson.contenu_texte}</Text>
              </View>
            </View>
          )}

          {/* ── Navigation précédent / suivant ── */}
          <View style={s.navRow}>
            {currentLesson.previous_lesson?.id ? (
              <TouchableOpacity
                style={s.navBtn}
                onPress={() => navigation.replace('Lesson', { lessonId: currentLesson.previous_lesson?.id })}
                activeOpacity={0.75}
              >
                <Ionicons name="arrow-back" size={16} color="#1A3A8F" />
                <Text style={s.navBtnText}>Précédente</Text>
              </TouchableOpacity>
            ) : <View style={{ flex: 1 }} />}

            <View style={{ flex: 1 }} />

            {currentLesson.next_lesson?.id ? (
              <TouchableOpacity
                style={[s.navBtn, { flexDirection: 'row-reverse' }]}
                onPress={() => navigation.replace('Lesson', { lessonId: currentLesson.next_lesson?.id })}
                activeOpacity={0.75}
              >
                <Ionicons name="arrow-forward" size={16} color="#1A3A8F" />
                <Text style={s.navBtnText}>Suivante</Text>
              </TouchableOpacity>
            ) : <View style={{ flex: 1 }} />}
          </View>

          {/* ── Bouton Terminer ── */}
          {!currentLesson.is_completed ? (
            <TouchableOpacity
              style={[s.completeBtn, completing && s.completeBtnDisabled]}
              onPress={handleComplete}
              disabled={completing}
              activeOpacity={0.8}
            >
              <LinearGradient
                colors={completing ? ['#EBF2FF', '#EBF2FF'] : ['#0D2060', '#1A3A8F', '#2E6CB8']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={s.completeBtnGradient}
              >
                {completing ? (
                  <ActivityIndicator size="small" color="#1A3A8F" />
                ) : (
                  <>
                    <Ionicons name="checkmark-circle-outline" size={20} color="#FFFFFF" />
                    <Text style={s.completeBtnText}>Marquer comme terminée</Text>
                  </>
                )}
              </LinearGradient>
            </TouchableOpacity>
          ) : (
            <View style={s.doneBox}>
              <Ionicons name="checkmark-circle" size={20} color="#22C55E" />
              <Text style={s.doneText}>Leçon déjà complétée</Text>
            </View>
          )}
        </ScrollView>

        {/* ── Modal WebView ── */}
        <Modal
          visible={showWebView}
          animationType="slide"
          onRequestClose={() => setShowWebView(false)}
        >
          <View style={s.modalWrapper}>
            {/* Header du modal */}
            <LinearGradient
              colors={['#040D24', '#0A1535', '#1A3A8F']}
              style={s.modalHeader}
            >
              <TouchableOpacity style={s.closeBtn} onPress={() => setShowWebView(false)}>
                <View style={s.closeCircle}>
                  <Ionicons name="close" size={18} color="#1A3A8F" />
                </View>
              </TouchableOpacity>
              <Text style={s.modalTitle} numberOfLines={1}>{currentLesson.titre}</Text>
              <View style={{ width: 36 }} />
            </LinearGradient>
            <View style={{ height: 3, backgroundColor: '#2E6CB8' }} />
            <WebView
              source={{ uri: currentLesson.url_web || '' }}
              style={{ flex: 1 }}
              startInLoadingState
              javaScriptEnabled
              domStorageEnabled
              allowsInlineMediaPlayback
              scalesPageToFit
            />
          </View>
        </Modal>
      </SafeAreaView>
    </SafeAreaProvider>
  );
};

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#040D24' },

  /* Header */
  loadingHeader: {
    paddingTop: 16, paddingBottom: 40, paddingHorizontal: 24,
  },
  header: {
    paddingTop: 16, paddingBottom: 28,
    paddingHorizontal: 24,
    position: 'relative', overflow: 'hidden',
  },
  diagLeft: {
    position: 'absolute', top: 0, left: -80,
    width: W * 0.55, height: '100%',
    backgroundColor: 'rgba(46,108,184,0.12)',
    transform: [{ skewX: '18deg' }], zIndex: 0,
  },
  diagRight: {
    position: 'absolute', top: 0, right: -80,
    width: W * 0.55, height: '100%',
    backgroundColor: 'rgba(46,108,184,0.12)',
    transform: [{ skewX: '-18deg' }], zIndex: 0,
  },
  centerGlow: {
    position: 'absolute', top: 0, left: W / 2 - 100,
    width: 200, height: 200, borderRadius: 100,
    backgroundColor: 'rgba(74,144,217,0.07)', zIndex: 0,
  },
  africaWrap: {
    position: 'absolute', top: 20, right: 24,
    width: 100, height: 100, opacity: 0.07, zIndex: 0,
  },
  africaDot: {
    position: 'absolute', width: 4, height: 4,
    borderRadius: 2, backgroundColor: '#FFFFFF',
  },

  headerTopRow: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', marginBottom: 16, zIndex: 1,
  },
  backButton: { marginBottom: 16, alignSelf: 'flex-start', zIndex: 1 },
  backCircle: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center', justifyContent: 'center',
  },
  completedBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    backgroundColor: 'rgba(34,197,94,0.15)',
    borderWidth: 1, borderColor: 'rgba(34,197,94,0.35)',
    borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4,
  },
  completedText: { fontSize: 11, fontWeight: '700', color: '#4ADE80' },

  headerLabel: {
    fontSize: 11, fontWeight: '600',
    color: 'rgba(255,255,255,0.45)',
    textTransform: 'uppercase', letterSpacing: 1.5, marginBottom: 4, zIndex: 1,
  },
  headerTitle: {
    fontSize: 20, fontWeight: '800', color: '#FFFFFF',
    letterSpacing: 0.2, marginBottom: 14, zIndex: 1, lineHeight: 26,
  },
  statRow: { flexDirection: 'row', gap: 8, zIndex: 1 },
  statPill: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    backgroundColor: 'rgba(255,255,255,0.09)',
    paddingHorizontal: 12, paddingVertical: 5,
    borderRadius: 20, borderWidth: 1, borderColor: 'rgba(255,255,255,0.14)',
  },
  statPillText: { fontSize: 12, fontWeight: '600', color: 'rgba(255,255,255,0.80)' },

  /* Liseré */
  cardLine: { height: 3, backgroundColor: '#2E6CB8' },

  /* Scroll */
  scrollArea: { flex: 1, backgroundColor: '#F4F8FF' },
  scrollContent: { padding: 16, paddingBottom: 48 },

  section: { marginBottom: 16 },
  sectionLabel: {
    fontSize: 11, fontWeight: '700', color: '#1A3A8F',
    textTransform: 'uppercase', letterSpacing: 1,
    marginBottom: 8,
  },

  /* Vidéo */
  videoCard: {
    borderRadius: 16, overflow: 'hidden',
    shadowColor: '#1A3A8F',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12, shadowRadius: 10, elevation: 4,
  },
  videoPlaceholder: {
    height: 200, alignItems: 'center', justifyContent: 'center',
    backgroundColor: '#040D24',
  },
  videoAfricaWrap: {
    position: 'absolute', bottom: 10, right: 16,
    width: 100, height: 100, opacity: 0.12,
  },
  videoAfricaDot: {
    position: 'absolute', width: 4, height: 4,
    borderRadius: 2, backgroundColor: '#FFFFFF',
  },
  playRing: {
    width: 72, height: 72, borderRadius: 36,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderWidth: 2, borderColor: 'rgba(255,255,255,0.30)',
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 12,
  },
  videoPlayText: { fontSize: 13, color: 'rgba(255,255,255,0.80)', fontWeight: '600' },

  /* Cours web */
  webCard: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#FFFFFF', borderRadius: 14,
    padding: 14,
    shadowColor: '#1A3A8F',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07, shadowRadius: 6, elevation: 2,
  },
  webIconBox: {
    width: 44, height: 44, borderRadius: 12,
    backgroundColor: 'rgba(118,75,162,0.10)',
    alignItems: 'center', justifyContent: 'center', marginRight: 12,
  },
  webCardTitle: { fontSize: 13, fontWeight: '700', color: '#0A1535', marginBottom: 2 },
  webCardUrl: { fontSize: 11, color: '#7FA5D0' },
  webArrow: {
    width: 32, height: 32, borderRadius: 10,
    backgroundColor: '#EBF2FF',
    alignItems: 'center', justifyContent: 'center',
  },

  /* Texte */
  textCard: {
    backgroundColor: '#FFFFFF', borderRadius: 14,
    padding: 16,
    shadowColor: '#1A3A8F',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06, shadowRadius: 6, elevation: 2,
  },
  contentText: { fontSize: 14, color: '#334155', lineHeight: 22 },

  /* Navigation */
  navRow: {
    flexDirection: 'row', alignItems: 'center',
    marginBottom: 16,
  },
  navBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: '#FFFFFF', borderRadius: 12,
    paddingHorizontal: 14, paddingVertical: 10,
    shadowColor: '#1A3A8F',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06, shadowRadius: 4, elevation: 1,
  },
  navBtnText: { fontSize: 13, fontWeight: '700', color: '#1A3A8F' },

  /* Bouton compléter */
  completeBtn: { borderRadius: 16, overflow: 'hidden', marginBottom: 8 },
  completeBtnDisabled: { opacity: 0.6 },
  completeBtnGradient: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 10, paddingVertical: 16,
    shadowColor: '#1A3A8F', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.30, shadowRadius: 10, elevation: 6,
  },
  completeBtnText: { fontSize: 15, fontWeight: '800', color: '#FFFFFF' },

  doneBox: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 8, paddingVertical: 14,
    backgroundColor: 'rgba(34,197,94,0.08)',
    borderRadius: 14, borderWidth: 1, borderColor: 'rgba(34,197,94,0.20)',
  },
  doneText: { fontSize: 14, fontWeight: '700', color: '#16A34A' },

  /* Modal WebView */
  modalWrapper: { flex: 1, backgroundColor: '#040D24' },
  modalHeader: {
    flexDirection: 'row', alignItems: 'center',
    paddingTop: 56, paddingBottom: 16, paddingHorizontal: 20,
  },
  closeBtn: { marginRight: 12 },
  closeCircle: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.90)',
    alignItems: 'center', justifyContent: 'center',
  },
  modalTitle: {
    flex: 1, fontSize: 16, fontWeight: '800',
    color: '#FFFFFF', letterSpacing: 0.2,
  },
});