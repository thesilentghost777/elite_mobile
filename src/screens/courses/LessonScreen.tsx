import React, { useEffect, useState, useRef } from 'react';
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
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { WebView } from 'react-native-webview';
import { lessonVideoSource } from '../../utils/lessonVideoSource';
import { useCourseStore } from '../../store/courseStore';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

const { width: W, height: H } = Dimensions.get('window');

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

type StepKey = 1 | 2 | 3;

const THEORY_READER_SCRIPT = `
(function () {
  if (document.getElementById('elite-theory-complete')) return true;
  var section = document.createElement('section');
  section.id = 'elite-theory-complete';
  section.setAttribute('style', 'box-sizing:border-box;width:100%;padding:32px 18px 48px;background:#f8fafc;text-align:center;clear:both;');
  var hint = document.createElement('p');
  hint.textContent = 'Vous êtes arrivé à la fin du cours.';
  hint.setAttribute('style', 'margin:0 0 14px;color:#475569;font:600 15px Arial,sans-serif;');
  var button = document.createElement('button');
  button.type = 'button';
  button.textContent = 'Terminer et passer à l’explication';
  button.setAttribute('style', 'width:100%;max-width:520px;border:0;border-radius:14px;padding:16px 20px;background:#1a3a8f;color:#fff;font:700 16px Arial,sans-serif;box-shadow:0 5px 14px rgba(26,58,143,.25);');
  button.onclick = function () { window.ReactNativeWebView.postMessage('theory-complete'); };
  section.appendChild(hint);
  section.appendChild(button);
  document.body.appendChild(section);
  return true;
})();
`;

export const LessonScreen: React.FC<LessonScreenProps> = ({ navigation, route }) => {
  const { lessonId } = route.params;
  const { currentLesson, fetchLesson, completeLesson, fetchChapterLessons } = useCourseStore();

  const [currentStep, setCurrentStep] = useState<StepKey>(1);
  const [showExplanationVideo, setShowExplanationVideo] = useState(false);
  const [showPracticeVideo, setShowPracticeVideo] = useState(false);
  const [showFullscreenWeb, setShowFullscreenWeb] = useState(false);
  const [completing, setCompleting] = useState(false);

  const scrollRef = useRef<ScrollView>(null);

  useEffect(() => {
    fetchLesson(lessonId);
    setCurrentStep(1);
    setShowExplanationVideo(false);
    setShowPracticeVideo(false);
    setShowFullscreenWeb(false);
  }, [lessonId]);

  const handleComplete = async () => {
    if (!currentLesson) return;
    setCompleting(true);
    try {
      const response = await completeLesson(lessonId);
      const resData = response?.data || response;
      const targetModuleId = currentLesson.module?.id || currentLesson.chapter?.module?.id || currentLesson.chapter_id;
      if (targetModuleId) {
        try {
          await useCourseStore.getState().fetchModuleLessons(targetModuleId);
        } catch {}
      }

      const hasNextLesson = Boolean(currentLesson?.next_lesson?.id);
      const hasQuiz = resData?.has_quiz ?? (useCourseStore.getState().currentModule?.has_quiz ?? false);

      if (hasNextLesson) {
        Alert.alert(
          'Leçon terminée 🎉',
          'Félicitations ! Vous avez terminé toutes les étapes de cette leçon.',
          [
            {
              text: 'Leçon suivante ➔',
              onPress: () => {
                navigation.replace('Lesson', { lessonId: currentLesson.next_lesson!.id });
              },
            },
            {
              text: 'Retour au module',
              onPress: () => navigation.goBack(),
              style: 'cancel',
            },
          ]
        );
      } else {
        // Dernière leçon du module
        if (hasQuiz) {
          Alert.alert(
            'Toutes les leçons terminées ! 🏆',
            'Vous avez terminé toutes les leçons de ce module. Vous pouvez maintenant passer le quiz de fin pour valider le module.',
            [
              {
                text: 'Passer au Quiz du module ➔',
                onPress: () => {
                  navigation.replace('Quiz', { moduleId: targetModuleId, chapterId: targetModuleId });
                },
              },
              {
                text: 'Retour au module',
                onPress: () => navigation.goBack(),
                style: 'cancel',
              },
            ]
          );
        } else {
          Alert.alert(
            'Module validé 🎉',
            'Félicitations ! Toutes les leçons de ce module sont terminées. Ce module ne comportant pas de quiz, il est automatiquement validé et le module suivant est débloqué !',
            [
              {
                text: 'Terminer et Continuer ➔',
                onPress: () => navigation.goBack(),
              },
            ]
          );
        }
      }
    } catch (error: any) {
      Alert.alert('Erreur', error.message || 'Erreur lors de la validation');
    } finally {
      setCompleting(false);
    }
  };

  const goToStep = (step: StepKey) => {
    setCurrentStep(step);
    scrollRef.current?.scrollTo({ y: 0, animated: true });
  };

  const finishTheory = () => {
    setShowFullscreenWeb(false);
    setCurrentStep(2);
    setTimeout(() => scrollRef.current?.scrollTo({ y: 0, animated: false }), 0);
  };

  const getEmbedUrl = (url?: string) => {
    if (!url) return '';
    const trimmed = url.trim();
    if (trimmed.includes('youtube.com/watch')) {
      const videoId = trimmed.split('v=')[1]?.split('&')[0];
      return `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0&playsinline=1`;
    }
    if (trimmed.includes('youtu.be/')) {
      const videoId = trimmed.split('youtu.be/')[1]?.split('?')[0];
      return `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0&playsinline=1`;
    }
    if (trimmed.includes('youtube.com/embed/')) {
      return trimmed.includes('?') ? trimmed : `${trimmed}?autoplay=1&rel=0&playsinline=1`;
    }
    return trimmed;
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

  const explanationVideoUrl = currentLesson.url_video_explication || currentLesson.url_video;
  const practiceVideoUrl = currentLesson.url_video_pratique || currentLesson.url_video;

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

          {/* Barre top : retour + chapitre + badge complété */}
          <View style={s.headerTopRow}>
            <TouchableOpacity onPress={() => navigation.goBack()} activeOpacity={0.7}>
              <View style={s.backCircle}>
                <Ionicons name="arrow-back" size={18} color="#FFFFFF" />
              </View>
            </TouchableOpacity>

            <View style={s.headerMetaRight}>
              {(currentLesson.module?.nom || currentLesson.chapter?.nom) ? (
                <View style={s.chapterPill}>
                  <Ionicons name="book-outline" size={11} color="#C4B5F4" />
                  <Text style={s.chapterPillText} numberOfLines={1}>
                    {currentLesson.module?.nom || currentLesson.chapter?.nom}
                  </Text>
                </View>
              ) : null}

              {currentLesson.is_completed && (
                <View style={s.completedBadge}>
                  <Ionicons name="checkmark-circle" size={13} color="#22C55E" />
                  <Text style={s.completedText}>Validée</Text>
                </View>
              )}
            </View>
          </View>

          {/* Titre leçon */}
          <Text style={s.headerLabel}>Leçon en 3 parties</Text>
          <Text style={s.headerTitle} numberOfLines={2}>{currentLesson.titre}</Text>

          {/* ══════════════════════════════════════════
              STEPPER INTERACTIF (1 - Théorie | 2 - Explication | 3 - Pratique)
          ══════════════════════════════════════════ */}
          <View style={s.stepperContainer}>
            {/* Step 1 : Théorie */}
            <TouchableOpacity
              style={[s.stepTab, currentStep === 1 && s.stepTabActive]}
              onPress={() => goToStep(1)}
              activeOpacity={0.8}
            >
              <View style={[
                s.stepCircle,
                currentStep === 1 && s.stepCircleActive,
                currentStep > 1 && s.stepCircleDone,
              ]}>
                {currentStep > 1 ? (
                  <Ionicons name="checkmark" size={13} color="#FFFFFF" />
                ) : (
                  <Ionicons name="document-text" size={13} color={currentStep === 1 ? '#FFFFFF' : '#7FA5D0'} />
                )}
              </View>
              <View style={s.stepTextWrap}>
                <Text style={[s.stepNumberText, currentStep === 1 && s.stepNumberTextActive]}>1. Théorie</Text>
                <Text style={[s.stepSubtitle, currentStep === 1 && s.stepSubtitleActive]}>Cours HTML</Text>
              </View>
            </TouchableOpacity>

            <View style={[s.stepLine, currentStep >= 2 && s.stepLineActive]} />

            {/* Step 2 : Explication */}
            <TouchableOpacity
              style={[s.stepTab, currentStep === 2 && s.stepTabActive]}
              onPress={() => goToStep(2)}
              activeOpacity={0.8}
            >
              <View style={[
                s.stepCircle,
                currentStep === 2 && s.stepCircleActive,
                currentStep > 2 && s.stepCircleDone,
              ]}>
                {currentStep > 2 ? (
                  <Ionicons name="checkmark" size={13} color="#FFFFFF" />
                ) : (
                  <Ionicons name="videocam" size={13} color={currentStep === 2 ? '#FFFFFF' : '#7FA5D0'} />
                )}
              </View>
              <View style={s.stepTextWrap}>
                <Text style={[s.stepNumberText, currentStep === 2 && s.stepNumberTextActive]}>2. Explication</Text>
                <Text style={[s.stepSubtitle, currentStep === 2 && s.stepSubtitleActive]}>Vidéo</Text>
              </View>
            </TouchableOpacity>

            <View style={[s.stepLine, currentStep >= 3 && s.stepLineActive]} />

            {/* Step 3 : Pratique */}
            <TouchableOpacity
              style={[s.stepTab, currentStep === 3 && s.stepTabActive]}
              onPress={() => goToStep(3)}
              activeOpacity={0.8}
            >
              <View style={[
                s.stepCircle,
                currentStep === 3 && s.stepCircleActive,
                currentLesson.is_completed && s.stepCircleDone,
              ]}>
                {currentLesson.is_completed ? (
                  <Ionicons name="checkmark" size={13} color="#FFFFFF" />
                ) : (
                  <Ionicons name="construct" size={13} color={currentStep === 3 ? '#FFFFFF' : '#7FA5D0'} />
                )}
              </View>
              <View style={s.stepTextWrap}>
                <Text style={[s.stepNumberText, currentStep === 3 && s.stepNumberTextActive]}>3. Pratique</Text>
                <Text style={[s.stepSubtitle, currentStep === 3 && s.stepSubtitleActive]}>Exercices</Text>
              </View>
            </TouchableOpacity>
          </View>
        </LinearGradient>

        {/* Liseré bleu vif */}
        <View style={s.cardLine} />

        {/* ══════════════════════════════════════════
            CONTENU DE L'ÉTAPE ACTIVE
        ══════════════════════════════════════════ */}
        <ScrollView
          ref={scrollRef}
          style={s.scrollArea}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={s.scrollContent}
        >
          {/* ══════════════════════════════════════
              ÉTAPE 1 : THÉORIE (Page Web / WebView)
          ══════════════════════════════════════ */}
          {currentStep === 1 && (
            <View style={s.stepContentBox}>
              {/* Header de l'étape */}
              <View style={s.stepCardHeader}>
                <View style={s.stepBadge}>
                  <Text style={s.stepBadgeText}>ÉTAPE 1 / 3</Text>
                </View>
                <Text style={s.stepMainTitle}>1. Théorie du cours</Text>
                <Text style={s.stepDesc}>
                  Consultez attentivement la page web du cours pour acquérir les bases théoriques indispensables.
                </Text>
              </View>

              {/* Ouverture du lecteur de cours */}
              {currentLesson.url_web ? (
                <View style={s.theoryLaunchCard}>
                  <View style={s.theoryLaunchIcon}>
                    <Ionicons name="book-outline" size={30} color="#1A3A8F" />
                  </View>
                  <Text style={s.theoryLaunchTitle}>Cours théorique prêt</Text>
                  <Text style={s.theoryLaunchText}>
                    Ouvrez le cours dans le lecteur, puis utilisez le bouton Terminer placé à la fin du document.
                  </Text>
                  <TouchableOpacity
                    style={s.primaryNextBtn}
                    onPress={() => setShowFullscreenWeb(true)}
                    activeOpacity={0.85}
                  >
                    <LinearGradient colors={['#1A3A8F', '#2E6CB8']} style={s.btnGradient}>
                      <Ionicons name="book" size={18} color="#FFFFFF" />
                      <Text style={s.primaryBtnText}>Lire le cours</Text>
                      <Ionicons name="expand-outline" size={18} color="#FFFFFF" />
                    </LinearGradient>
                  </TouchableOpacity>
                </View>
              ) : currentLesson.contenu_texte ? (
                /* Fallback texte */
                <View style={s.textFallbackCard}>
                  <View style={s.textHeaderRow}>
                    <Ionicons name="document-text-outline" size={18} color="#1A3A8F" />
                    <Text style={s.textHeaderTitle}>Support de cours écrit</Text>
                  </View>
                  <Text style={s.contentText}>{currentLesson.contenu_texte}</Text>
                </View>
              ) : (
                <View style={s.emptySupportBox}>
                  <Ionicons name="document-text-outline" size={36} color="#7FA5D0" />
                  <Text style={s.emptySupportTitle}>Contenu théorique</Text>
                  <Text style={s.emptySupportSub}>
                    Le support théorique pour cette leçon est en cours de mise à jour.
                  </Text>
                </View>
              )}

              {/* Bouton Suivant -> Étape 2 */}
              {!currentLesson.url_web && <View style={s.stepNavActions}>
                <TouchableOpacity
                  style={s.primaryNextBtn}
                  onPress={() => goToStep(2)}
                  activeOpacity={0.85}
                >
                  <LinearGradient
                    colors={['#1A3A8F', '#2E6CB8']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={s.btnGradient}
                  >
                    <Text style={s.primaryBtnText}>Suivant : Explication Vidéo</Text>
                    <Ionicons name="arrow-forward" size={18} color="#FFFFFF" />
                  </LinearGradient>
                </TouchableOpacity>
              </View>}
            </View>
          )}

          {/* ══════════════════════════════════════
              ÉTAPE 2 : EXPLICATION (Vidéo)
          ══════════════════════════════════════ */}
          {currentStep === 2 && (
            <View style={s.stepContentBox}>
              {/* Header de l'étape */}
              <View style={s.stepCardHeader}>
                <View style={[s.stepBadge, { backgroundColor: 'rgba(74,144,217,0.15)', borderColor: 'rgba(74,144,217,0.30)' }]}>
                  <Text style={[s.stepBadgeText, { color: '#2E6CB8' }]}>ÉTAPE 2 / 3</Text>
                </View>
                <Text style={s.stepMainTitle}>2. Explication de la leçon</Text>
                <Text style={s.stepDesc}>
                  Regardez la vidéo explicative pour comprendre les concepts clés abordés dans la partie théorique.
                </Text>
              </View>

              {/* Vidéo Player Card */}
              {explanationVideoUrl ? (
                <View style={s.videoPlayerCard}>
                  {showExplanationVideo ? (
                    <WebView
                      source={lessonVideoSource(getEmbedUrl(explanationVideoUrl))}
                      originWhitelist={['*']}
                      allowsInlineMediaPlayback
                      mediaPlaybackRequiresUserAction={false}
                      style={s.videoPlayerIframe}
                      allowsFullscreenVideo
                      javaScriptEnabled
                      domStorageEnabled
                      startInLoadingState
                      renderLoading={() => (
                        <View style={s.videoLoadingWrap}>
                          <ActivityIndicator size="large" color="#1A3A8F" />
                          <Text style={s.videoLoadingText}>Chargement de la vidéo...</Text>
                        </View>
                      )}
                    />
                  ) : (
                    <TouchableOpacity
                      style={s.videoPoster}
                      onPress={() => setShowExplanationVideo(true)}
                      activeOpacity={0.85}
                    >
                      <LinearGradient
                        colors={['#040D24', '#0D2060', '#1A3A8F']}
                        style={StyleSheet.absoluteFill}
                      />
                      <View style={s.videoAfricaWrap} pointerEvents="none">
                        {AFRICA_DOTS.map(([col, row], i) => (
                          <View key={i} style={[s.videoAfricaDot, { left: col * 10, top: row * 9 }]} />
                        ))}
                      </View>

                      <View style={s.playRing}>
                        <Ionicons name="play" size={32} color="#FFFFFF" style={{ marginLeft: 3 }} />
                      </View>
                      <Text style={s.playPosterTitle}>Lancer l'explication vidéo</Text>
                      <Text style={s.playPosterSub}>Appuyez pour démarrer la lecture</Text>
                    </TouchableOpacity>
                  )}
                </View>
              ) : (
                <View style={s.emptySupportBox}>
                  <Ionicons name="videocam-outline" size={36} color="#7FA5D0" />
                  <Text style={s.emptySupportTitle}>Vidéo d'explication</Text>
                  <Text style={s.emptySupportSub}>
                    La vidéo d'explication pour cette leçon sera disponible prochainement.
                  </Text>
                </View>
              )}

              {/* Fiche récapitulative / conseils */}
              <View style={s.guideCard}>
                <View style={s.guideHeaderRow}>
                  <Ionicons name="bulb-outline" size={18} color="#F5A623" />
                  <Text style={s.guideTitle}>Conseil d'apprentissage</Text>
                </View>
                <Text style={s.guideBody}>
                  Prenez des notes pendant la vidéo d'explication. Vous passerez ensuite à la vidéo de pratique pour réaliser les manipulations concrètes.
                </Text>
              </View>

              {/* Navigation étape 2 */}
              <View style={s.stepNavActionsRow}>
                <TouchableOpacity
                  style={s.secondaryPrevBtn}
                  onPress={() => goToStep(1)}
                  activeOpacity={0.8}
                >
                  <Ionicons name="arrow-back" size={16} color="#1A3A8F" />
                  <Text style={s.secondaryBtnText}>1. Théorie</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={s.primaryNextBtnFlex}
                  onPress={() => goToStep(3)}
                  activeOpacity={0.85}
                >
                  <LinearGradient
                    colors={['#1A3A8F', '#2E6CB8']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={s.btnGradient}
                  >
                    <Text style={s.primaryBtnText}>Suivant : Pratique</Text>
                    <Ionicons name="arrow-forward" size={18} color="#FFFFFF" />
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            </View>
          )}

          {/* ══════════════════════════════════════
              ÉTAPE 3 : PRATIQUE (Vidéo & Validation)
          ══════════════════════════════════════ */}
          {currentStep === 3 && (
            <View style={s.stepContentBox}>
              {/* Header de l'étape */}
              <View style={s.stepCardHeader}>
                <View style={[s.stepBadge, { backgroundColor: 'rgba(245,166,35,0.15)', borderColor: 'rgba(245,166,35,0.35)' }]}>
                  <Text style={[s.stepBadgeText, { color: '#F5A623' }]}>ÉTAPE 3 / 3</Text>
                </View>
                <Text style={s.stepMainTitle}>3. Session pratique</Text>
                <Text style={s.stepDesc}>
                  Suivez la démonstration pratique pas à pas et reproduisez les exercices pour valider cette leçon.
                </Text>
              </View>

              {/* Vidéo Pratique Card */}
              {practiceVideoUrl ? (
                <View style={s.videoPlayerCard}>
                  {showPracticeVideo ? (
                    <WebView
                      source={lessonVideoSource(getEmbedUrl(practiceVideoUrl))}
                      originWhitelist={['*']}
                      allowsInlineMediaPlayback
                      mediaPlaybackRequiresUserAction={false}
                      style={s.videoPlayerIframe}
                      allowsFullscreenVideo
                      javaScriptEnabled
                      domStorageEnabled
                      startInLoadingState
                      renderLoading={() => (
                        <View style={s.videoLoadingWrap}>
                          <ActivityIndicator size="large" color="#1A3A8F" />
                          <Text style={s.videoLoadingText}>Chargement de la vidéo pratique...</Text>
                        </View>
                      )}
                    />
                  ) : (
                    <TouchableOpacity
                      style={s.videoPoster}
                      onPress={() => setShowPracticeVideo(true)}
                      activeOpacity={0.85}
                    >
                      <LinearGradient
                        colors={['#040D24', '#0D2060', '#1A3A8F']}
                        style={StyleSheet.absoluteFill}
                      />
                      <View style={s.videoAfricaWrap} pointerEvents="none">
                        {AFRICA_DOTS.map(([col, row], i) => (
                          <View key={i} style={[s.videoAfricaDot, { left: col * 10, top: row * 9 }]} />
                        ))}
                      </View>

                      <View style={[s.playRing, { borderColor: 'rgba(245,166,35,0.4)', backgroundColor: 'rgba(245,166,35,0.15)' }]}>
                        <Ionicons name="play" size={32} color="#F5A623" style={{ marginLeft: 3 }} />
                      </View>
                      <Text style={s.playPosterTitle}>Lancer la session pratique</Text>
                      <Text style={s.playPosterSub}>Exercices et cas d'application réels</Text>
                    </TouchableOpacity>
                  )}
                </View>
              ) : (
                <View style={s.emptySupportBox}>
                  <Ionicons name="construct-outline" size={36} color="#7FA5D0" />
                  <Text style={s.emptySupportTitle}>Vidéo pratique</Text>
                  <Text style={s.emptySupportSub}>
                    La vidéo pratique pour cette leçon sera ajoutée très prochainement.
                  </Text>
                </View>
              )}

              {/* Checklist des 3 étapes */}
              <View style={s.summaryCard}>
                <Text style={s.summaryTitle}>Progression de la leçon</Text>
                <View style={s.summaryItem}>
                  <Ionicons name="checkmark-circle" size={18} color="#22C55E" />
                  <Text style={s.summaryItemText}>1. Théorie consultée (cours HTML)</Text>
                </View>
                <View style={s.summaryItem}>
                  <Ionicons name="checkmark-circle" size={18} color="#22C55E" />
                  <Text style={s.summaryItemText}>2. Explication vidéo visualisée</Text>
                </View>
                <View style={s.summaryItem}>
                  <Ionicons name="radio-button-on" size={18} color="#F5A623" />
                  <Text style={[s.summaryItemText, { fontWeight: '700', color: '#0A1535' }]}>
                    3. Pratique & application des exercices
                  </Text>
                </View>
              </View>

              {/* Navigation étape 3 & bouton compléter */}
              <View style={s.stepNavActionsRow}>
                <TouchableOpacity
                  style={s.secondaryPrevBtn}
                  onPress={() => goToStep(2)}
                  activeOpacity={0.8}
                >
                  <Ionicons name="arrow-back" size={16} color="#1A3A8F" />
                  <Text style={s.secondaryBtnText}>2. Explication</Text>
                </TouchableOpacity>

                <View style={{ flex: 1 }}>
                  {!currentLesson.is_completed ? (
                    <TouchableOpacity
                      style={[s.completeBtnGradientWrap, completing && s.btnDisabled]}
                      onPress={handleComplete}
                      disabled={completing}
                      activeOpacity={0.85}
                    >
                      <LinearGradient
                        colors={completing ? ['#EBF2FF', '#EBF2FF'] : ['#16A34A', '#22C55E']}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                        style={s.btnGradient}
                      >
                        {completing ? (
                          <ActivityIndicator size="small" color="#1A3A8F" />
                        ) : (
                          <>
                            <Ionicons name="checkmark-circle" size={18} color="#FFFFFF" />
                            <Text style={s.primaryBtnText}>Terminer la leçon</Text>
                          </>
                        )}
                      </LinearGradient>
                    </TouchableOpacity>
                  ) : currentLesson.next_lesson?.id ? (
                    <TouchableOpacity
                      style={s.completeBtnGradientWrap}
                      onPress={() => navigation.replace('Lesson', { lessonId: currentLesson.next_lesson?.id })}
                      activeOpacity={0.85}
                    >
                      <LinearGradient
                        colors={['#1A3A8F', '#2E6CB8']}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                        style={s.btnGradient}
                      >
                        <Text style={s.primaryBtnText}>Leçon suivante</Text>
                        <Ionicons name="arrow-forward" size={18} color="#FFFFFF" />
                      </LinearGradient>
                    </TouchableOpacity>
                  ) : (
                    <View style={s.doneCardBox}>
                      <Ionicons name="checkmark-circle" size={18} color="#22C55E" />
                      <Text style={s.doneCardText}>Leçon validée ✓</Text>
                    </View>
                  )}
                </View>
              </View>
            </View>
          )}

          {/* Espace bas */}
          <View style={{ height: 40 }} />
        </ScrollView>

        {/* ══════════════════════════════════════
            MODAL PLEIN ÉCRAN POUR LA THÉORIE
        ══════════════════════════════════════ */}
        <Modal
          visible={showFullscreenWeb}
          animationType="slide"
          onRequestClose={() => setShowFullscreenWeb(false)}
        >
          <View style={s.modalWrapper}>
            <LinearGradient
              colors={['#040D24', '#0A1535', '#1A3A8F']}
              style={s.modalHeader}
            >
              <TouchableOpacity style={s.closeBtn} onPress={() => setShowFullscreenWeb(false)}>
                <View style={s.closeCircle}>
                  <Ionicons name="close" size={18} color="#1A3A8F" />
                </View>
              </TouchableOpacity>
              <Text style={s.modalTitle} numberOfLines={1}>
                {currentLesson.titre} — Théorie
              </Text>
              <View style={{ width: 36 }} />
            </LinearGradient>
            <View style={{ height: 3, backgroundColor: '#2E6CB8' }} />
            <WebView
              source={{ uri: currentLesson.url_web || '' }}
              style={{ flex: 1 }}
              startInLoadingState
              renderLoading={() => (
                <View style={s.webLoadingOverlay}>
                  <ActivityIndicator size="large" color="#1A3A8F" />
                  <Text style={s.webLoadingText}>Chargement du cours...</Text>
                </View>
              )}
              javaScriptEnabled
              domStorageEnabled
              allowsInlineMediaPlayback
              scalesPageToFit
              injectedJavaScript={THEORY_READER_SCRIPT}
              onMessage={(event) => {
                if (event.nativeEvent.data === 'theory-complete') finishTheory();
              }}
            />
          </View>
        </Modal>

      </SafeAreaView>
    </SafeAreaProvider>
  );
};

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#040D24' },

  loadingHeader: {
    paddingTop: 16, paddingBottom: 40, paddingHorizontal: 24,
  },
  backButton: { marginBottom: 16, alignSelf: 'flex-start', zIndex: 1 },

  /* Header */
  header: {
    paddingTop: 16, paddingBottom: 20,
    paddingHorizontal: 20,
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
    position: 'absolute', top: 20, right: 20,
    width: 100, height: 100, opacity: 0.07, zIndex: 0,
  },
  africaDot: {
    position: 'absolute', width: 4, height: 4,
    borderRadius: 2, backgroundColor: '#FFFFFF',
  },

  headerTopRow: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', marginBottom: 12, zIndex: 1,
  },
  backCircle: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center', justifyContent: 'center',
  },
  headerMetaRight: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
  },
  chapterPill: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: 'rgba(255,255,255,0.10)',
    borderRadius: 14, paddingHorizontal: 10, paddingVertical: 4,
    maxWidth: W * 0.45,
  },
  chapterPillText: { fontSize: 11, fontWeight: '600', color: '#E0E7FF' },
  completedBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: 'rgba(34,197,94,0.18)',
    borderWidth: 1, borderColor: 'rgba(34,197,94,0.40)',
    borderRadius: 14, paddingHorizontal: 9, paddingVertical: 4,
  },
  completedText: { fontSize: 11, fontWeight: '700', color: '#4ADE80' },

  headerLabel: {
    fontSize: 11, fontWeight: '700',
    color: '#F5A623',
    textTransform: 'uppercase', letterSpacing: 1.2, marginBottom: 2, zIndex: 1,
  },
  headerTitle: {
    fontSize: 18, fontWeight: '800', color: '#FFFFFF',
    letterSpacing: 0.2, marginBottom: 16, zIndex: 1, lineHeight: 24,
  },

  /* Stepper */
  stepperContainer: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 14, paddingHorizontal: 10, paddingVertical: 10,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)',
    zIndex: 1,
  },
  stepTab: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingVertical: 2, paddingHorizontal: 4,
    borderRadius: 10,
  },
  stepTabActive: {
    backgroundColor: 'rgba(255,255,255,0.12)',
    paddingHorizontal: 8,
  },
  stepCircle: {
    width: 26, height: 26, borderRadius: 13,
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.20)',
    alignItems: 'center', justifyContent: 'center',
  },
  stepCircleActive: {
    backgroundColor: '#2E6CB8',
    borderColor: '#4A90D9',
  },
  stepCircleDone: {
    backgroundColor: '#22C55E',
    borderColor: '#4ADE80',
  },
  stepTextWrap: {},
  stepNumberText: {
    fontSize: 11, fontWeight: '700', color: 'rgba(255,255,255,0.60)',
  },
  stepNumberTextActive: {
    color: '#FFFFFF', fontWeight: '800',
  },
  stepSubtitle: {
    fontSize: 9, color: 'rgba(255,255,255,0.40)', fontWeight: '500',
  },
  stepSubtitleActive: {
    color: '#F5A623', fontWeight: '700',
  },
  stepLine: {
    flex: 1, height: 2, backgroundColor: 'rgba(255,255,255,0.12)',
    marginHorizontal: 4,
  },
  stepLineActive: {
    backgroundColor: '#2E6CB8',
  },

  cardLine: { height: 3, backgroundColor: '#2E6CB8' },

  /* Scroll */
  scrollArea: { flex: 1, backgroundColor: '#F4F8FF' },
  scrollContent: { padding: 16, paddingBottom: 40 },

  stepContentBox: {
    width: '100%',
  },

  /* Step Card Header */
  stepCardHeader: {
    backgroundColor: '#FFFFFF', borderRadius: 16,
    padding: 16, marginBottom: 14,
    shadowColor: '#1A3A8F', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06, shadowRadius: 6, elevation: 2,
  },
  stepBadge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(26,58,143,0.10)',
    borderWidth: 1, borderColor: 'rgba(26,58,143,0.20)',
    borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3,
    marginBottom: 8,
  },
  stepBadgeText: { fontSize: 10, fontWeight: '800', color: '#1A3A8F', letterSpacing: 0.8 },
  stepMainTitle: { fontSize: 18, fontWeight: '800', color: '#0A1535', marginBottom: 4 },
  stepDesc: { fontSize: 13, color: '#64748B', lineHeight: 19 },

  /* WebView */
  webViewCard: {
    backgroundColor: '#FFFFFF', borderRadius: 16,
    overflow: 'hidden', marginBottom: 16,
    shadowColor: '#1A3A8F', shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08, shadowRadius: 8, elevation: 3,
  },
  webViewToolbar: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 12, paddingVertical: 10,
    backgroundColor: '#F8FAFC', borderBottomWidth: 1, borderBottomColor: '#E2E8F0',
  },
  urlBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    flex: 1, marginRight: 10,
  },
  urlBadgeText: { fontSize: 11, color: '#64748B', flex: 1 },
  fullscreenBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: '#EBF2FF', borderRadius: 8,
    paddingHorizontal: 10, paddingVertical: 5,
  },
  fullscreenBtnText: { fontSize: 11, fontWeight: '700', color: '#1A3A8F' },
  webFrameContainer: {
    height: H * 0.56,
    backgroundColor: '#FFFFFF',
  },
  embeddedWebView: {
    flex: 1,
  },
  webLoadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#FFFFFF',
    alignItems: 'center', justifyContent: 'center',
  },
  webLoadingText: { fontSize: 13, color: '#1A3A8F', marginTop: 10, fontWeight: '600' },

  theoryLaunchCard: {
    backgroundColor: '#FFFFFF', borderRadius: 16,
    padding: 20, marginBottom: 16, alignItems: 'center',
    shadowColor: '#1A3A8F', shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08, shadowRadius: 8, elevation: 3,
  },
  theoryLaunchIcon: {
    width: 62, height: 62, borderRadius: 31,
    backgroundColor: '#EBF2FF', alignItems: 'center', justifyContent: 'center',
    marginBottom: 12,
  },
  theoryLaunchTitle: { fontSize: 17, fontWeight: '800', color: '#0A1535', marginBottom: 6 },
  theoryLaunchText: {
    fontSize: 13, lineHeight: 19, color: '#64748B', textAlign: 'center', marginBottom: 18,
  },

  /* Text fallback */
  textFallbackCard: {
    backgroundColor: '#FFFFFF', borderRadius: 16,
    padding: 18, marginBottom: 16,
    shadowColor: '#1A3A8F', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06, shadowRadius: 6, elevation: 2,
  },
  textHeaderRow: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    marginBottom: 12, paddingBottom: 10,
    borderBottomWidth: 1, borderBottomColor: '#F1F5F9',
  },
  textHeaderTitle: { fontSize: 14, fontWeight: '700', color: '#1A3A8F' },
  contentText: { fontSize: 14, color: '#334155', lineHeight: 23 },

  /* Empty state */
  emptySupportBox: {
    backgroundColor: '#FFFFFF', borderRadius: 16,
    padding: 28, alignItems: 'center', justifyContent: 'center',
    marginBottom: 16,
  },
  emptySupportTitle: { fontSize: 15, fontWeight: '700', color: '#0A1535', marginTop: 8 },
  emptySupportSub: { fontSize: 12, color: '#94A3B8', textAlign: 'center', marginTop: 4 },

  /* Video */
  videoPlayerCard: {
    backgroundColor: '#040D24', borderRadius: 16,
    overflow: 'hidden', marginBottom: 14,
    shadowColor: '#1A3A8F', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.14, shadowRadius: 10, elevation: 4,
  },
  videoPlayerIframe: {
    height: 220, backgroundColor: '#000000',
  },
  videoLoadingWrap: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#040D24',
    alignItems: 'center', justifyContent: 'center',
  },
  videoLoadingText: { fontSize: 12, color: '#FFFFFF', marginTop: 8, fontWeight: '600' },
  videoPoster: {
    height: 220, alignItems: 'center', justifyContent: 'center',
    position: 'relative', overflow: 'hidden',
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
    width: 68, height: 68, borderRadius: 34,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderWidth: 2, borderColor: 'rgba(255,255,255,0.35)',
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 10,
  },
  playPosterTitle: { fontSize: 15, fontWeight: '800', color: '#FFFFFF', marginBottom: 2 },
  playPosterSub: { fontSize: 12, color: 'rgba(255,255,255,0.70)' },

  /* Guide card */
  guideCard: {
    backgroundColor: '#FFFBEB', borderRadius: 14,
    padding: 14, borderWidth: 1, borderColor: '#FDE68A',
    marginBottom: 16,
  },
  guideHeaderRow: {
    flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4,
  },
  guideTitle: { fontSize: 13, fontWeight: '700', color: '#92400E' },
  guideBody: { fontSize: 12, color: '#78350F', lineHeight: 18 },

  /* Summary checklist */
  summaryCard: {
    backgroundColor: '#FFFFFF', borderRadius: 16,
    padding: 16, marginBottom: 16,
    shadowColor: '#1A3A8F', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06, shadowRadius: 6, elevation: 2,
  },
  summaryTitle: { fontSize: 13, fontWeight: '800', color: '#0A1535', marginBottom: 10 },
  summaryItem: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    marginBottom: 8,
  },
  summaryItemText: { fontSize: 13, color: '#475569' },

  /* Buttons & Nav */
  stepNavActions: {
    marginTop: 4,
  },
  stepNavActionsRow: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    marginTop: 4,
  },
  primaryNextBtn: {
    borderRadius: 14, overflow: 'hidden',
    shadowColor: '#1A3A8F', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25, shadowRadius: 8, elevation: 5,
  },
  primaryNextBtnFlex: {
    flex: 1, borderRadius: 14, overflow: 'hidden',
    shadowColor: '#1A3A8F', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25, shadowRadius: 8, elevation: 5,
  },
  secondaryPrevBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: '#FFFFFF', borderRadius: 14,
    paddingHorizontal: 16, paddingVertical: 14,
    borderWidth: 1.5, borderColor: '#D4E3F5',
  },
  secondaryBtnText: { fontSize: 13, fontWeight: '700', color: '#1A3A8F' },
  btnGradient: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 8, paddingVertical: 15, paddingHorizontal: 16,
  },
  primaryBtnText: { fontSize: 14, fontWeight: '800', color: '#FFFFFF' },
  btnDisabled: { opacity: 0.6 },
  completeBtnGradientWrap: {
    borderRadius: 14, overflow: 'hidden',
    shadowColor: '#16A34A', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25, shadowRadius: 8, elevation: 5,
  },
  doneCardBox: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 6, backgroundColor: 'rgba(34,197,94,0.10)',
    borderRadius: 14, paddingVertical: 14,
    borderWidth: 1, borderColor: 'rgba(34,197,94,0.25)',
  },
  doneCardText: { fontSize: 13, fontWeight: '700', color: '#16A34A' },

  /* Modal Fullscreen WebView */
  modalWrapper: { flex: 1, backgroundColor: '#040D24' },
  modalHeader: {
    flexDirection: 'row', alignItems: 'center',
    paddingTop: Platform.OS === 'ios' ? 56 : 24,
    paddingBottom: 16, paddingHorizontal: 18,
  },
  closeBtn: { marginRight: 12 },
  closeCircle: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.90)',
    alignItems: 'center', justifyContent: 'center',
  },
  modalTitle: {
    flex: 1, fontSize: 15, fontWeight: '800',
    color: '#FFFFFF', letterSpacing: 0.2,
  },
});
